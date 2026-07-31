from pathlib import Path

import joblib
import numpy as np
from scipy import sparse
from sklearn.decomposition import TruncatedSVD

ROOT = Path(__file__).resolve().parent.parent
FEATURES_DIR = ROOT / "data" / "processed" / "features" / "classification"
OUTPUT_DIR = ROOT / "data" / "processed" / "features" / "clustering"

def main():
    X_train = sparse.load_npz(FEATURES_DIR / "X_train_tfidf.npz")
    X_test = sparse.load_npz(FEATURES_DIR / "X_test_tfidf.npz")


    svd = TruncatedSVD(n_components=100, random_state=42)
    X_train_svd = svd.fit_transform(X_train)
    X_test_svd = svd.transform(X_test)

    print("X_train_svd shape:", X_train_svd.shape)
    print("Explained variance ratio (100 components):", svd.explained_variance_ratio_.sum())

    # ---- Save SVD-reduced outputs ----
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    np.save(OUTPUT_DIR / "X_train_svd100.npy", X_train_svd)
    np.save(OUTPUT_DIR / "X_test_svd100.npy", X_test_svd)
    joblib.dump(svd, OUTPUT_DIR / "svd_100.joblib")

    print(f"\nSaved SVD-reduced arrays and the fitted SVD object -> {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
