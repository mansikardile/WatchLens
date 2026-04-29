import kagglehub
import pandas as pd
from kagglehub import KaggleDatasetAdapter

print("Checking dataset structure for: mathewkouch/a-dataset-of-watches...")

try:
    # We only want to see the metadata.csv, not download 2k images
    df = kagglehub.load_dataset(
        KaggleDatasetAdapter.PANDAS,
        "mathewkouch/a-dataset-of-watches",
        "metadata.csv"
    )
    print("\nColumns found:", df.columns.tolist())
    print("\nFirst 3 rows:\n", df.head(3))
except Exception as e:
    print(f"\nError: {e}")
