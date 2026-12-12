import glob, pyarrow.parquet as pq, io
f = glob.glob(r"D:\New_justice_ai\JusticeAi\data\hf_cache\hub\datasets--uvci--koumankan4dyula\snapshots\*\data\test-00000-of-00002.parquet")[0]
pf = pq.ParquetFile(f)
print(pf.schema_arrow)
print("rows", pf.metadata.num_rows)
t = pf.read_row_group(0).slice(0,3).to_pylist()
for r in t:
    print({k:(v if not isinstance(v,(dict,bytes)) else ({kk:(vv if not isinstance(vv,bytes) else f"<{len(vv)} bytes {vv[:4]}>") for kk,vv in v.items()} if isinstance(v,dict) else "<bytes>")) for k,v in r.items()})
