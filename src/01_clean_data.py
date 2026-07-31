"""
Data cleaning pipeline for the Quantum Patent Intelligence Platform.

This is a direct extraction of the data-transformation logic from
notebooks/Preparing_Data_v2.ipynb into a single runnable script. The
transformation steps, function bodies, and mapping tables are
unchanged from the notebook -- only the exploratory plots (sections 7
and 9 in the notebook: histograms, bar charts) were left out, since
they don't affect the output data and this script's job is only to
produce the cleaned CSV.

This script is the ONLY place that writes data/processed/quantum_patents_cleaned.csv --
the notebook itself no longer saves its own copy (see the note at the
end of Preparing_Data_v2.ipynb).

Run:
    python src/01_clean_data.py

Input:  data/raw/quantum_patents_raw.csv
Output: data/processed/quantum_patents_cleaned.csv
"""
import re
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

ROOT = Path(__file__).resolve().parent.parent
RAW_PATH = ROOT / "data" / "raw" / "quantum_patents_raw.csv"
OUT_PATH = ROOT / "data" / "processed" / "quantum_patents_cleaned.csv"


# ---------------------------------------------------------------------
# 3. Extract primary_cpc_code
# (verbatim from Preparing_Data_v2.ipynb)
# ---------------------------------------------------------------------
def extract_primary_cpc(cpc_str):
    if not isinstance(cpc_str, str):
        return np.nan
    matches = re.findall(r"'code':\s*'([^']+)'[^}]*?'first':\s*(True|False)", cpc_str)
    firsts = [c for c, f in matches if f == 'True']
    if firsts:
        return firsts[0]
    return matches[0][0] if matches else np.nan


# ---------------------------------------------------------------------
# 5. Clean abstract text
# (verbatim from Preparing_Data_v2.ipynb -- strips digits too, unlike
# the earlier v1 version which kept them)
# ---------------------------------------------------------------------
def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    words = [w for w in text.split() if w not in ENGLISH_STOP_WORDS]
    return ' '.join(words)


# ---------------------------------------------------------------------
# 8. CPC-to-sector mapping tables
# (verbatim from Preparing_Data_v2.ipynb)
# ---------------------------------------------------------------------

# Priority 1: precise group-level overrides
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

# Priority 3: additional rules for previously-uncovered codes with clear sector meaning
EXTRA_SUBCLASS_MAP = {
    'G09C': 'cybersecurity',
    'E21B': 'energy', 'Y02P': 'energy', 'Y02A': 'energy',
    'A61K': 'healthcare',
    'H03L': 'communications', 'H03J': 'communications',
    'G03F': 'materials', 'H01B': 'materials', 'C23C': 'materials', 'G01T': 'materials',
    'C09K': 'materials', 'B81B': 'materials',
    'G01Q': 'materials',   # scanning-probe techniques -- atomic-scale material measurement
    'H10H': 'materials',   # inorganic light-emitting semiconductor devices
}


def map_sector(primary_cpc):
    if not isinstance(primary_cpc, str):
        return 'other/general'
    group = primary_cpc.split('/')[0]
    subclass = group[:4]
    if group in GROUP_MAP:
        return GROUP_MAP[group]
    if subclass in SUBCLASS_MAP:
        return SUBCLASS_MAP[subclass]
    if subclass in EXTRA_SUBCLASS_MAP:
        return EXTRA_SUBCLASS_MAP[subclass]
    return 'other/general'


# 10. Merges the 7 detailed sectors into 5 broader groups -- the actual
# modeling target (a 105:1 imbalance means a classifier can't learn
# energy/finance/healthcare as separate classes). `sector` is kept,
# unchanged, for descriptive analysis.
MACRO_SECTOR_MAP = {
    'theoretical computing': 'Computing & Software',
    'cybersecurity': 'Communications & Security',
    'communications': 'Communications & Security',
    'materials': 'Hardware & Materials',
    'energy': 'Emerging Applications',
    'finance': 'Emerging Applications',
    'healthcare': 'Emerging Applications',
    'other/general': 'Other / Unclassified',
}


def main():
    # ---- 1. Load & inspect ----
    df = pd.read_csv(RAW_PATH, engine='python', on_bad_lines='skip')
    print(f"Shape: {df.shape}")

    # ---- 2. Drop missing title/abstract ----
    before = len(df)
    df = df.dropna(subset=['title', 'abstract']).reset_index(drop=True)
    print(f"Dropped (missing title/abstract): {before - len(df)} | Remaining: {len(df)}")

    # `company` is not used in the classification/clustering pipeline, only in the
    # dashboard's "Top Companies" feature -- filled rather than dropped.
    df['company'] = df['company'].fillna('Unknown')

    # ---- 3. Extract primary_cpc_code ----
    df['primary_cpc_code'] = df['cpc'].apply(extract_primary_cpc)
    print(f"Missing primary_cpc_code: {df['primary_cpc_code'].isna().sum()} "
          f"({df['primary_cpc_code'].isna().mean()*100:.2f}%)")

    # ---- 4. Parse year ----
    df['year'] = pd.to_datetime(df['publication_date'], format='%Y%m%d', errors='coerce').dt.year
    print(f"Year range: {df['year'].min()}-{df['year'].max()} | Invalid dates: {df['year'].isna().sum()}")

    # ---- 5. Clean abstract text ----
    df['clean_abstract'] = df['abstract'].apply(clean_text)

    # ---- 6. Flag patent families (duplicate abstracts) instead of dropping them ----
    df['patent_family_id'] = df['clean_abstract'].factorize()[0]
    n_families = df['patent_family_id'].nunique()
    print(f"Total rows: {len(df)} | Unique patent families: {n_families} "
          f"| Duplicate rate: {(1 - n_families/len(df))*100:.1f}%")

    # abs_len: length of the ORIGINAL abstract, not clean_abstract
    df['abs_len'] = df['abstract'].str.len()

    # ---- 8. CPC -> sector mapping ----
    df['sector'] = df['primary_cpc_code'].apply(map_sector)

    sector_counts = df['sector'].value_counts()
    sector_pct = (sector_counts / len(df) * 100).round(2)
    print("\nSector distribution:")
    for s in sector_counts.index:
        print(f"  {s}: {sector_counts[s]} ({sector_pct[s]}%)")

    # `other/general` mixes "no CPC code at all" with "CPC code not in our dictionary yet" --
    # split out for an honest answer to "why is this patent unclassified?"
    df['unclassified_reason'] = np.select(
        [df['primary_cpc_code'].isna(), df['sector'] == 'other/general'],
        ['no_cpc_code', 'cpc_not_in_dictionary'],
        default='classified'
    )
    print("\n" + str(df['unclassified_reason'].value_counts()))

    # ---- 10. Merge into macro_sector (the modeling target) ----
    df['macro_sector'] = df['sector'].map(MACRO_SECTOR_MAP)

    before_ratio = df['sector'].value_counts().max() / df['sector'].value_counts().min()
    after_ratio = df['macro_sector'].value_counts().max() / df['macro_sector'].value_counts().min()
    print(f"\nImbalance ratio -- sector (before): {before_ratio:.1f}:1")
    print(f"Imbalance ratio -- macro_sector (after): {after_ratio:.1f}:1")

    # ---- 11. Save (the only place this file gets written) ----
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(OUT_PATH, index=False)
    print(f"\nSaved: {df.shape[0]} rows x {df.shape[1]} columns -> {OUT_PATH}")


if __name__ == "__main__":
    main()
