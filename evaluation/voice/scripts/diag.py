import csv, jiwer
rows=list(csv.DictReader(open(r"D:\New_justice_ai\JusticeAi\data\voice_test\eval_dev.csv",encoding="utf-8-sig")))
for r in rows[:12]: print(r["reference_dioula"],"|",r["transcription_machine"],"|",r["wer_phrase"])
def simp(s):
    for a,b in (("ɛ","e"),("ɔ","o"),("ɲ","ny"),("ŋ","ng"),("w","u"),("'","")): s=s.replace(a,b)
    return s
R=[simp(r["reference_dioula"]) for r in rows]; H=[simp(r["transcription_machine"]) for r in rows]
print("WER simplifie", round(jiwer.wer(R,H),3), "CER simplifie", round(jiwer.cer(R,H),3))
import statistics
w=[float(r["wer_phrase"]) for r in rows]
print("phrases WER<=0.4:", sum(x<=0.4 for x in w), "/", len(w), " mediane", statistics.median(w))
