# Quantum Patent Intelligence Platform — Data & Modeling Pipeline

This project turns the working notebooks into standalone scripts that each run
in one shot and produce ready files, so the modeling team and the
UI/deployment team don't need to open a notebook to get what they need.

**No transformation logic was changed** during the notebook → script
conversion — every function, regex, mapping table, and parameter is copied
as-is. Only the code organization changed (notebook cells → functions in a
script). `01_clean_data.py`'s output was verified column-by-column against the
notebook's own output and is identical.

## Structure

```
quantum-patent-platform/
├── data/
│   ├── raw/
│   │   └── quantum_patents_raw.csv          <- original raw data (21,865 rows)
│   └── processed/
│       ├── quantum_patents_cleaned.csv      <- output of 01_clean_data.py (ONLY written here, not by the notebook)
│       └── features/
│           ├── classification/              <- output of 02_feature_engineering.py, hand off to the classification team
│           └── clustering/                  <- output of 03 + 06, hand off to the clustering/dashboard team
├── models/                                  <- every fitted object, loaded with .transform()/.predict() at runtime
│   ├── tfidf_vectorizer.joblib
│   ├── svd_100.joblib
│   ├── best_svm_macro_sector.joblib
│   ├── kmeans_model.joblib
│   └── pca_2d.joblib
├── notebooks/                               <- EDA, plots, and "show your work"; not needed to reproduce outputs
│   ├── NB_preparing_data.ipynb              <- source of truth for 01_clean_data.py
│   ├── NB_feature_engineering.ipynb         <- mirrors 02 + 03
│   ├── NB_classification.ipynb              <- mirrors 04
│   ├── NB_clustring.ipynb                   <- mirrors 06
│   └── NB_similarity_search.ipynb           <- mirrors 05
├── src/
│   ├── 01_clean_data.py
│   ├── 02_feature_engineering.py
│   ├── 03_dimensionality_reduction.py
│   ├── 04_classification.py
│   ├── 05_similarity_search.py              <- not part of the numbered pipeline; runtime feature
│   ├── 06_clustring.py
│   └── 07_explainability.py                 <- not part of the numbered pipeline; runtime feature
└── requirements.txt
```

## Run order

Scripts 01 → 04 and 06 run from the project root, in numeric order. Each is a
single command:

```bash
python src/01_clean_data.py                # raw csv -> data/processed/quantum_patents_cleaned.csv
python src/02_feature_engineering.py       # cleaned csv -> features/classification/*
python src/03_dimensionality_reduction.py  # features/classification/*_tfidf.npz -> features/clustering/*
python src/04_classification.py            # trains the SVM -> models/best_svm_macro_sector.joblib
python src/06_clustring.py                 # trains KMeans -> models/ + features/clustering/*
```

Each step depends on the output of the one before it.

`05_similarity_search.py` and `07_explainability.py` are **not** pipeline
steps. They are runtime features: they load the already-fitted objects from
`models/` and are called per patent by the UI/API. Both can also be run
directly to see a worked example:

```bash
python src/05_similarity_search.py
python src/07_explainability.py
```

**Nothing is ever refit at prediction time.** `tfidf_vectorizer.joblib`,
`svd_100.joblib`, `kmeans_model.joblib` and `pca_2d.joblib` are the fitted
objects themselves — use `.transform()` / `.predict()` only.

## The target: `macro_sector`, not `sector`

The cleaned data has **two** sector-like columns:

| Column | Values | Purpose |
|---|---|---|
| `sector` | 8 — theoretical computing, cybersecurity, communications, materials, energy, finance, healthcare, `other/general` | Descriptive analysis / reporting only |
| `macro_sector` | 5 — Computing & Software, Communications & Security, Hardware & Materials, Emerging Applications, Other / Unclassified | **The classification target** |

`macro_sector` merges the three smallest `sector` classes (energy, finance,
healthcare → "Emerging Applications") because their raw counts are too small
for any classifier to learn as separate classes — it reduces the imbalance
ratio from ~105:1 to ~20:1. `02_feature_engineering.py` filters out
`macro_sector == "Other / Unclassified"` before splitting, and saves **both**
`macro_sector` (the target) and `sector` (for reference) in
`y_train.csv`/`y_test.csv`.

## What each script produces

| Script | Produces | Hand off to |
|---|---|---|
| `01_clean_data.py` | `quantum_patents_cleaned.csv` (21,273 rows × 14 cols) | Everyone |
| `02_feature_engineering.py` | `features/classification/`: `X_train_tfidf.npz`, `X_test_tfidf.npz`, `tfidf_vectorizer.joblib`, `y_train.csv`, `y_test.csv` | **Classification team** |
| `03_dimensionality_reduction.py` | `features/clustering/`: `X_train_svd100.npy`, `X_test_svd100.npy`, `svd_100.joblib` | **Clustering team** |
| `04_classification.py` | `models/best_svm_macro_sector.joblib` | UI / API |
| `05_similarity_search.py` | `get_similar_patents(title, abstract, top_n)` | UI / API |
| `06_clustring.py` | `models/kmeans_model.joblib`, `models/pca_2d.joblib`, `features/clustering/cluster_names.json`, `clustered_patents.csv` | Dashboard / Patent Explorer |
| `07_explainability.py` | `explain_prediction()`, `assign_cluster()`, `summarize_patent()`, `warmup()` | UI / API |

In the clustering folder, `y_train.csv`/`y_test.csv` are only there to identify
which row is which patent (same row order as the `.npy` files), not a target to
predict.

## Row counts at each stage

| Stage | Rows | Why |
|---|---|---|
| Raw | 21,865 | — |
| After dropping missing title/abstract | 21,273 | 592 rows had no title or abstract |
| Usable text (`clean_abstract` not empty) | 20,340 | 933 rows lost all text during cleaning (see limitations) |
| Classifier modeling set | 18,574 | also excludes 1,964 `Other / Unclassified` rows |
| → train / test | 14,868 / 3,706 | 80/20 `GroupShuffleSplit` by patent family |
| Clustering set | 20,340 | keeps `Other / Unclassified` in — clustering is unsupervised |

## Results

**Classification** — `LinearSVC(C=1, class_weight='balanced')`, selected by
`GridSearchCV` on `f1_macro`, evaluated on the held-out test set:

| Metric | Value |
|---|---|
| Accuracy | 0.8729 |
| **Macro F1** | **0.7265** |

Report Macro F1, not Accuracy — the classes are ~20:1 imbalanced, so Accuracy
flatters the majority class.

**Feature space** — TF-IDF with `ngram_range=(1,2)`, `min_df=5`, `max_df=0.6`,
`sublinear_tf=True` → 45,634 features. `TruncatedSVD(100)` retains 14.3% of the
variance (normal for sparse text; the 100 dimensions are for clustering and
visualization, not for the classifier, which uses the full TF-IDF matrix).

**Clustering** — KMeans, k=4, over all 20,340 usable patents:

| Cluster | Patents | Label |
|---|---|---|
| 3 | 7,275 | Quantum Algorithms & Computing Applications |
| 0 | 6,522 | Quantum Cryptography & Secure Communications |
| 2 | 5,879 | Superconducting Qubit Hardware & Control |
| 1 | 664 | *(language artifact — see limitations)* |

## `patent_family_id` — why it exists

The same invention is often filed as a separate patent in multiple
countries/offices (same abstract, different `publication_number`).
`patent_family_id` (built via `clean_abstract.factorize()`) groups those rows
together. `GroupShuffleSplit` in `02_feature_engineering.py` splits train/test
**by family**, not by row — otherwise the same invention could appear in both
train and test, which is data leakage (the model "sees the answer" during
evaluation, inflating scores). This replaced the earlier approach of just
dropping duplicate abstracts — now every row is kept, and families are just
kept together. Duplicate rate across the corpus is ~37%, so this matters.

## Known limitations

**Class imbalance.** `macro_sector` is still ~20:1 after merging — use Macro
F1, not plain Accuracy.

**Unclassified patents.** 1,964 rows have `macro_sector == "Other /
Unclassified"` (no CPC code could be mapped, or the code isn't in the sector
dictionary yet) — excluded from classifier train/test, still included in
clustering and similarity search. See `unclassified_reason` for which case a
given row is.

**Language handling is alphabet-based, not language-based.** `clean_text()` in
`01_clean_data.py` strips every character outside `a-z` and then filters
English stopwords. Two different outcomes follow:

- Chinese, Japanese and Korean abstracts lose all their characters, end up
  empty, and are dropped downstream — **933 rows**. This is intended; the
  models are English-only.
- French, German and Spanish abstracts are written in `a-z`, so they survive
  with all of their own stopwords intact — roughly **895 rows** (~651 French,
  ~200 German, ~44 Spanish).

The consequence is visible in the clustering: **Cluster 1 (664 patents) groups
by language, not by topic.** 97% of it is French-language abstracts and its
most distinctive terms are `une, et, le, la, des`. This was confirmed against
CPC codes, which are language-independent: quantum-error-correction codes
(`G06N10/70`) make up 7.1% of Cluster 1 versus 11.7% of Cluster 3, so it is not
a topical cluster despite its size and apparent coherence. These rows are also
present in the classifier's training set.

Fix scoped for the next iteration: add a `language` column in
`01_clean_data.py` (keeping the row, not dropping it) and filter to English in
`02` and `06`. This requires re-running `01 → 02 → 03`, retraining `04`, and
re-deriving all cluster labels, so it was deliberately deferred rather than
rushed.

**Similarity search corpus.** `05_similarity_search.py` searches the 20,340
rows with usable text. Rows whose cleaned abstract is empty are excluded
because their `text_for_model` collapses to the title alone, and such short
vectors score misleadingly high cosine similarity against almost anything.

**Absolute paths.** `04_classification.py` and `06_clustring.py` still contain
hard-coded paths from one developer's machine (`/Users/.../Quantum-Project/`)
and will not run elsewhere without editing. Scripts 01, 02, 03, 05 and 07 use
paths relative to the project root and run anywhere.

**Choice of k.** k=4 was selected for interpretability: silhouette scores are
essentially flat across k=4..12 (0.049–0.068) with no clear elbow, which is
expected for high-dimensional text. Larger k produced fragments without added
topical meaning. Note that the silhouette sweep is computed and plotted in
`06_clustring.py` but does not by itself determine the final value.