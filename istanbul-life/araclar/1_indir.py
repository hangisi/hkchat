"""Overture Maps (OSM + açık kaynaklar) verisini ve SRTM yükseklik karolarını indirir.
Kullanım: BOLGE=anadolu python 1_indir.py <ham_klasör>   |  gerekenler: pyarrow requests"""
import os, sys, time, requests, math
from ortak import BATI, GUNEY, DOGU, KUZEY
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.parquet as pq

SURUM = "2026-12-16.0"
ham = sys.argv[1]
os.makedirs(ham + "/dem", exist_ok=True)
s3 = fs.S3FileSystem(anonymous=True, region="us-west-2")
for tema, tip in [("buildings", "building"), ("transportation", "segment"), ("transportation", "connector"), ("places", "place"),
                  ("base", "infrastructure"), ("base", "land_use"), ("base", "land"), ("base", "water"), ("base", "land_cover")]:
    if os.path.exists(f"{ham}/{tip}.parquet"):
        continue
    t = time.time()
    d = ds.dataset(f"overturemaps-us-west-2/release/{SURUM}/theme={tema}/type={tip}/", filesystem=s3, format="parquet")
    f = (pc.field("bbox", "xmin") < DOGU) & (pc.field("bbox", "xmax") > BATI) & (pc.field("bbox", "ymin") < KUZEY) & (pc.field("bbox", "ymax") > GUNEY)
    tb = d.to_table(filter=f)
    pq.write_table(tb, f"{ham}/{tip}.parquet", compression="zstd")
    print(tip, tb.num_rows, round(time.time() - t), "sn", flush=True)
Z = 13
n = 2 ** Z
kx = lambda lon: (lon + 180) / 360 * n
ky = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
for x in range(int(kx(BATI - .02)), int(kx(DOGU + .02)) + 1):
    for y in range(int(ky(KUZEY + .02)), int(ky(GUNEY - .02)) + 1):
        yol = f"{ham}/dem/{Z}_{x}_{y}.png"
        if not os.path.exists(yol):
            r = requests.get(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png", timeout=60)
            r.raise_for_status()
            open(yol, "wb").write(r.content)
print("yükseklik karoları tamam")
