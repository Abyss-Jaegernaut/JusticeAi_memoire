import os, time
os.environ["HF_HOME"] = r"D:\New_justice_ai\JusticeAi\data\hf_cache"
import torch, scipy.io.wavfile as wf
from transformers import VitsModel, AutoTokenizer
tok = AutoTokenizer.from_pretrained("facebook/mms-tts-dyu")
m = VitsModel.from_pretrained("facebook/mms-tts-dyu").eval()
out = r"D:\New_justice_ai\JusticeAi\data\voice_test"; os.makedirs(out, exist_ok=True)
phrases = {"salut":"i ni sɔgɔma", "trente":"mɔgɔ bi saba", "benedit":"barika be alayit"}
for k, p in phrases.items():
    t0 = time.time()
    inp = tok(p, return_tensors="pt")
    with torch.no_grad(): w = m(**inp).waveform[0].numpy()
    wf.write(os.path.join(out, f"tts_{k}.wav"), m.config.sampling_rate, w)
    print(k, p, f"{len(w)/m.config.sampling_rate:.1f}s audio en {time.time()-t0:.1f}s", flush=True)
print("TTS DONE")
