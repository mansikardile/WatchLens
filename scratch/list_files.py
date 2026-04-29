import kagglehub

print("Listing files for: mathewkouch/a-dataset-of-watches...")

try:
    path = kagglehub.dataset_download("mathewkouch/a-dataset-of-watches")
    import os
    for root, dirs, files in os.walk(path):
        for file in files:
            print(os.path.join(root, file))
except Exception as e:
    print(f"\nError: {e}")
