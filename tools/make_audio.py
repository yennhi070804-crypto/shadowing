"""Tạo file nghe từ data/listening.json và ghi mốc giờ từng câu vào lại file đó.

Cần: pip install sherpa-onnx==1.13.0 numpy, ffmpeg, và mô hình kokoro-en-v0_19
(https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models, giấy phép Apache 2.0).
Chạy: python tools/make_audio.py <thư mục mô hình> [mã bài ...]
"""
import json, pathlib, re, subprocess, sys
import numpy as np, sherpa_onnx as so

M, only = sys.argv[1], sys.argv[2:]
ROOT = pathlib.Path(__file__).resolve().parent.parent
NAMES = "af af_bella af_nicole af_sarah af_sky am_adam am_michael bf_emma bf_isabella bm_george bm_lewis".split()
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(
    kokoro=so.OfflineTtsKokoroModelConfig(model=f"{M}/model.onnx", voices=f"{M}/voices.bin",
                                          tokens=f"{M}/tokens.txt", data_dir=f"{M}/espeak-ng-data"),
    num_threads=2)))
path = ROOT / "data/listening.json"
for L in json.loads(path.read_text()):
    if only and L["id"] not in only:
        continue
    sr, buf, t, times, prev = tts.sample_rate, [], 0.5, [], None
    buf.append(np.zeros(int(sr * 0.5), np.float32))
    for who, text in L["lines"]:
        gap = 0.55 if prev == who else 0.4
        prev = who
        a = np.asarray(tts.generate(text, sid=NAMES.index(L["voices"][who]), speed=0.95).samples, np.float32)
        loud = np.flatnonzero(np.abs(a) > 0.01)
        a = a[max(0, loud[0] - sr // 25): loud[-1] + sr // 12]
        times.append([round(t, 2), round(t + len(a) / sr, 2)])
        buf += [a, np.zeros(int(sr * gap), np.float32)]
        t += len(a) / sr + int(sr * gap) / sr
    out = ROOT / L["audio"]
    out.parent.mkdir(exist_ok=True)
    pcm = (np.clip(np.concatenate(buf), -1, 1) * 32767).astype(np.int16).tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                    "-af", "loudnorm=I=-18", "-ar", "24000", "-b:a", "48k", str(out)], input=pcm, check=True)
    data = json.loads(path.read_text())
    next(x for x in data if x["id"] == L["id"])["times"] = times
    path.write_text("[\n" + ",\n".join(json.dumps(x, ensure_ascii=False) for x in data) + "\n]\n")
    print(L["id"], round(t, 1), "s", flush=True)
