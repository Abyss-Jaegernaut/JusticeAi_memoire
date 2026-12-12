import os
os.environ["HF_HOME"] = r"D:\New_justice_ai\JusticeAi\data\hf_cache"
from huggingface_hub import snapshot_download
p = snapshot_download("facebook/mms-1b-all",
    allow_patterns=["config.json","preprocessor_config.json","vocab.json","tokenizer_config.json","special_tokens_map.json","model.safetensors","adapter.dyu.safetensors","adapter.any.safetensors"])
print("OK", p)
snapshot_download("facebook/mms-tts-dyu")
print("TTS OK")
