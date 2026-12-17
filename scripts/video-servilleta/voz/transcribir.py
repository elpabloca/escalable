import sys, torchaudio
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
for p in sys.argv[1:]:
    w, sr = torchaudio.load(p); w = torchaudio.functional.resample(w.mean(0), sr, 16000).numpy()
    segs, _ = m.transcribe(w, language="es", word_timestamps=True)
    segs = list(segs)
    words = [w for s in segs for w in s.words]
    print(p, "|", " ".join(s.text.strip() for s in segs), "| habla:", round(words[0].start, 2) if words else None, "-", round(words[-1].end, 2) if words else None, flush=True)
