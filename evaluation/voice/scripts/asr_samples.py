"""Transcrit N enregistrements dioula du split test Koumankan avec MMS-1B-all (adaptateur dyu).
Sortie: data/voice_test/asr_samples.csv (id, duree, transcription_machine, traduction_fr_reference)
Usage: python asr_samples.py [N]
"""
import os, sys, glob, io, time, csv
os.environ["HF_HOME"] = r"D:\New_justice_ai\JusticeAi\data\hf_cache"
import pyarrow.parquet as pq, soundfile as sf, numpy as np, torch, librosa
from transformers import Wav2Vec2ForCTC, AutoProcessor
N = int(sys.argv[1]) if len(sys.argv) > 1 else 40
f = glob.glob(r"D:\New_justice_ai\JusticeAi\data\hf_cache\hub\datasets--uvci--koumankan4dyula\snapshots\*\data\test-00000-of-00002.parquet")[0]
t = pq.read_table(f, columns=["dyu_id","fr","duration","audio"]).slice(0, N).to_pylist()
mid = "facebook/mms-1b-all"
proc = AutoProcessor.from_pretrained(mid, target_lang="dyu")
model = Wav2Vec2ForCTC.from_pretrained(mid, target_lang="dyu", ignore_mismatched_sizes=True).eval()
os.makedirs(r"D:\New_justice_ai\JusticeAi\data\voice_test", exist_ok=True)
out = r"D:\New_justice_ai\JusticeAi\data\voice_test\asr_samples.csv"
t0 = time.time(); tot_audio = 0
with open(out, "w", newline="", encoding="utf-8-sig") as fh:
    w = csv.writer(fh); w.writerow(["id","duree_s","transcription_machine","traduction_fr_reference"])
    for r in t:
        a, sr = sf.read(io.BytesIO(r["audio"]["bytes"]), dtype="float32")
        if a.ndim > 1: a = a.mean(axis=1)
        if sr != 16000: a = librosa.resample(a, orig_sr=sr, target_sr=16000)
        tot_audio += len(a)/16000
        inp = proc(a, sampling_rate=16000, return_tensors="pt")
        with torch.no_grad(): lg = model(**inp).logits
        txt = proc.decode(torch.argmax(lg, dim=-1)[0])
        w.writerow([r["dyu_id"], round(len(a)/16000,1), txt, r["fr"]])
        print(r["dyu_id"], "|", txt, "|", r["fr"], flush=True)
el = time.time()-t0
print(f"DONE {len(t)} fichiers, {tot_audio:.0f}s audio, {el:.0f}s calcul, facteur temps reel {el/tot_audio:.2f}")
