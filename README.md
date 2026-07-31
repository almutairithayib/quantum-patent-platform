# Quantum Patent Intelligence Platform — Data Pipeline

This project turns the two working notebooks (cleaning + feature
engineering) into three standalone scripts that each run in one shot
and produce ready files, so the modeling team and the UI/deployment
team don't need to open a notebook to get what they need.

**No transformation logic was changed** during this conversion — every
function, regex, mapping table, and parameter is copied as-is from the
original notebooks. Only the code organization changed (notebook cells
→ functions in a script). The output of `01_clean_data.py` was verified
column-by-column against the originally delivered
`quantum_patents_cleaned.csv` and is identical.

## Structure

```
quantum_patent_project/
├── data/
│   ├── raw/
│   │   └── quantum_patents_raw.csv          <- original raw data
│   └── processed/
│       ├── quantum_patents_cleaned.csv      <- output of 01_clean_data.py
│       └── features/
│           ├── classification/              <- output of 02_feature_engineering.py, hand off to the classification team
│           └── clustering/                  <- output of 03_dimensionality_reduction.py, hand off to the clustering team
├── notebooks/
│   ├── Preparing_Data_Final.ipynb           <- original cleaning/EDA notebook, unchanged
│   └── 01_feature_engineering.ipynb         <- original feature engineering notebook, unchanged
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
python src/02_feature_engineering.py    # quantum_patents_cleaned.csv -> data/processed/features/*_tfidf.npz, vectorizer, y_train/y_test
python src/03_dimensionality_reduction.py  # *_tfidf.npz -> data/processed/features/*_svd100.npy, svd object
```

`02_feature_engineering.py` depends on the output of `01_clean_data.py`.
`03_dimensionality_reduction.py` depends on the output of `02_feature_engineering.py`.
Notebooks are kept for reference/EDA plots and to show your work — they are not needed to reproduce the pipeline output.

## What each script produces

| Script | Produces (folder) | Hand off to |
|---|---|---|
| `01_clean_data.py` | `quantum_patents_cleaned.csv` | Everyone (input to both scripts below) |
| `02_feature_engineering.py` | `features/classification/`: `X_train_tfidf.npz`, `X_test_tfidf.npz`, `tfidf_vectorizer.joblib`, `y_train.csv`, `y_test.csv` | **Classification team** |
| `03_dimensionality_reduction.py` | `features/clustering/`: `X_train_svd100.npy`, `X_test_svd100.npy`, `svd_100.joblib`, `y_train.csv`, `y_test.csv` | **Clustering team** |

Each subfolder is self-contained — a team only needs the files in *their* folder, nothing from the other one. `y_train.csv`/`y_test.csv` appear in both: for classification it's the target (`sector`); for clustering it's only there to identify which row is which patent (same row order as the `.npy` files), not a target to predict.

`tfidf_vectorizer.joblib` and `svd_100.joblib` are the fitted objects themselves — reuse them via `.transform()` on any new patent's text at prediction time. Do not refit them.

## Known, already-documented limitations (from the cleaning notebook)

- Sector classes are highly imbalanced (~105:1, theoretical computing vs. healthcare) — use Macro F1, not Accuracy.
- Deduplication is done on exact `abstract` match (drops ~30% of rows, patent families filed across multiple offices) since no patent-family ID was available in the source data.
- ~1,827 rows have `sector == "unspecified"` (no CPC code could be mapped) — excluded from classifier train/test, still usable for similarity search.
