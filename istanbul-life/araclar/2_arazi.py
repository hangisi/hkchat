"""Arazi yüksekliği (16 m), arazi türü (8 m) ve su yüzeyleri."""
import sys, math, glob, numpy as np, pyarrow.parquet as pq, shapely
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from ortak import *

ham, cikti = sys.argv[1], sys.argv[2]
Z = 13
kar = {}
for f in glob.glob(ham + f"/dem/{Z}_*.png"):
    _, x, y = f.split("/")[-1][:-4].split("_")
    a = np.asarray(Image.open(f).convert("RGB")).astype(np.float32)
    kar[int(x), int(y)] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
xs, ys = sorted({k[0] for k in kar}), sorted({k[1] for k in kar})
dem = np.vstack([np.hstack([kar[x, y] for x in xs]) for y in ys])
gx, gz = np.meshgrid(X0 + np.arange(GW) * CELL, Z0 + np.arange(GH) * CELL)
lon, lat = lonlat(gx, gz)
n = 2 ** Z
px = ((lon + 180) / 360 * n - xs[0]) * 256 - .5
py = ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - ys[0]) * 256 - .5
h = nd.map_coordinates(dem, [py, px], order=1, mode="nearest")

C8 = 8
RW, RH = W // C8, H // C8


def cokgenler(tablo, sutun=("class", "names")):
    for r in pq.read_table(f"{ham}/{tablo}.parquet", columns=[*sutun, "geometry"]).to_pylist():
        g = shapely.from_wkb(r["geometry"])
        for p in getattr(g, "geoms", [g]):
            if p.geom_type == "Polygon":
                yield r, p


def halka(c, adim):
    x, z = xz(*np.asarray(c).T[:2])
    return list(zip((x - X0) / adim, (z - Z0) / adim))


kirp = shapely.box(BATI - .05, GUNEY - .05, DOGU + .05, KUZEY + .05)


def boya(im, p, deger, adim, delik=None):
    p = shapely.make_valid(p.intersection(kirp))
    d = ImageDraw.Draw(im)
    for q in getattr(p, "geoms", [p]):
        if q.geom_type != "Polygon" or q.is_empty:
            continue
        d.polygon(halka(q.exterior.coords, adim), fill=deger)
        if delik is not None:
            for ic in q.interiors:
                d.polygon(halka(ic.coords, adim), fill=delik)


# --- deniz maskesi (4 m) ---
A = 4
den = Image.new("L", (W // A, H // A), 0)
goller = []
for r, p in cokgenler("water"):
    if r["class"] in ("ocean", "strait", "bay"):
        boya(den, p, 255, A, 0)
    elif r["class"] in ("lake", "reservoir", "water", "pond", "basin") and p.area * MLON * MLAT > 250:
        goller.append((r, p))
for r, p in cokgenler("land"):
    if r["class"] in ("island", "islet"):
        boya(den, p, 0, A)
dm = np.asarray(den) > 0
sdf = (nd.distance_transform_edt(~dm) - nd.distance_transform_edt(dm)) * A    # + kara, - deniz
sg = nd.map_coordinates(sdf, [(gz - Z0) / A - .5, (gx - X0) / A - .5], order=1, mode="nearest")
kara = np.where(sg > 0, np.maximum(h, 0), 0)
ag = nd.gaussian_filter((sg > 0).astype(np.float32), 3.0)
h = nd.gaussian_filter(kara, 3.0) / np.maximum(ag, .15)                        # SRTM'nin bina gürültüsünü bastır
h = np.where(sg > 0, np.maximum(h, 1.7 + np.clip(sg, 0, 120) * .012), -np.minimum(7, 1.4 + np.maximum(0, -sg) * .10))

# --- göller ---
su = []
for r, p in goller:
    m = Image.new("L", (GW, GH), 0)
    q = p.intersection(shapely.box(*lonlat(X0, Z0 + H), *lonlat(X0 + W, Z0)))
    if q.is_empty:
        continue
    for t in getattr(q, "geoms", [q]):
        if t.geom_type != "Polygon":
            continue
        c = np.array(xz(*np.asarray(t.exterior.simplify(1.5e-5).coords).T[:2])).T
        i = np.clip(((c - [X0, Z0]) / CELL).round().astype(int), 0, [GW - 1, GH - 1])
        sev = float(np.percentile(h[i[:, 1], i[:, 0]], 25)) - .4
        ImageDraw.Draw(m).polygon([tuple(v) for v in (c - [X0, Z0]) / CELL], fill=255)
        ic = np.asarray(m) > 0
        kiyi = nd.binary_dilation(ic, iterations=1) & ~ic
        h[ic] = sev - 2.2
        h[kiyi] = np.maximum(h[kiyi], sev + .35)
        su.append({"s": round(sev, 2), "p": [round(float(v), 1) for v in c[:-1].ravel()], "ad": (r["names"] or {}).get("primary")})
hi = np.clip(np.round(h * 20), -32000, 32000).astype(np.int32)                # 5 cm çözünürlük

# --- arazi türü rasteri ---
KOD = dict(kent=0, cim=2, orman=3, saha=4, mezar=5, askeri=6, sanayi=7, asfalt=8, meydan=9, okul=10, tarla=11, toprak=12, kum=13, su=14, calilik=15)
im = Image.new("L", (RW, RH), 11)
LC = dict(urban=0, forest=3, grass=2, crop=11, shrub=15, barren=12, wetland=2)
lc = [(r, p) for r, p in cokgenler("land_cover", ("subtype",))]
for ad in ("crop", "barren", "grass", "shrub", "forest", "urban"):
    for r, p in lc:
        if r["subtype"] == ad:
            boya(im, p, LC[ad], C8, None)
LU = dict(residential=0, commercial=0, retail=0, industrial=7, construction=12, brownfield=12, greenfield=2, military=6, base=6, airfield=2, school=10, university=10,
          kindergarten=10, college=10, hospital=0, religious=0, farmland=11, farmyard=12, meadow=2, orchard=15, cemetery=5, grave_yard=5, park=2, garden=2, grass=2,
          green=2, flowerbed=2, recreation_ground=2, nature_reserve=3, plaza=9, pedestrian=9, pitch=4, playground=9, track=4, railway=12, garages=8, quarry=12, dog_park=2,
          golf_course=2, stadium=9, beach_resort=13)
sira = ["military", "base", "airfield", "nature_reserve", "residential", "commercial", "retail", "industrial", "hospital", "religious", "school", "university", "college",
        "kindergarten", "farmland", "farmyard", "orchard", "construction", "brownfield", "greenfield", "railway", "garages", "quarry", "stadium", "meadow", "park",
        "recreation_ground", "garden", "golf_course", "cemetery", "grave_yard", "grass", "green", "dog_park", "flowerbed", "beach_resort", "plaza", "pedestrian", "playground", "pitch", "track"]
lu = list(cokgenler("land_use"))
orm = [(r, p) for r, p in cokgenler("land") if r["class"] in ("forest", "wood", "scrub", "heath", "grassland", "grass", "shrubbery", "sand", "beach")]
for ad in sira[:4]:
    [boya(im, p, LU[ad], C8) for r, p in lu if r["class"] == ad]
for r, p in orm:
    boya(im, p, dict(forest=3, wood=3, scrub=15, heath=15, sand=13, beach=13).get(r["class"], 2), C8)
for ad in sira[4:]:
    [boya(im, p, LU[ad], C8) for r, p in lu if r["class"] == ad]
inf = list(cokgenler("infrastructure"))
for r, p in inf:
    if r["class"] in ("apron", "parking", "runway", "taxiway", "helipad"):
        boya(im, p, 8, C8)
for r, p in goller:
    boya(im, p, 14, C8)
t = np.asarray(im).copy()
t[nd.zoom(dm, A / C8, order=0) if False else dm[::2, ::2]] = 14

ilb_yaz(f"{cikti}/arazi.ilb", {"h": fark(hi), "t": t.astype(np.uint8)},
        {"x0": X0, "z0": Z0, "w": W, "hh": H, "tile": TILE, "nx": NX, "nz": NZ, "cell": CELL, "gw": GW, "gh": GH, "rw": RW, "rh": RH, "rc": C8, "olcek": .05, "su": su,
         "lat0": LAT0, "lon0": LON0, "mlat": MLAT, "mlon": MLON})
np.save(ham + "/h.npy", hi.astype(np.float32) * .05)
np.save(ham + "/tur.npy", t)
Image.fromarray((np.clip(h / 450, 0, 1) * 255).astype(np.uint8)).save(ham + "/h.png")
pal = np.array([[150, 140, 130], [0, 0, 0], [120, 170, 90], [40, 90, 40], [60, 160, 80], [90, 120, 80], [140, 130, 90], [170, 165, 170], [90, 90, 95], [200, 190, 170], [180, 150, 120], [190, 185, 120],
                [160, 130, 90], [230, 215, 160], [70, 120, 180], [130, 140, 80]], np.uint8)
Image.fromarray(pal[t]).save(ham + "/tur.png")
print("yükseklik", h.min(), h.max(), "Meydan", h[(0 - Z0) // CELL, (0 - X0) // CELL], "göl", len(su), "deniz %", dm.mean())
