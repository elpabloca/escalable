import sys, json, time, torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.manual_seed(7)
LINES = json.load(open(sys.argv[1]))
out = sys.argv[2]
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
for i, txt in enumerate(LINES):
    t = time.time()
    wav = m.generate(txt, language_id="es", audio_prompt_path="/home/user/voz/ref/juan.wav", exaggeration=0.55, cfg_weight=0.45)
    torchaudio.save(f"{out}/l{i}.wav", wav, m.sr)
    print(i, round(time.time() - t), round(wav.shape[-1] / m.sr, 2), flush=True)
