"""Mesure WER/CER du dioula (MMS-1B-all, adaptateur dyu) sur le split dev de Koumankan.
Usage: python eval_wer.py [N]
"""
import os, sys, glob, io, time, csv, json, re, unicodedata
os.environ["HF_HOME"] = r"D:\New_justice_ai\JusticeAi\data\hf_cache"
import pyarrow.parquet as pq, soundfile as sf, torch, librosa, jiwer
from transformers import Wav2Vec2ForCTC, AutoProcessor
N = int(sys.argv[1]) if len(sys.argv) > 1 else 150
f = glob.glob(r"D:\New_justice_ai\JusticeAi\data\hf_cache\hub\datasets--uvci--koumankan4dyula\snapshots\*\data\dev-00000-of-00002.parquet")[0]
rows = pq.read_table(f, columns=["dyu_id","dyu","fr","duration","gender","audio"]).to_pylist()
rows = [r for r in rows if r["dyu"] and r["dyu"].strip()]
step = max(1, len(rows)//N); rows = rows[::step][:N]      # echantillon regulier, pas les N premiers
def norm(s):
    s = unicodedata.normalize("NFC", s.lower())
    s = re.sub(r"[^\w\s'ɛɔɲŋ]", " ", s).replace("’","'")
    return re.sub(r"\s+", " ", s).strip()
mid = "facebook/mms-1b-all"
proc = AutoProcessor.from_pretrained(mid, target_lang="dyu")
model = Wav2Vec2ForCTC.from_pretrained(mid, target_lang="dyu", ignore_mismatched_sizes=True).eval()
out = r"D:\New_justice_ai\JusticeAi\data\voice_test"; os.makedirs(out, exist_ok=True)
refs, hyps = [], []; t0 = time.time(); tot = 0
with open(os.path.join(out, "eval_dev.csv"), "w", newline="", encoding="utf-8-sig") as fh:
    w = csv.writer(fh); w.writerow(["id","reference_dioula","transcription_machine","traduction_fr","wer_phrase"])
    for r in rows:
        a, sr = sf.read(io.BytesIO(r["audio"]["bytes"]), dtype="float32")
        if a.ndim > 1: a = a.mean(axis=1)
        if sr != 16000: a = librosa.resample(a, orig_sr=sr, target_sr=16000)
        tot += len(a)/16000
        with torch.no_grad(): lg = model(**proc(a, sampling_rate=16000, return_tensors="pt")).logits
        h = norm(proc.decode(torch.argmax(lg, dim=-1)[0])); ref = norm(r["dyu"])
        if not ref: continue
        refs.append(ref); hyps.append(h)
        w.writerow([r["dyu_id"], ref, h, r["fr"], round(jiwer.wer(ref, h),2)])
        print(len(refs), flush=True)
res = {"n": len(refs), "audio_s": round(tot), "calcul_s": round(time.time()-t0),
       "WER": round(jiwer.wer(refs, hyps),3), "CER": round(jiwer.cer(refs, hyps),3)}
json.dump(res, open(os.path.join(out, "eval_dev.json"), "w"))
print("RESULT", res)
