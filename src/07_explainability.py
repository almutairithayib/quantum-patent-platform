"""
Explainability + AI Summary for the Quantum Patent Intelligence Platform.

Covers sections 9.4 and 9.5 of the plan:
  9.4  "Why this sector?" -> the TF-IDF terms that actually drove the
       LinearSVC prediction (term value x class coefficient).
  9.5  AI Summary -> a deterministic sentence template built ONLY from
       the team's own models (classifier + KMeans + similarity search).
       No external LLM call, so every word is traceable to a model output.

Nothing here is refit. All fitted objects are loaded and used with
.transform() / .predict() only.

Run:
    python src/07_explainability.py

Dashboard / API usage:

    import importlib.util
    spec = importlib.util.spec_from_file_location("explain", "src/07_explainability.py")
    explain = importlib.util.module_from_spec(spec); spec.loader.exec_module(explain)

    explain.warmup()                       # once, at startup (~3s)

    result = explain.explain_prediction(title, abstract)      # ~0.002s
    summary = explain.summarize_patent(title, abstract)       # ~0.2s

    # If the page already fetched the similar-patents list, hand it over so it
    # is not computed twice:
    sims = get_similar_patents(title, abstract, top_n=5)
    summary = explain.summarize_patent(title, abstract, similar_patents=sims)

    # Or skip similar patents entirely when the page does not show them:
    summary = explain.summarize_patent(title, abstract, include_similar=False)

Inputs:
    models/tfidf_vectorizer.joblib
    models/best_svm_macro_sector.joblib
    models/svd_100.joblib
    models/kmeans_model.joblib
    data/processed/features/clustering/cluster_names.json
    data/processed/features/clustering/clustered_patents.csv
"""
import json
import re
from pathlib import Path

import joblib
import numpy as np
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS

ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = ROOT / "models"
CLUSTER_DIR = ROOT / "data" / "processed" / "features" / "clustering"

# ---------------------------------------------------------------------
# Load the fitted objects once, at import time
# ---------------------------------------------------------------------
vectorizer = joblib.load(MODELS_DIR / "tfidf_vectorizer.joblib")
classifier = joblib.load(MODELS_DIR / "best_svm_macro_sector.joblib")
svd = joblib.load(MODELS_DIR / "svd_100.joblib")
kmeans = joblib.load(MODELS_DIR / "kmeans_model.joblib")

with open(CLUSTER_DIR / "cluster_names.json") as f:
    CLUSTER_NAMES = {int(k): v for k, v in json.load(f).items()}

FEATURE_NAMES = np.array(vectorizer.get_feature_names_out())

# Cluster sizes are read once here rather than on every summarize_patent() call --
# the file is 20k rows and never changes at prediction time.
CLUSTER_SIZES = {}
_clustered_csv = CLUSTER_DIR / "clustered_patents.csv"
if _clustered_csv.exists():
    import pandas as pd
    CLUSTER_SIZES = pd.read_csv(_clustered_csv, usecols=["cluster"])["cluster"].value_counts().to_dict()


_similarity = None


def _get_similarity_module():
    """
    Lazily imports src/05_similarity_search.py.

    Two reasons this is not a plain `import`:
      1. The filename starts with a digit, which is not a valid module name.
      2. That module loads and vectorizes the full corpus at import time, so we
         only pay that cost when a summary actually asks for similar patents.
    """
    global _similarity
    if _similarity is None:
        import importlib.util
        path = Path(__file__).resolve().parent / "05_similarity_search.py"
        spec = importlib.util.spec_from_file_location("similarity_search", path)
        _similarity = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(_similarity)
    return _similarity


def clean_text(text):
    """Must match clean_text() in src/01_clean_data.py exactly."""
    text = text.lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    words = [w for w in text.split() if w not in ENGLISH_STOP_WORDS]
    return ' '.join(words)


def build_text_for_model(title, abstract):
    """Same recipe as 02_feature_engineering.py: raw title + cleaned abstract."""
    return (str(title) + " " + clean_text(str(abstract))).strip()


# ---------------------------------------------------------------------
# 9.4 -- Explainability: "Why this sector?"
# ---------------------------------------------------------------------
def explain_prediction(title, abstract, top_n=8):
    """
    Predicts macro_sector and returns the terms that drove that decision.

    LinearSVC scores a class as: score = sum_j (x_j * coef_[class, j]) + b.
    So each term's contribution to the winning class is exactly
    x_j * coef_[class, j] -- the TF-IDF weight of the term in THIS patent
    multiplied by how much the model associates that term with the class.
    Positive contribution = pushed the prediction toward the sector,
    negative = pushed against it.

    Returns a dict ready to render in the UI.
    """
    text = build_text_for_model(title, abstract)
    x = vectorizer.transform([text])

    predicted = classifier.predict(x)[0]
    scores = classifier.decision_function(x)[0]
    class_idx = list(classifier.classes_).index(predicted)

    # margin = how far ahead the winner is from the runner-up.
    # LinearSVC has no predict_proba, so this is the honest confidence signal.
    ordered = np.sort(scores)[::-1]
    margin = float(ordered[0] - ordered[1])

    # only the terms actually present in this patent (sparse -> nonzero cols)
    present = x.nonzero()[1]
    if len(present) == 0:
        return {
            "predicted_sector": predicted,
            "margin": margin,
            "top_terms": [],
            "note": "No known vocabulary found in this text (possibly non-English).",
        }

    contributions = x.toarray()[0][present] * classifier.coef_[class_idx][present]
    order = np.argsort(contributions)[::-1][:top_n]

    total_positive = contributions[contributions > 0].sum()
    top_terms = []
    for j in order:
        c = float(contributions[j])
        top_terms.append({
            "term": FEATURE_NAMES[present[j]],
            "contribution": round(c, 4),
            "share": round(100 * c / total_positive, 1) if total_positive > 0 else 0.0,
        })

    return {
        "predicted_sector": predicted,
        "margin": margin,
        "all_scores": {cls: round(float(s), 3) for cls, s in zip(classifier.classes_, scores)},
        "top_terms": top_terms,
    }


def assign_cluster(title, abstract):
    """Places a patent on the existing KMeans map (transform only, no refit)."""
    text = build_text_for_model(title, abstract)
    x_svd = svd.transform(vectorizer.transform([text]))
    cluster_id = int(kmeans.predict(x_svd)[0])
    return cluster_id, CLUSTER_NAMES.get(cluster_id, f"Cluster {cluster_id}")


# ---------------------------------------------------------------------
# 9.5 -- AI Summary (deterministic template, no external LLM)
# ---------------------------------------------------------------------
SUMMARY_TEMPLATE = (
    "This patent is classified as **{sector}** (decision margin {margin:.2f} over the "
    "next-best sector). The terms that drove that decision were {terms}. "
    "Topically it falls in the **{cluster_name}** cluster{cluster_size}. "
    "{similar_line}"
)


def _format_terms(top_terms, n=3):
    terms = [f"'{t['term']}'" for t in top_terms[:n] if t["contribution"] > 0]
    if not terms:
        return "no strongly weighted terms"
    if len(terms) == 1:
        return terms[0]
    return ", ".join(terms[:-1]) + " and " + terms[-1]


def summarize_patent(title, abstract, similar_patents=None, include_similar=True):
    """
    Builds the AI Summary sentence from model outputs only.

    similar_patents : optional DataFrame already produced by
                      05_similarity_search.get_similar_patents(). Pass it in if
                      the caller has one (e.g. the UI already showed the list)
                      to avoid loading the corpus twice.
    include_similar : if True and none was passed, this fetches them.
    """
    explanation = explain_prediction(title, abstract)
    cluster_id, cluster_name = assign_cluster(title, abstract)

    cluster_size = ""
    if cluster_id in CLUSTER_SIZES:
        cluster_size = f", which groups {CLUSTER_SIZES[cluster_id]:,} patents in the corpus"

    if similar_patents is None and include_similar:
        try:
            sim = _get_similarity_module()
            similar_patents = sim.get_similar_patents(title, abstract, top_n=1)
        except Exception as e:
            print(f"[warn] similar patents unavailable: {e}")
            similar_patents = None

    similar_line = ""
    if similar_patents is not None and len(similar_patents) > 0:
        top = similar_patents.iloc[0]
        similar_line = (
            f"Its closest existing patent is '{top['title']}' "
            f"by {top['company']} ({top['similarity']} similarity)."
        )

    summary = SUMMARY_TEMPLATE.format(
        sector=explanation["predicted_sector"],
        margin=explanation["margin"],
        terms=_format_terms(explanation["top_terms"]),
        cluster_name=cluster_name,
        cluster_size=cluster_size,
        similar_line=similar_line,
    ).strip()

    return {
        "summary": summary,
        "predicted_sector": explanation["predicted_sector"],
        "cluster_id": cluster_id,
        "cluster_name": cluster_name,
        "top_terms": explanation["top_terms"],
        "similar_patents": similar_patents,
    }


def warmup():
    """
    Loads the similarity corpus up front.

    The models themselves load at import (~2s), but the similarity corpus is
    lazy, so the FIRST summarize_patent() call pays ~3s while every later call
    takes ~0.1s. Call this once at dashboard/API startup so no user ever sees
    that first-call delay.
    """
    _get_similarity_module()
    return True


# ---------------------------------------------------------------------
if __name__ == "__main__":
    demo_title = "Quantum key distribution over fiber networks"
    demo_abstract = (
        "A method for secure quantum key distribution using entangled photons "
        "transmitted over standard fiber optic infrastructure."
    )

    result = explain_prediction(demo_title, demo_abstract)

    print("--- 9.4 Why this sector? ---")
    print(f"Predicted sector : {result['predicted_sector']}")
    print(f"Decision margin  : {result['margin']:.3f}\n")
    print(f"{'Term':<28}{'Contribution':>14}{'Share':>9}")
    for t in result["top_terms"]:
        print(f"{t['term']:<28}{t['contribution']:>14.4f}{t['share']:>8.1f}%")

    print("\n--- 9.5 AI Summary ---")
    print(summarize_patent(demo_title, demo_abstract)["summary"])