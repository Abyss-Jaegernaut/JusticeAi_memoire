import os
os.environ["HF_HOME"] = r"D:\New_justice_ai\JusticeAi\data\hf_cache"
os.environ["HF_TOKEN_PATH"] = os.path.expanduser(r"~\.cache\huggingface\token")
os.environ["HF_STORED_TOKENS_PATH"] = os.path.expanduser(r"~\.cache\huggingface\stored_tokens")
from huggingface_hub import HfApi
api = HfApi()
info = api.dataset_info("uvci/koumankan4dyula", files_metadata=True)
for s in info.siblings:
    print(s.rfilename, round((s.size or 0)/1e6,1), "MB")
