from pathlib import Path

import joblib
import pandas as pd
from scipy import sparse
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import GroupShuffleSplit

ROOT = Path(__file__).resolve().parent.parent
CLEANED_PATH = ROOT / "data" / "processed" / "quantum_patents_cleaned (10).csv"
FEATURES_DIR = ROOT / "data" / "processed" / "features" / "classification"


def main():
    df = pd.read_csv(CLEANED_PATH)
    print(df.shape)

    print(df["sector"].value_counts(dropna=False))

    model_df = df[df["sector"].str.lower().str.strip() != "other/general"].reset_index(drop=True)
    unspecified_df = df[df["sector"].str.lower().str.strip() == "other/general"].reset_index(drop=True)

    print("\nModeling rows:", len(model_df), " | Other/general rows:", len(unspecified_df))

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
    print("\nSector distribution in train:")
    print(train_df["sector"].value_counts())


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

    train_df[["publication_number", "sector"]].to_csv(FEATURES_DIR / "y_train.csv", index=False)
    test_df[["publication_number", "sector"]].to_csv(FEATURES_DIR / "y_test.csv", index=False)

    print(f"\nSaved TF-IDF matrices, vectorizer, and labels -> {FEATURES_DIR}")


if __name__ == "__main__":
    main()
