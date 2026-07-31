
import re
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

ROOT = Path(__file__).resolve().parent.parent
RAW_PATH = ROOT / "data" / "raw" / "quantum_patents_raw.csv"
OUT_PATH = ROOT / "data" / "processed" / "quantum_patents_cleaned.csv"

def extract_primary_cpc(cpc_str):
    if not isinstance(cpc_str, str):
        return np.nan

    matches = re.findall(r"'code':\s*'([^']+)'[^}]*?'first':\s*(True|False)", cpc_str)
    firsts = [c for c, f in matches if f == 'True']
    if firsts:
        return firsts[0]
    return matches[0][0] if matches else np.nan


# ---------------------------------------------------------------------
# Text cleaning function
# (verbatim from Preparing_Data_Final.ipynb)
# ---------------------------------------------------------------------
def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^\w\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    words = [w for w in text.split() if w not in ENGLISH_STOP_WORDS]
    return ' '.join(words)


# ---------------------------------------------------------------------
# CPC-to-sector mapping tables
# (verbatim from Preparing_Data_Final.ipynb)
# ---------------------------------------------------------------------

# Priority 1: precise group-level overrides (H04L9 = crypto != H04L general = comms)
GROUP_MAP = {
    'H04L9': 'cybersecurity', 'H04L63': 'cybersecurity',
    'G06F21': 'cybersecurity', 'H04W12': 'cybersecurity', 'H04K1': 'cybersecurity',
}

# Priority 2: subclass-level (4-char) fallback
SUBCLASS_MAP = {
    # communications
    'H04B': 'communications', 'H04W': 'communications', 'H04J': 'communications', 'H04Q': 'communications',
    'H04L': 'communications', 'H01P': 'communications', 'H01Q': 'communications', 'H03H': 'communications',
    'H03F': 'communications', 'H04N': 'communications', 'G01S': 'communications',

    # healthcare
    'G16H': 'healthcare', 'C12Q': 'healthcare', 'G16B': 'healthcare', 'A61B': 'healthcare',

    # finance
    'G06Q': 'finance',

    # energy
    'H01M': 'energy', 'H02J': 'energy', 'H02S': 'energy', 'F03D': 'energy', 'H01G': 'energy',
    'Y02E': 'energy', 'Y04S': 'energy', 'H10F': 'energy', 'Y02D': 'energy',

    # materials
    'H10N': 'materials', 'H01L': 'materials', 'H10D': 'materials', 'H10W': 'materials', 'B82Y': 'materials',
    'G02F': 'materials', 'G02B': 'materials', 'C01B': 'materials', 'C30B': 'materials', 'H01F': 'materials',
    'H05K': 'materials', 'G21K': 'materials', 'H01S': 'materials', 'H10P': 'materials', 'H01J': 'materials',
    'G01J': 'materials', 'G01K': 'materials', 'G16C': 'materials',

    # theoretical computing
    'G06N': 'theoretical computing', 'G06F': 'theoretical computing', 'G06E': 'theoretical computing',
    'G06J': 'theoretical computing', 'G11C': 'theoretical computing', 'H03K': 'theoretical computing',
    'H03M': 'theoretical computing', 'G01R': 'theoretical computing', 'G01N': 'theoretical computing',
    'G06T': 'theoretical computing', 'G06V': 'theoretical computing', 'G01C': 'theoretical computing', 'G01D': 'theoretical computing',
}

# Priority 3: additional rules for previously "other/general" codes with clear sector meaning
# (based on official CPC Scheme definitions -- see cooperativepatentclassification.org)
EXTRA_SUBCLASS_MAP = {
    # cybersecurity
    'G09C': 'cybersecurity',           # ciphering/deciphering apparatus

    # energy
    'E21B': 'energy',                  # drilling of wells (oil/gas)
    'Y02P': 'energy',                  # climate change mitigation in production/processing
    'Y02A': 'energy',                  # climate change adaptation technologies

    # healthcare
    'A61K': 'healthcare',              # medicinal preparations

    # communications
    'H03L': 'communications',          # automatic control of frequency/phase (clock circuits)
    'H03J': 'communications',          # tuning of resonant circuits

    # materials
    'G03F': 'materials',               # photomechanical production (semiconductor lithography)
    'H01B': 'materials',               # cables, conductors, insulators
    'C23C': 'materials',               # coating of metallic material
    'G01T': 'materials',               # measurement of radiation
    'C09K': 'materials',               # materials for miscellaneous applications
    'B81B': 'materials',               # microstructural/MEMS devices
}


def map_sector(group, subclass):
    if group in GROUP_MAP:
        return GROUP_MAP[group]
    if subclass in SUBCLASS_MAP:
        return SUBCLASS_MAP[subclass]
    if subclass in EXTRA_SUBCLASS_MAP:
        return EXTRA_SUBCLASS_MAP[subclass]
    return 'unspecified'


def main():
    # ---- Load & inspect ----
    df = pd.read_csv(RAW_PATH, engine='python', on_bad_lines='skip')
    print(f"Dataset Shape: {df.shape}\n")

    # ---- Drop rows with missing title/abstract ----
    before = len(df)
    df = df.dropna(subset=['title', 'abstract']).reset_index(drop=True)
    print(f"Dropped (missing title/abstract): {before - len(df)} rows | Remaining: {len(df)}")

    # ---- Extract primary_cpc_code ----
    df['primary_cpc_code'] = df['cpc'].apply(extract_primary_cpc)
    print(f"Missing primary_cpc_code: {df['primary_cpc_code'].isna().sum()} "
          f"({df['primary_cpc_code'].isna().mean()*100:.2f}%)")

    # ---- Parse year ----
    df['year'] = pd.to_datetime(df['publication_date'], format='%Y%m%d', errors='coerce').dt.year
    print(f"Year range: {df['year'].min()} - {df['year'].max()}")

    # ---- Deduplication check (patent families) ----
    n_total = len(df)
    n_unique = df['abstract'].nunique()
    dup_rate = (1 - n_unique / n_total) * 100
    print(f"Duplicate abstract rate (pre-dedup): {dup_rate:.2f}%")

    # ---- Text cleaning function -> clean_abstract ----
    df['clean_abstract'] = df['abstract'].apply(clean_text)

    # ---- abs_len (length of the ORIGINAL abstract, not clean_abstract) ----
    df['abs_len'] = df['abstract'].str.len()

    # ---- Apply CPC-to-sector mapping ----
    group_code = df['primary_cpc_code'].str.split('/').str[0]
    subclass_code = group_code.str[:4]
    df['sector'] = [map_sector(g, s) for g, s in zip(group_code, subclass_code)]

    sector_counts = df['sector'].value_counts()
    sector_pct = (sector_counts / len(df) * 100).round(2)
    print("\nSector distribution:")
    for s in sector_counts.index:
        print(f"  {s}: {sector_counts[s]} ({sector_pct[s]:.2f}%)")

    # ---- Deduplication (drop duplicate abstracts) ----
    before = len(df)
    df = df.drop_duplicates(subset='abstract').reset_index(drop=True)
    print(f"\nDropped (duplicate abstracts): {before - len(df)} | Remaining: {len(df)}")

    # ---- Save ----
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(OUT_PATH, index=False)
    print(f"\nSaved: {df.shape[0]} rows x {df.shape[1]} columns -> {OUT_PATH}")


if __name__ == "__main__":
    main()
