"""Oyunu, ikili dosya türlerini kısıtlayan barındırıcılar için paketler: .ilb/.glb -> base64 .json.
Kullanım: paket.py <çıktı klasörü>"""
import base64, json, pathlib, shutil, sys
kok = pathlib.Path(__file__).resolve().parent.parent; cik = pathlib.Path(sys.argv[1]).resolve()
if cik.exists() and any(cik.iterdir()): sys.exit("Çıktı klasörü boş olmalı: %s" % cik)
b64 = lambda p: base64.b64encode(p.read_bytes()).decode()
obek = {}
for p in sorted(kok.rglob("*")):
    y = p.relative_to(kok)
    if p.is_dir() or y.parts[0] in ("araclar", "test") or p.name in ("README.md", ".gitignore"): continue
    h = cik / y; h.parent.mkdir(parents=True, exist_ok=True)
    if p.suffix == ".ilb" and p.parent.name == "bina":
        n = int(p.stem); obek.setdefault(h.parent / ("b%d_%d.json" % (n % 10 // 2, n // 20)), {})[p.stem] = b64(p)
    elif p.suffix in (".ilb", ".glb"): h.with_suffix(".json").write_text(json.dumps({"b": b64(p)}))
    elif y.as_posix() == "js/oku.js": h.write_text(p.read_text().replace("PAKET = false", "PAKET = true"))
    elif p.name == "LICENSE": shutil.copy(p, h.with_suffix(".txt"))
    else: shutil.copy(p, h)
for h, o in obek.items(): h.write_text(json.dumps(o))
d = [p for p in cik.rglob("*") if p.is_file()]; print(len(d), "dosya", round(sum(p.stat().st_size for p in d) / 1e6, 1), "MB")
