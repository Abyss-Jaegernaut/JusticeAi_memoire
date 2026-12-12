import os
os.environ["HF_HOME"] = r"D:\New_justice_ai\JusticeAi\data\hf_cache"
os.environ["HF_TOKEN_PATH"] = os.path.expanduser(r"~\.cache\huggingface\token")
os.environ["HF_STORED_TOKENS_PATH"] = os.path.expanduser(r"~\.cache\huggingface\stored_tokens")
from huggingface_hub import hf_hub_download
p = hf_hub_download("uvci/koumankan4dyula", "data/test-00000-of-00002.parquet", repo_type="dataset")
print("OK", p)
