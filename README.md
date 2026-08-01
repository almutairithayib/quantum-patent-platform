# Quantum Patent Intelligence Platform — Data Pipeline

This project turns the working notebooks (cleaning + feature
engineering + dimensionality reduction) into three standalone scripts
that each run in one shot and produce ready files, so the modeling
team and the UI/deployment team don't need to open a notebook to get
what they need.

**No transformation logic was changed** during this conversion — every
function, regex, mapping table, and parameter is copied as-is from the
notebooks. Only the code organization changed (notebook cells →
functions in a script). `01_clean_data.py`'s output was verified
column-by-column against the notebook's own output and is identical.

## Structure

```
quantum_patent_project/
├── data/
│   ├── raw/
│   │   └── quantum_patents_raw.csv          <- original raw data
│   └── processed/
│       ├── quantum_patents_cleaned.csv      <- output of 01_clean_data.py (ONLY written here, not by the notebook)
│       └── features/
│           ├── classification/              <- output of 02_feature_engineering.py, hand off to the classification team
│           └── clustering/                  <- output of 03_dimensionality_reduction.py, hand off to the clustering team
├── notebooks/
│   ├── Preparing_Data_v2.ipynb              <- CURRENT cleaning/EDA notebook -- source of truth for 01_clean_data.py
│   ├── Preparing_Data_Final.ipynb           <- superseded by v2, kept for history only -- do not use
│   ├── 01_feature_engineering.ipynb         <- teaching/reference notebook, mirrors 02_feature_engineering.py + 03_dimensionality_reduction.py
│   └── similarity_search.ipynb              <- similarity search (cosine similarity over TF-IDF), not part of the numbered pipeline
├── src/
│   ├── 01_clean_data.py
│   ├── 02_feature_engineering.py
│   └── 03_dimensionality_reduction.py
└── requirements.txt
```

## Run order

Each script is a single command, run from the project root, in numeric order:

```bash
python src/01_clean_data.py             # data/raw/quantum_patents_raw.csv -> data/processed/quantum_patents_cleaned.csv
python src/02_feature_engineering.py    # quantum_patents_cleaned.csv -> data/processed/features/classification/*
python src/03_dimensionality_reduction.py  # features/classification/*_tfidf.npz -> data/processed/features/clustering/*
```

`02_feature_engineering.py` depends on the output of `01_clean_data.py`.
`03_dimensionality_reduction.py` depends on the output of `02_feature_engineering.py`.
Notebooks are kept for reference/EDA plots and to show your work — they are not needed to reproduce the pipeline output, and `01_clean_data.py` is the *only* thing that writes `quantum_patents_cleaned.csv` (the notebook's own save cell was removed to avoid two different sources of the same file).

## The target: `macro_sector`, not `sector`

The cleaned data has **two** sector-like columns:

| Column | Classes | Purpose |
|---|---|---|
| `sector` | 7 (theoretical computing, cybersecurity, communications, materials, energy, finance, healthcare, + `other/general`) | Descriptive analysis / reporting only |
| `macro_sector` | 5 (Computing & Software, Communications & Security, Hardware & Materials, Emerging Applications, Other / Unclassified) | **The classification target** |

`macro_sector` merges the three smallest `sector` classes (energy, finance, healthcare → "Emerging Applications") because their raw counts (as few as 62-93 training rows) are too small for any classifier to learn as separate classes — it reduces the imbalance ratio from ~105:1 to ~20:1. `02_feature_engineering.py` filters out `macro_sector == "Other / Unclassified"` (patents with no usable CPC code) before splitting, and saves **both** `macro_sector` (the target) and `sector` (for reference) in `y_train.csv`/`y_test.csv`.

## What each script produces

| Script | Produces (folder) | Hand off to |
|---|---|---|
| `01_clean_data.py` | `quantum_patents_cleaned.csv` | Everyone (input to both scripts below) |
| `02_feature_engineering.py` | `features/classification/`: `X_train_tfidf.npz`, `X_test_tfidf.npz`, `tfidf_vectorizer.joblib`, `y_train.csv`, `y_test.csv` (with `macro_sector` + `sector`) | **Classification team** |
| `03_dimensionality_reduction.py` | `features/clustering/`: `X_train_svd100.npy`, `X_test_svd100.npy`, `svd_100.joblib`, `y_train.csv`, `y_test.csv` | **Clustering team** |

Each subfolder is self-contained — a team only needs the files in *their* folder, nothing from the other one. In the clustering folder, `y_train.csv`/`y_test.csv` are only there to identify which row is which patent (same row order as the `.npy` files), not a target to predict.

`tfidf_vectorizer.joblib` and `svd_100.joblib` are the fitted objects themselves — reuse them via `.transform()` on any new patent's text at prediction time (e.g. the live "Analyze Patent" and similarity-search features). Do not refit them.

## `patent_family_id` — why it exists

The same invention is often filed as a separate patent in multiple countries/offices (same abstract, different `publication_number`). `patent_family_id` (built via `clean_abstract.factorize()`) groups those rows together. `GroupShuffleSplit` in `02_feature_engineering.py` splits train/test **by family**, not by row — otherwise the same invention could appear in both train and test, which is data leakage (the model "sees the answer" during evaluation, inflating scores). This replaced the earlier approach of just dropping duplicate abstracts — now every row is kept, and families are just kept together.

## Known, already-documented limitations

- `macro_sector` is still imbalanced after merging (~20:1) — use Macro F1, not plain Accuracy.
- ~735 rows get dropped in `02_feature_engineering.py` for having no usable cleaned text (mostly non-English abstracts, e.g. Chinese-language patents) — the pipeline is English-only.
- ~1,964 rows have `macro_sector == "Other / Unclassified"` (no CPC code could be mapped, or the code isn't in the sector dictionary yet) — excluded from classifier train/test, still usable for similarity search (see `unclassified_reason` for which case it is)..
