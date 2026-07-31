import re
import numpy as np
import pandas as pd
import joblib
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

_df = pd.read_csv("data/processed/quantum_patents_cleaned.csv")
_vectorizer = joblib.load("data/processed/features/classification/tfidf_vectorizer.joblib")

_df["text_for_model"] = (
    _df["title"].fillna("") + " " + _df["clean_abstract"].fillna("")
).str.strip()

_X_all = _vectorizer.transform(_df["text_for_model"])


def _clean_text(text):
    text = text.lower()
    text = re.sub(r'[^\w\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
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