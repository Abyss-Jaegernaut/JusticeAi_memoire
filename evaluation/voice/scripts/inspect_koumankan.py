import os, sys
os.environ["HF_HOME"] = r"D:\New_justice_ai\JusticeAi\data\hf_cache"
from datasets import load_dataset
ds = load_dataset("uvci/koumankan4dyula", streaming=True)
print(ds)
for split in ds:
    ex = next(iter(ds[split]))
    print(split, {k:(type(v).__name__, (str(v)[:80])) for k,v in ex.items()})
    break
