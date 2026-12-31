"""Binalar (2 km'lik paketler), gerçek işyerlerinin cephelere yerleştirilmesi ve işaretli yerler."""
import sys, json, re, collections as C, numpy as np, pyarrow.parquet as pq, shapely
from shapely import STRtree
from scipy.spatial import cKDTree
from ortak import *

ham, cikti = sys.argv[1], sys.argv[2]
HM, TUR = np.load(ham + "/h.npy"), np.load(ham + "/tur.npy")
yol, yc = np.load(ham + "/yol.npz"), shapely.from_wkb(np.load(ham + "/yolcz.npy", allow_pickle=True))
rng = np.random.default_rng(34)
t = pq.read_table(f"{ham}/building.parquet", columns=["names", "class", "subtype", "height", "num_floors", "min_height", "is_underground", "geometry"])
g = shapely.from_wkb(t["geometry"].to_numpy(zero_copy_only=False))
g = shapely.force_2d(shapely.transform(g, lambda c: np.array(xz(c[:, 0], c[:, 1])).T))
cok = shapely.get_type_id(g) == 6
g[cok] = [max(m.geoms, key=lambda p: p.area) for m in g[cok]]
g = shapely.simplify(g, .35)
sinif, alt = np.array(t["class"].to_pylist(), object), np.array(t["subtype"].to_pylist(), object)
isim = np.array([((n or {}).get("primary") or "").strip() for n in t["names"].to_pylist()], object)
yuk = np.array([h or 0 for h in t["height"].to_pylist()], float)
kat = np.array([h or 0 for h in t["num_floors"].to_pylist()], float)
yer = np.array([bool(v) for v in t["is_underground"].to_pylist()])
cx, cz = shapely.get_coordinates(shapely.centroid(g)).T
al = shapely.area(g)
tut = (al > 9) & ~yer & (cx > X0 + 6) & (cx < X0 + W - 6) & (cz > Z0 + 6) & (cz < Z0 + H - 6) & np.isin(sinif, ["terrace", "ger"], invert=True)
i = np.minimum(((cz - Z0) / 8).astype(int).clip(0), TUR.shape[0] - 1), np.minimum(((cx - X0) / 8).astype(int).clip(0), TUR.shape[1] - 1)
tur_r = TUR[i]
tut &= tur_r != 14
g, sinif, alt, isim, yuk, kat, cx, cz, al, tur_r = (a[tut] for a in (g, sinif, alt, isim, yuk, kat, cx, cz, al, tur_r))
N = len(g)

# --- tür ---
APT, EV, SAN, TIC, OKUL, CAMI, HAST, AVM, RESMI, BARAKA, KULE, OTEL, ISTASYON, ASKERI, SERA, OTOPARK, CATI, DIGER, KURAN, STAD = range(20)
tip = np.full(N, APT)
es = dict(apartments=APT, residential=APT, house=EV, detached=EV, semidetached_house=EV, industrial=SAN, warehouse=SAN, commercial=TIC, retail=TIC, office=TIC, supermarket=TIC, school=OKUL, kindergarten=OKUL,
          university=OKUL, dormitory=OKUL, library=RESMI, mosque=CAMI, hospital=HAST, public=RESMI, civic=RESMI, government=RESMI, fire_station=RESMI, post_office=RESMI, hotel=OTEL, train_station=ISTASYON,
          transportation=ISTASYON, hangar=SAN, shed=BARAKA, hut=BARAKA, garage=BARAKA, garages=BARAKA, outbuilding=BARAKA, service=BARAKA, guardhouse=BARAKA, kiosk=BARAKA, toilets=BARAKA, cabin=BARAKA,
          shelter=CATI, roof=CATI, carport=CATI, greenhouse=SERA, military=ASKERI, parking=OTOPARK, stadium=STAD, grandstand=DIGER, sports_centre=DIGER, sports_hall=DIGER, barn=SAN)
for a, b in es.items():
    tip[sinif == a] = b
bos = np.array([s is None for s in sinif])
tip[bos & (al < 34)] = BARAKA
tip[bos & (tur_r == 7) & (al > 120)] = SAN
tip[bos & (al > 1700)] = SAN
tip[bos & (tur_r == 10) & (al > 150)] = OKUL
tip[bos & (tur_r == 6)] = ASKERI
tip[bos & np.isin(tur_r, [3, 11, 12, 15]) & (al < 220) & (tip == APT)] = EV
rx = lambda p: np.array([bool(re.search(p, s, re.I)) for s in isim])
tip[rx(r"camii|mescid") & (al > 40)] = CAMI
tip[rx(r"belediye(si)?( baş|$)|kaymakam|adliye|valili")] = RESMI
tip[rx(r"polis|emniyet|karakol")] = RESMI
tip[rx(r"\bavm\b|alışveriş merk")] = AVM
tip[rx(r"hastane")] = HAST
tip[rx(r"itfaiye")] = RESMI
tip[rx(r"kur.?.?an kursu")] = KURAN

# alışveriş merkezleri arazi kullanım poligonlarından
lu = [(r, shapely.transform(shapely.from_wkb(r["geometry"]), lambda c: np.array(xz(c[:, 0], c[:, 1])).T)) for r in pq.read_table(f"{ham}/land_use.parquet", columns=["names", "class", "geometry"]).to_pylist() if (r["names"] or {}).get("primary")]
BT = STRtree(g)
for r, p in lu:
    ad = r["names"]["primary"]
    if re.search(r"\bavm\b|atlaspark|viaport outlet", ad, re.I) and p.geom_type != "Point":
        k = BT.query(p, predicate="intersects")
        k = [q for q in k if al[q] > 700 and tip[q] not in (CAMI, OKUL) and g[q].intersection(p).area > .5 * al[q]]
        for q in k:
            tip[q] = AVM
            isim[q] = isim[q] or ad
    if re.search(r"hastane", ad, re.I) and r["class"] == "hospital":
        for q in BT.query(p, predicate="contains"):
            if al[q] > 300:
                tip[q] = HAST
                isim[q] = isim[q] or ad

# --- kat sayısı ---
bil = (kat > 0) & (kat < 60)
kat[~bil & (yuk > 3)] = np.round(yuk[~bil & (yuk > 3)] / 3.15)
bil = (kat > 0) & np.isin(tip, [APT, TIC, KULE])
KD = cKDTree(np.c_[cx, cz][bil])
u, k = KD.query(np.c_[cx, cz], k=7, distance_upper_bound=600)
kb = np.r_[kat[bil], np.nan]
med = np.nanmedian(np.where(np.isfinite(u), kb[np.minimum(k, bil.sum())], np.nan), axis=1)
med = np.where(np.isnan(med), 4, med)
eks = kat <= 0
r = rng.normal(0, .9, N)
f = np.clip(np.round(np.minimum(med, 9) + r), 2, 12)
f = np.where(al < 60, np.minimum(f, 3), np.where(al < 95, np.minimum(f, 4), f))
kat[eks] = f[eks]
for a, lo, hi in [(EV, 1, 3), (SAN, 1, 2), (BARAKA, 1, 1), (CATI, 1, 1), (SERA, 1, 1), (AVM, 3, 5), (OKUL, 2, 4), (RESMI, 3, 6), (HAST, 3, 8), (ASKERI, 1, 3), (CAMI, 1, 1), (ISTASYON, 1, 2)]:
    m = eks & (tip == a)
    kat[m] = np.clip(f[m], lo, hi)
kat = np.maximum(1, np.minimum(kat, 45))
tip[(tip == APT) & (kat >= 13)] = KULE
kyk = np.full(N, 2.95)
for a, h in {SAN: 6.2, AVM: 5.0, OKUL: 3.6, HAST: 3.8, RESMI: 3.7, TIC: 3.5, CATI: 5.2, CAMI: 8.0, ISTASYON: 6.0, SERA: 3.5, OTOPARK: 3.1, DIGER: 7}.items():
    kyk[tip == a] = h
yy = np.where((yuk > 2.5) & (tip != CAMI), yuk, kat * kyk + np.where(np.isin(tip, [APT, TIC, KULE]), .9, .3))
yy = np.minimum(yy, 190)
print("bina", N, "tür", C.Counter(tip.tolist()).most_common(), "kat ort", kat.mean().round(1))

# --- cephe yönü: yola bakan, dükkânlı, bitişik ---
rk = shapely.orient_polygons(g, exterior_cw=False)
ha = shapely.get_exterior_ring(rk)
co, no_ = shapely.get_coordinates(ha, return_index=True)
son = np.r_[no_[1:] != no_[:-1], True]
A, B, bi = co[~son], np.roll(co, -1, axis=0)[~son], no_[~son]
d = B - A
L = np.hypot(d[:, 0], d[:, 1])
nr = np.c_[d[:, 1], -d[:, 0]] / np.maximum(L, 1e-6)[:, None]
mid = (A + B) / 2
# dış normal yönünü sına
ic = shapely.contains_xy(rk[bi], mid[:, 0] + nr[:, 0] * .05, mid[:, 1] + nr[:, 1] * .05)
nr[ic] *= -1
arac = np.where(yol["s"] <= 9)[0]
YT = STRtree(yc[arac])
kod = np.zeros(len(A), np.uint8)
yolk = np.full(len(A), -1)
uz = L > 1.2
dis = mid + nr * .9
q = np.where(uz)[0]
a, b = BT.query(shapely.points(dis[q]), predicate="within")
bitisik = np.zeros(len(A), bool)
bitisik[q[a]] = True
q = np.where(uz & ~bitisik)[0]
a, b = YT.query_nearest(shapely.points(mid[q]), max_distance=24, all_matches=False)
sl = shapely.get_coordinates(shapely.shortest_line(shapely.points(mid[q[a]]), yc[arac[b]])).reshape(-1, 2, 2)
v = sl[:, 1] - sl[:, 0]
dl = np.hypot(v[:, 0], v[:, 1])
cosx = (v * nr[q[a]]).sum(1) / np.maximum(dl, .01)
ok = (cosx > .62) & (dl < yol["w"][arac[b]] + 11)
kod[q[a][ok]] = 1
yolk[q[a][ok]] = arac[b[ok]]
kod[bitisik] = 3
sy = np.where(yolk >= 0, yol["s"][yolk], 99)
bt_ = tip[bi]
ol = np.select([(sy == 2) | (sy == 3), sy == 4, sy == 9, (sy == 5) | (sy == 7), sy == 1], [.88, .72, .9, .16, .3], 0)
ol = np.where(np.isin(bt_, [APT, TIC, KULE, OTEL]) & (L > 3.6), ol, 0)
zar = rng.random(N)[bi]                                   # bina bazında tutarlı
kod[(kod == 1) & (zar < ol)] = 2

# --- gerçek işyerleri ---
GR = {0: "grocery_store convenience_store warehouse_club_store superstore supermarket delicatessen health_food_store specialty_grocery_store", 1: "restaurant turkish_restaurant steakhouse seafood_restaurant barbecue_restaurant buffet_restaurant soup_restaurant diner breakfast_and_brunch_restaurant chicken_restaurant cafeteria mediterranean_restaurant kebab_restaurant",
      2: "cafe coffee_shop tea_room hookah_bar lounge dessert_shop ice_cream_shop", 3: "barber hair_salon beauty_salon nail_salon", 4: "clothing_store womens_clothing_store mens_clothing_store childrens_clothing_store fashion_and_apparel_store shoe_store fashion_boutique bridal_shop lingerie_store fashion_accessories_store department_store",
      5: "pharmacy", 6: "bank bank_or_credit_union", 7: "auto_dealer used_car_dealer motorcycle_dealer car_rental_service", 8: "automotive_repair auto_parts_store auto_detailing tire_dealer_and_repair car_wash automotive_service auto_customization",
      9: "electronics_store mobile_phone_store appliance_store computer_store it_service_and_computer_repair", 10: "hardware_store building_supply_store home_improvement_store lighting_store glass_and_mirror_sales_service", 11: "furniture_store home_goods_store carpet_store linen_store mattress_store fabric_store",
      12: "bakery", 13: "real_estate_service real_estate_agent", 14: "bookstore printing_service toy_store arts_crafts_and_hobby_store", 15: "flowers_and_gifts_store", 16: "jewelry_store eyewear_store", 17: "fast_food_restaurant doner_kebab_restaurant pizza_restaurant burger_restaurant sandwich_shop",
      18: "gym pilates_studio fitness_studio", 19: "butcher_shop pet_store beauty_supply_store cosmetics_and_fragrance_store sporting_goods_store tobacco_shop second_hand_store dry_cleaning travel_service insurance_agency", 20: "hotel", 21: "atm", 22: "gas_station", 23: "shopping_mall", 24: "police_station", 25: "fire_station"}
KG = {c: k for k, v in GR.items() for c in v.split()}
P = pq.read_table(f"{ham}/place.parquet", columns=["names", "taxonomy", "confidence", "geometry"]).to_pylist()
yr = []
for p in P:
    c = KG.get((p["taxonomy"] or {}).get("primary"))
    ad = ((p["names"] or {}).get("primary") or "").strip()
    if c is None or (p["confidence"] or 0) < .55 or not ad or re.search(r"[^\x00-\u024F’‘“”–•&\s]", ad):
        continue
    ad = re.sub(r"\s+", " ", ad)
    if len(ad) > 34:
        ad = re.split(r"\s[-|–•/(]\s?|,", ad)[0][:34].rsplit(" ", 1)[0] if len(re.split(r"\s[-|–•/(]\s?|,", ad)[0]) > 34 else re.split(r"\s[-|–•/(]\s?|,", ad)[0]
    if re.match(r"^(av|dr|dt|uzm|psk|op|prof|doç)\b\.?", ad, re.I):      # kişi adıyla anılan muayenehane ve bürolar alınmaz
        continue
    x, z = map(float, xz(*shapely.from_wkb(p["geometry"]).coords[0][:2]))
    if X0 + 6 < x < X0 + W - 6 and Z0 + 6 < z < Z0 + H - 6:
        yr.append((c, ad.strip(" -–"), x, z, p["confidence"]))
KURANYER = []
for p in P:
    ad = ((p["names"] or {}).get("primary") or "").strip()
    if re.search(r"kur.?.?an kurs", ad, re.I) and (p["confidence"] or 0) > .5:
        x, z = map(float, xz(*shapely.from_wkb(p["geometry"]).coords[0][:2]))
        if X0 + 20 < x < X0 + W - 20 and Z0 + 20 < z < Z0 + H - 20:
            KURANYER.append((0, ad[:44], x, z))
print("işyeri", len(yr), "Kur'an kursu", len(KURANYER))
bil = [y for y in yr if y[0] <= 20 and y[0] != 21]
pp = shapely.points([(y[2], y[3]) for y in bil])
uygun = ~np.isin(tip, [CAMI, OKUL, BARAKA, SERA, CATI, ASKERI, HAST, STAD])
ui = np.where(uygun)[0]
UT = STRtree(g[ui])
a, b = UT.query_nearest(pp, max_distance=18, all_matches=False)
ek = np.searchsorted(bi, np.arange(N + 1))
dol, dk, avm_ic, gor = C.defaultdict(int), [], C.defaultdict(list), set()
sira = sorted(zip(a, ui[b]), key=lambda q: -bil[q[0]][4])
for i, b_ in sira:
    c, ad, x, z, _ = bil[i]
    an = (ad.casefold(), int(x // 60), int(z // 60))
    if an in gor:
        continue
    gor.add(an)
    if tip[b_] == AVM:
        avm_ic[b_].append([c, ad])
        continue
    e = np.arange(ek[b_], ek[b_ + 1])
    e = e[(kod[e] == 1) | (kod[e] == 2)]
    e = e[L[e] > 2.6]
    if not len(e):
        continue
    e = e[np.argsort(np.hypot(mid[e, 0] - x, mid[e, 1] - z) - (kod[e] == 2) * 4)]
    for j in e:
        n = max(1, int(L[j] / 5.0))
        if dol[j] < n:
            kod[j] = 2
            dk.append((b_, j - ek[b_], dol[j], c, ad))
            dol[j] += 1
            break
print("cepheye yerleşen gerçek dükkân", len(dk), "AVM içi", sum(map(len, avm_ic.values())), {isim[k]: len(v) for k, v in avm_ic.items()})

# --- benzinlikler: çatı poligonuna ya da yakındaki boşluğa ---
benz = []
hepsi = STRtree(np.r_[g, shapely.buffer(yc[arac], yol["w"][arac] + 1)])
for c, ad, x, z, cf in sorted((y for y in yr if y[0] == 22), key=lambda y: -y[4]):
    if any(abs(x - o[1]) + abs(z - o[2]) < 90 for o in benz):
        continue
    k = [q for q in BT.query(shapely.Point(x, z), predicate="dwithin", distance=45) if tip[q] == CATI and al[q] > 60]
    if k:
        q = min(k, key=lambda q: shapely.distance(g[q], shapely.Point(x, z)))
        benz.append((ad, float(cx[q]), float(cz[q]), int(1)))
        continue
    for rr in (0, 8, 14, 20, 28, 36):
        ya = [(x + rr * np.cos(t), z + rr * np.sin(t)) for t in np.arange(0, 6.28, .5)] if rr else [(x, z)]
        uy = [w for w in ya if not len(hepsi.query(shapely.Point(*w).buffer(9), predicate="intersects"))]
        if uy:
            benz.append((ad, float(uy[0][0]), float(uy[0][1]), 0))
            break
print("benzinlik", len(benz))

# --- paketler ---
import os
os.makedirs(cikti + "/bina", exist_ok=True)
for f_ in os.listdir(cikti + "/bina"):
    os.remove(cikti + "/bina/" + f_)
pk = ((cz - Z0) // PACK).astype(int) * 10 + ((cx - X0) // PACK).astype(int)
dkb = C.defaultdict(list)
for w in dk:
    dkb[w[0]].append(w)
top, ozel = 0, []
goster = np.isin(tip, [CAMI, KURAN, OKUL, HAST, AVM, RESMI, OTEL, ISTASYON, TIC, DIGER, SAN])
for p in np.unique(pk):
    ii = np.where(pk == p)[0]
    ii = ii[np.lexsort((cx[ii] // TILE, cz[ii] // TILE))]
    ox, oz = X0 + (p % 10) * PACK, Z0 + (p // 10) * PACK
    ad, adn = [""], {"": 0}
    nk, V, K, bn, D = [], [], [], [], []
    for yk, b_ in enumerate(ii):
        e = slice(ek[b_], ek[b_ + 1])
        c = np.round((A[e] - [ox, oz]) * 20).astype(np.int32)
        nk.append(len(c))
        V.append(np.diff(np.vstack([[0, 0], c]), axis=0) if yk == 0 else np.diff(np.vstack([onc, c]), axis=0))
        onc = c[-1]
        K.append(kod[e])
        s = isim[b_] if goster[b_] else ""
        bn.append(adn.setdefault(s, len(adn)))
        if len(adn) > len(ad):
            ad.append(s)
        for _, j, sl_, c_, s in dkb.get(b_, []):
            if s not in adn:
                adn[s] = len(ad)
                ad.append(s)
            D.append((yk, j, sl_, c_, adn[s]))
    V = np.vstack(V)
    D = np.array(D, np.int64).reshape(-1, 5)
    top += ilb_yaz(f"{cikti}/bina/{p}.ilb", {"n": np.array(nk, np.uint16), "x": V[:, 0].astype(np.int32), "z": V[:, 1].astype(np.int32), "k": np.concatenate(K).astype(np.uint8), "t": tip[ii].astype(np.uint8),
                                            "kat": kat[ii].astype(np.uint8), "h": np.round(yy[ii] * 10).astype(np.uint16), "ad": np.array(bn, np.uint16),
                                            "db": D[:, 0].astype(np.uint16), "de": D[:, 1].astype(np.uint8), "ds": D[:, 2].astype(np.uint8), "dt": D[:, 3].astype(np.uint8), "da": D[:, 4].astype(np.uint16)}, {"ox": int(ox), "oz": int(oz), "ad": ad})
for b_ in np.where(np.isin(tip, [CAMI, KURAN, HAST, AVM, RESMI, ISTASYON, OTEL]) & (isim != ""))[0]:
    ozel.append([int(tip[b_]), isim[b_], round(float(cx[b_]), 1), round(float(cz[b_]), 1), round(float(al[b_]))])
avmler = {}
for k, v in avm_ic.items():
    s = isim[k] or "AVM"
    o = avmler.setdefault(s, {"x": round(float(cx[k]), 1), "z": round(float(cz[k]), 1), "d": []})
    o["d"] += v
def oby(p):
    """Poligonun yönlü kutusu: merkez, yarı boyutlar, uzun eksen açısı."""
    k = shapely.minimum_rotated_rectangle(p)
    c = np.asarray(k.exterior.coords)[:4] if k.geom_type == "Polygon" else np.zeros((4, 2))
    a, b = c[1] - c[0], c[2] - c[1]
    if np.hypot(*a) < np.hypot(*b):
        a, b = b, a
    m = c.mean(0)
    return [round(float(m[0]), 1), round(float(m[1]), 1), round(float(np.hypot(*a) / 2), 1), round(float(np.hypot(*b) / 2), 1), round(float(np.arctan2(a[1], a[0])), 4)]


saha, santiye, stad, askeri = [], [], [], []
from collections import OrderedDict
icd = shapely.box(X0 + 30, Z0 + 30, X0 + W - 30, Z0 + H - 30)
for r in pq.read_table(f"{ham}/land_use.parquet", columns=["names", "class", "source_tags", "geometry"]).to_pylist():
    s = r["class"]
    if s not in ("pitch", "construction", "stadium", "military", "base", "airfield"):
        continue
    p = shapely.transform(shapely.from_wkb(r["geometry"]), lambda c: np.array(xz(c[:, 0], c[:, 1])).T)
    p = max(getattr(p, "geoms", [p]), key=lambda q: q.area)
    if p.geom_type != "Polygon" or not icd.contains(p.centroid):
        continue
    ad = (r["names"] or {}).get("primary") or ""
    if s == "pitch" and p.area > 180:
        saha.append(oby(p) + [dict(r["source_tags"] or []).get("sport", "")])
    elif s == "construction" and p.area > 250:
        dolu = [q for q in BT.query(p, predicate="intersects")]
        santiye.append(oby(p) + [round(p.area), int(sum(al[q] for q in dolu) / p.area * 100), np.round(np.asarray(p.simplify(1).exterior.coords)[:-1].ravel(), 1).tolist()])
    elif s == "stadium":
        stad.append(oby(p) + [ad])
    elif s in ("military", "base", "airfield"):
        askeri.append([ad, np.round(np.asarray(p.simplify(6).exterior.coords)[:-1].ravel(), 1).tolist()])
for k in np.where(tip == STAD)[0]:
    stad.append(oby(g[k]) + [isim[k]])
print("saha", len(saha), "şantiye", len(santiye), "stad", stad, "askeri", [a[0] for a in askeri])
kuran = [[y[1], round(y[2], 1), round(y[3], 1)] for y in KURANYER]
json.dump({"ad": BOLGE_AD, "ozel": ozel, "saha": saha, "santiye": santiye, "stad": stad, "askeri": askeri, "kuran": kuran, "benzin": [[b[0], round(b[1], 1), round(b[2], 1), b[3]] for b in benz], "avm": avmler, "polis": [[y[1], round(y[2], 1), round(y[3], 1)] for y in yr if y[0] == 24 and re.search(r"polis|emniyet|karakol", y[1], re.I)],
           "galeri": [[y[1], round(y[2], 1), round(y[3], 1)] for y in yr if y[0] == 7 and y[4] > .9]}, open(f"{cikti}/yerler.json", "w"), ensure_ascii=False, separators=(",", ":"))
print("ham MB", top / 1e6, "özel yer", len(ozel))
