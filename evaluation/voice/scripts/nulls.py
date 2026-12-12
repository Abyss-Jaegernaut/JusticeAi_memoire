import glob, pyarrow.parquet as pq
f = glob.glob(r"D:\New_justice_ai\JusticeAi\data\hf_cache\hub\datasets--uvci--koumankan4dyula\snapshots\*\data\test-00000-of-00002.parquet")[0]
t = pq.read_table(f, columns=["dyu","fr","duration","commonvoice_split","gender"]).to_pandas()
print(len(t), "dyu non-null:", t.dyu.notna().sum(), "non-empty:", (t.dyu.fillna("").str.strip()!="").sum())
print(t.duration.describe())
print(t.commonvoice_split.value_counts().to_dict(), t.gender.value_counts().to_dict())
print(t[t.dyu.notna()].head(8)[["dyu","fr"]].to_string())
