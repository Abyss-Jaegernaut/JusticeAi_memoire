# Evaluation vocale

Premiers essais de reconnaissance du dioula, menes avant la reprise du code d'AOCEDA.

| Fichier | Role |
|---|---|
| `scripts/dl_dev.py`, `dl_test.py`, `dl_models.py` | Telechargement des phrases Koumankan (dev, test) et des modeles |
| `scripts/inspect_koumankan.py`, `schema.py`, `nulls*.py`, `list_files.py` | Inspection du jeu de donnees |
| `scripts/asr_samples.py`, `eval_wer.py`, `diag.py` | Transcription et calcul du WER et du CER |
| `scripts/tts_test.py` | Essai de synthese vocale |
| `finetune_mms_dyu.ipynb` | Notebook de fine-tuning de MMS pour le dioula (prepare, pas encore lance) |

Resultat de reference (MMS sans entrainement, 150 phrases Koumankan dev) : WER 82,3 %, CER 42,1 %. Objectif du projet : WER 40 % ou moins.

Les scripts contiennent encore des chemins absolus `D:\New_justice_ai\JusticeAi\data\voice_test` : a remplacer par un chemin relatif avant tout usage hors de ce poste. Les audios et les modeles ne sont pas dans git.