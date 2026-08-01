"""
Similarity search for the Quantum Patent Intelligence Platform.

Given a new patent's title + abstract, returns the top-N most similar
patents in the whole corpus (cosine similarity over TF-IDF vectors).
Not part of the numbered clean/feature/reduce pipeline -- this is used
directly by the "similar patents" feature at prediction time.

Run:
    python src/05_similarity_search.py

Input:  data/processed/quantum_patents_cleaned.csv
        data/processed/features/classification/tfidf_vectorizer.joblib
"""
import re
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS
from sklearn.metrics.pairwise import cosine_similarity

ROOT = Path(__file__).resolve().parent.parent
CLEANED_PATH = ROOT / "data" / "processed" / "quantum_patents_cleaned.csv"
# The fitted vectorizer lives in models/. 02_feature_engineering.py also writes a
# copy into features/classification/, so fall back to that if models/ is missing.
VECTORIZER_PATH = ROOT / "models" / "tfidf_vectorizer.joblib"
if not VECTORIZER_PATH.exists():
    VECTORIZER_PATH = ROOT / "data" / "processed" / "features" / "classification" / "tfidf_vectorizer.joblib"

_df = pd.read_csv(CLEANED_PATH)

# Search only over rows with usable cleaned text -- the same 20,340 rows the
# classifier and the clustering use. The rows dropped here have an empty
# clean_abstract, so their text_for_model collapses to the title alone, and a
# very short vector scores misleadingly high cosine similarity against anything.
_df = _df.dropna(subset=["clean_abstract"]).reset_index(drop=True)

_vectorizer = joblib.load(VECTORIZER_PATH)

_df["text_for_model"] = (
    _df["title"].fillna("") + " " + _df["clean_abstract"].fillna("")
).str.strip()

_X_all = _vectorizer.transform(_df["text_for_model"])


def _clean_text(text):
    # must match clean_text() in src/01_clean_data.py exactly
    text = text.lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    words = [w for w in text.split() if w not in ENGLISH_STOP_WORDS]
    return ' '.join(words)


def get_similar_patents(title, abstract, top_n=5):
    """Takes a raw title + abstract, returns the top_n most similar patents."""
    clean_abstract = _clean_text(abstract)
    text_for_model = (title + " " + clean_abstract).strip()

    query_vector = _vectorizer.transform([text_for_model])
    sims = cosine_similarity(query_vector, _X_all).flatten()

    top_idx = np.argsort(sims)[::-1][:top_n]

    results = _df.iloc[top_idx][["publication_number", "title", "company"]].copy()
    results["similarity"] = (sims[top_idx] * 100).round(1).astype(str) + "%"
    return results.reset_index(drop=True)


if __name__ == "__main__":
    result = get_similar_patents(
        title="Quantum key distribution over fiber networks",
        abstract="A method for secure quantum key distribution using entangled photons transmitted over standard fiber optic infrastructure.",
    )
    print(result)