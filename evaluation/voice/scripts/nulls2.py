import os
os.environ["HF_HOME"] = r"D:\New_justice_ai\JusticeAi\data\hf_cache"
os.environ["HF_TOKEN_PATH"] = os.path.expanduser(r"~\.cache\huggingface\token")
os.environ["HF_STORED_TOKENS_PATH"] = os.path.expanduser(r"~\.cache\huggingface\stored_tokens")
import pyarrow.parquet as pq
from huggingface_hub import HfFileSystem
fs = HfFileSystem()
tot=nn=0
for name in ["data/test-00001-of-00002.parquet","data/dev-00000-of-00002.parquet","data/train-00000-of-00008.parquet"]:
    with fs.open("datasets/uvci/koumankan4dyula/"+name,"rb") as fh:
        t = pq.read_table(fh, columns=["dyu","fr"]).to_pandas()
    print(name, len(t), "dyu non-null:", t.dyu.notna().sum())
