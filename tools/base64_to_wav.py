#!/usr/bin/env python3
"""Wandelt ein seriell mitgeschnittenes Log (BEGIN rate n ... END) in eine WAV-Datei um.
Aufruf: python3 base64_to_wav.py log.txt aufnahme.wav"""
import base64, sys, wave

lines = [l.strip() for l in open(sys.argv[1], encoding="utf-8", errors="ignore")]
start = max(i for i, l in enumerate(lines) if l.startswith("BEGIN "))
end = lines.index("END", start)
_, rate, count = lines[start].split()
raw = base64.b64decode("".join(lines[start + 1:end]), validate=True)
if len(raw) != int(count):
    sys.exit(f"Unvollstaendig: {len(raw)} von {count} Samples")
with wave.open(sys.argv[2], "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(1)
    w.setframerate(int(rate))
    w.writeframes(bytes(b ^ 0x80 for b in raw))  # signed -> unsigned (WAV)
print(f"{len(raw)} Samples bei {rate} Hz gespeichert")
