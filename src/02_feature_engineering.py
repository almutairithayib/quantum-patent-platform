from pathlib import Path

import joblib
import pandas as pd
from scipy import sparse
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import GroupShuffleSplit

ROOT = Path(__file__).resolve().parent.parent
CLEANED_PATH = ROOT / "data" / "processed" / "quantum_patents_cleaned.csv"
FEATURES_DIR = ROOT / "data" / "processed" / "features" / "classification"


def main():
    df = pd.read_csv(CLEANED_PATH)
    print(df.shape)

    # ---- Target is macro_sector (5 classes), not sector (7 classes) ----
    # sector is kept only for descriptive analysis/reporting; macro_sector
    # merges the smallest sector classes together since a classifier can't
    # learn from as few as 62-93 training examples.
    print(df["macro_sector"].value_counts(dropna=False))

    model_df = df[df["macro_sector"] != "Other / Unclassified"].reset_index(drop=True)
    unspecified_df = df[df["macro_sector"] == "Other / Unclassified"].reset_index(drop=True)

    print("\nModeling rows:", len(model_df), " | Other/Unclassified rows:", len(unspecified_df))

    before = len(model_df)
    model_df = model_df.dropna(subset=["clean_abstract"]).reset_index(drop=True)
    print(f"Dropped (no usable cleaned text, e.g. non-English): {before - len(model_df)} | Remaining: {len(model_df)}")

    # ---- Step 3: build text_for_model (title + clean_abstract) ----
    model_df["text_for_model"] = (
        model_df["title"].fillna("") + " " + model_df["clean_abstract"].fillna("")
    ).str.strip()

    n_families = model_df["patent_family_id"].nunique()
    print(f"Rows: {len(model_df)} | Unique patent families: {n_families}")

    splitter = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
    train_idx, test_idx = next(splitter.split(model_df, groups=model_df["patent_family_id"]))

    train_df = model_df.iloc[train_idx].reset_index(drop=True)
    test_df = model_df.iloc[test_idx].reset_index(drop=True)

    print("Train:", len(train_df), " | Test:", len(test_df))
    print("\nmacro_sector distribution in train:")
    print(train_df["macro_sector"].value_counts())


    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        min_df=5,
        max_df=0.6,
        stop_words="english",
        sublinear_tf=True,
    )

    X_train = vectorizer.fit_transform(train_df["text_for_model"])
    X_test = vectorizer.transform(test_df["text_for_model"])

    print("X_train shape:", X_train.shape)
    print("X_test shape:", X_test.shape)

    # ---- Save TF-IDF outputs ----
    FEATURES_DIR.mkdir(parents=True, exist_ok=True)

    sparse.save_npz(FEATURES_DIR / "X_train_tfidf.npz", X_train)
    sparse.save_npz(FEATURES_DIR / "X_test_tfidf.npz", X_test)
    joblib.dump(vectorizer, FEATURES_DIR / "tfidf_vectorizer.joblib")

    # macro_sector is the actual classification target; sector (7-class,
    # more detailed) is included alongside it for reporting/EDA only.
    train_df[["publication_number", "macro_sector", "sector"]].to_csv(FEATURES_DIR / "y_train.csv", index=False)
    test_df[["publication_number", "macro_sector", "sector"]].to_csv(FEATURES_DIR / "y_test.csv", index=False)

    print(f"\nSaved TF-IDF matrices, vectorizer, and labels -> {FEATURES_DIR}")


if __name__ == "__main__":
    main()
