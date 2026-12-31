"""Yol ve ray ağı: bağlantı noktalarından bölme, köprü/alt geçit yükseltme, gerçek bina açıklığına göre yol ve kaldırım genişliği."""
import sys, heapq, json, collections as C, numpy as np, pyarrow.parquet as pq, shapely
from shapely import STRtree
from ortak import *

ham, cikti = sys.argv[1], sys.argv[2]
HM, TUR = np.load(ham + "/h.npy"), np.load(ham + "/tur.npy")


def arazi(x, z):
    """Oyundaki üçgenlemeyle birebir aynı yükseklik."""
    u, v = np.clip((np.asarray(x) - X0) / CELL, 0, GW - 1.001), np.clip((np.asarray(z) - Z0) / CELL, 0, GH - 1.001)
    i, j = u.astype(int), v.astype(int)
    f, g = u - i, v - j
    a, b, c, d = HM[j, i], HM[j, i + 1], HM[j + 1, i], HM[j + 1, i + 1]
    return np.where(f + g <= 1, a + (b - a) * f + (c - a) * g, d + (c - d) * (1 - f) + (b - d) * (1 - g))


SINIF = dict(motorway=0, trunk=1, primary=2, secondary=3, tertiary=4, residential=5, living_street=6, unclassified=7, service=8, pedestrian=9, track=10, footway=11, path=11, cycleway=11, steps=12)
#            otoyol  D100   ana   cadde  cadde2 sokak  yaşam  diğer  servis yaya  patika yürüyüş merdiven
TEK = [15.0, 11.5, 9.5, 8.0, 6.6, 5.6, 5.0, 5.6, 4.2, 4.5, 3.2, 2.2, 2.6, 4.4, 14.0]
CIFT = [15.0, 14.0, 12.5, 11.0, 8.4, 6.8, 5.4, 6.4, 5.0, 5.0, 3.4, 2.2, 2.6, 4.4, 14.0]
KALD = [0, 0, 3.4, 3.0, 2.6, 1.9, 1.2, 1.5, 0, 0, 0, 0, 0]
EGIM = [.035, .045, .06, .06, .07, .08, .08, .08, .08, .08, .1, .1, .3, .02, .04]
seg = pq.read_table(f"{ham}/segment.parquet", columns=["id", "names", "subtype", "class", "subclass", "level_rules", "road_flags", "rail_flags", "width_rules", "connectors", "access_restrictions", "destinations", "geometry"]).to_pylist()
dugum, E, adlar, adno = {}, [], [""], {"": 0}


def no(k):
    return dugum.setdefault(k, len(dugum))


def adi(r):
    a = ((r["names"] or {}).get("primary") or "").strip()
    if a not in adno:
        adno[a] = len(adlar)
        adlar.append(a)
    return adno[a]


ic = lambda x, z: (x > X0 + 4) & (x < X0 + W - 4) & (z > Z0 + 4) & (z < Z0 + H - 4)
yon = []
for r in seg:
    ray = r["subtype"] == "rail" and r["class"] == "standard_gauge"
    if not ray and (r["subtype"] != "road" or r["class"] not in SINIF or r["subclass"] in ("sidewalk", "crosswalk", "cycle_crossing")):
        continue
    g = np.asarray(shapely.from_wkb(r["geometry"]).coords)[:, :2]
    P = np.array(xz(g[:, 0], g[:, 1])).T
    d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    L = d[-1]
    if L < .5:
        continue
    bay = r["rail_flags"] if ray else r["road_flags"]
    kes = {0.0: no(r["connectors"][0]["connector_id"]) if r["connectors"] else no((r["id"], 0)), 1.0: no(r["connectors"][-1]["connector_id"]) if r["connectors"] else no((r["id"], 1))}
    for c in r["connectors"] or []:
        kes[min(1.0, max(0.0, c["at"]))] = no(c["connector_id"])
    for kural in (r["level_rules"] or []) + (bay or []):
        for b in kural["between"] or []:
            if not any(abs(b - k) * L < .6 for k in kes):
                kes[b] = no((r["id"], round(b, 7)))
    par = r["access_restrictions"] or []
    if not ray and any(a["access_type"] == "denied" and not (a.get("when") or {}).get("heading") and not (a.get("when") or {}).get("mode") for a in par) and SINIF[r["class"]] < 8 and False:
        continue
    geri = any(a["access_type"] == "denied" and (a.get("when") or {}).get("heading") == "backward" for a in par)
    ileri = any(a["access_type"] == "denied" and (a.get("when") or {}).get("heading") == "forward" for a in par)
    gen = next((w["value"] for w in r["width_rules"] or [] if w["value"]), 0)
    s = 13 if ray else SINIF[r["class"]]
    if s == 8 and "Formula-1" in ((r["names"] or {}).get("primary") or "") and r["subclass"] is None:
        s = 14                                                      # yarış pisti
    link = r["subclass"] == "link"
    if r["destinations"] and s <= 2:
        et = [l["value"] for l in r["destinations"][0]["labels"] or []][:4]
        yon.append((P[0][0], P[0][1], P[min(1, len(P) - 1)][0] - P[0][0], P[min(1, len(P) - 1)][1] - P[0][1], et))
    ks = sorted(kes)
    for a, b in zip(ks, ks[1:]):
        if (b - a) * L < .25:
            continue
        m = (a + b) / 2
        icinde = lambda q: not q["between"] or q["between"][0] <= m <= q["between"][1]
        sev = next((k["value"] for k in r["level_rules"] or [] if icinde(k)), 0)
        bv = {v for k in bay or [] if icinde(k) for v in k["values"]}
        if "is_under_construction" in bv or "is_abandoned" in bv or "is_indoor" in bv:
            continue
        ta = (b - a) * L
        q = (d > a * L + .05) & (d < b * L - .05)
        uc = lambda t: [np.interp(t * L, d, P[:, 0]), np.interp(t * L, d, P[:, 1])]
        pt = np.vstack([uc(a), P[q], uc(b)])
        if not ic(pt[:, 0], pt[:, 1]).all():
            continue
        E.append(dict(a=kes[a], b=kes[b], p=pt, s=s, link=link, sev=sev, kop="is_bridge" in bv, tun="is_tunnel" in bv, tl=ta, tek=geri, ters=ileri, gen=gen, ad=adi(r), sid=r["id"]))
# uzun gerçek tüneller çizilmez; kısa olanlar alt geçittir
tl = C.defaultdict(float)
for e in E:
    if e["tun"]:
        tl[e["sid"]] += e["tl"]
E = [e for e in E if not (e["tun"] and tl[e["sid"]] > 170)]
for e in E:
    if e["ters"] and not e["tek"]:
        e["a"], e["b"], e["p"], e["tek"] = e["b"], e["a"], e["p"][::-1], True
print("kenar", len(E), "düğüm", len(dugum), "köprü", sum(e["kop"] for e in E), "alt geçit", sum(e["tun"] for e in E))

# --- farklı kattaki kesişimler ---
cz = np.array([shapely.LineString(e["p"]) for e in E])
ag = STRtree(cz)
sevler = np.array([e["sev"] for e in E])
kes = []
ii = np.where(sevler != 0)[0]
qa, qb = ag.query(cz[ii], predicate="intersects")
gor = set()
for i, j in zip(ii[qa], qb):
    if i == j or (min(i, j), max(i, j)) in gor or sevler[i] == sevler[j] or {E[i]["a"], E[i]["b"]} & {E[j]["a"], E[j]["b"]}:
        continue
    gor.add((min(i, j), max(i, j)))
    u, l = (i, j) if sevler[i] > sevler[j] else (j, i)
    if E[u]["s"] in (11, 12) and E[l]["s"] in (11, 12):
        continue
    pt = cz[i].intersection(cz[j])
    pt = pt.representative_point() if pt.geom_type != "Point" else pt
    kes.append((sevler[u], u, l, pt.x, pt.y))
print("katlı kesişim", len(kes))


def sik(P, adim=9.0):
    o = [P[0]]
    for a, b in zip(P, P[1:]):
        n = max(1, int(np.ceil(np.hypot(*(b - a)) / adim)))
        o += [a + (b - a) * k / n for k in range(1, n + 1)]
    return np.array(o)


# nokta çizgesi: her kenarın sık noktaları; uçlar düğümlerde ortak
YG = [TEK[e["s"]] if e["s"] != 13 else 5 for e in E]
D = [sik(e["p"]) for e in E]
bas = np.cumsum([0] + [len(p) - 2 for p in D])
nd0 = len(dugum)
NP = nd0 + bas[-1]
PX = np.zeros((NP, 2))
kom = C.defaultdict(list)
idx = []
for k, (e, p) in enumerate(zip(E, D)):
    ids = np.r_[e["a"], nd0 + bas[k] + np.arange(len(p) - 2), e["b"]].astype(int)
    idx.append(ids)
    PX[ids] = p
    m = EGIM[e["s"]]
    dd = np.hypot(*np.diff(p, axis=0).T)
    for t in range(len(ids) - 1):
        kom[ids[t]].append((ids[t + 1], dd[t] * m))
        kom[ids[t + 1]].append((ids[t], dd[t] * m))
T = arazi(PX[:, 0], PX[:, 1])
OF = np.zeros(NP)


def yay(kay):
    hp = [(-OF[k], k) for k in kay]
    heapq.heapify(hp)
    while hp:
        o, k = heapq.heappop(hp)
        if -o < OF[k] - 1e-6:
            continue
        for q, az in kom[k]:
            y = -o - az
            if y > OF[q] + .02 and y > .1:
                OF[q] = y
                heapq.heappush(hp, (-y, q))


acik = np.zeros(NP, bool)
kes.sort()
for tur in range(4):
    deg = 0
    for _, u, l, x, z in kes:
        iu, il = idx[u], idx[l]
        ku = iu[np.argsort(np.hypot(PX[iu, 0] - x, PX[iu, 1] - z))[:2]]
        kl = il[np.argmin(np.hypot(PX[il, 0] - x, PX[il, 1] - z))]
        yaya = E[u]["s"] >= 11
        hedef = T[kl] + OF[kl] + (7.6 if E[l]["s"] == 13 else 6.3)
        yk = YG[l] / 2 + 4
        yakin = iu[np.hypot(PX[iu, 0] - x, PX[iu, 1] - z) < yk]
        for k in set(ku) | set(yakin):
            if T[k] + OF[k] < hedef - .02:
                OF[k] = hedef - T[k]
                deg += 1
                yay([k])
        if tur == 3:
            acik[iu[np.hypot(PX[iu, 0] - x, PX[iu, 1] - z) < YG[l] / 2 + 3.5]] = True
    # köprü tablaları uçlar arasında düz gider
    for k, e in enumerate(E):
        if e["kop"]:
            i = idx[k]
            dd = np.r_[0, np.cumsum(np.hypot(*np.diff(PX[i], axis=0).T))]
            y = np.interp(dd, [0, dd[-1]], [T[i[0]] + OF[i[0]], T[i[-1]] + OF[i[-1]]])
            OF[i] = np.maximum(OF[i], y - T[i])
            if tur == 3:
                acik[i[1:-1]] = True
    print("tur", tur, "yükseltilen", deg, "en çok", OF.max().round(1))
    if not deg and tur < 3:
        pass
# yumuşat
zor = OF.copy()
for _ in range(3):
    ort = OF.copy()
    for k in np.where(OF > .1)[0]:
        kk = kom[k]
        ort[k] = max(OF[k] if acik[k] else 0, .5 * OF[k] + .5 * np.mean([OF[q] for q, _ in kk]))
    OF = ort

# --- bina açıklığı ---
bt = pq.read_table(f"{ham}/building.parquet", columns=["geometry", "class"])
bg = shapely.from_wkb(bt["geometry"].to_numpy(zero_copy_only=False))
bg = shapely.transform(bg, lambda c: np.array(xz(c[:, 0], c[:, 1])).T)
bk = np.array([c not in ("roof", "carport") for c in bt["class"].to_pylist()])
bg = shapely.force_2d(bg[bk])
BT = STRtree(bg)
sp, se, sn = [], [], []
for k, e in enumerate(E):
    if e["s"] > 9:
        continue
    p = e["p"]
    dd = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    if dd[-1] < 1:
        continue
    t = np.arange(min(2.5, dd[-1] / 2), dd[-1], 7)
    i = np.clip(np.searchsorted(dd, t) - 1, 0, len(p) - 2)
    y = p[i + 1] - p[i]
    y = y / np.maximum(np.hypot(y[:, 0], y[:, 1]), 1e-6)[:, None]
    sp.append(np.c_[np.interp(t, dd, p[:, 0]), np.interp(t, dd, p[:, 1])])
    se.append(np.full(len(t), k))
    sn.append(np.c_[-y[:, 1], y[:, 0]])                     # sağ taraf (z güneye bakar)
sp, se, sn = map(np.vstack, (sp, [s[:, None] for s in se], sn))
se = se[:, 0]
pt = shapely.points(sp)
a, b = BT.query(pt, predicate="dwithin", distance=14)
kc = shapely.get_coordinates(shapely.shortest_line(pt[a], bg[b])).reshape(-1, 2, 2)
v = kc[:, 1] - kc[:, 0]
uz = np.hypot(v[:, 0], v[:, 1])
sag = (v * sn[a]).sum(1) > 0
AC = np.full((len(E), 2), 14.0)
for t in (0, 1):
    m = sag == bool(t)
    mn = np.full(len(sp), 14.0)
    np.minimum.at(mn, a[m], uz[m])
    o = np.lexsort((mn, se))
    s0 = np.r_[0, np.where(np.diff(se[o]))[0] + 1]
    n = np.diff(np.r_[s0, len(se)])
    AC[se[o][s0], t] = mn[o][s0 + (n * .12).astype(int)]
yari, kal = np.zeros(len(E)), np.zeros((len(E), 2))
for k, e in enumerate(E):
    s = e["s"]
    if s in (13, 14):
        yari[k] = 2.2 if s == 13 else 7.0
        continue
    w = e["gen"] or (TEK if e["tek"] else CIFT)[s]
    if e["link"]:
        w = 6.5 if s <= 1 else 6.0
    if e["gen"]:
        w = min(max(w, 3.0), 18)
    l, r = AC[k]
    yari[k] = max(1.5, min(w / 2, min(l, r) - .45)) if s <= 9 else w / 2
    m = e["p"][len(e["p"]) // 2]
    t = TUR[int((m[1] - Z0) / 8), int((m[0] - X0) / 8)]
    kent = t in (0, 7, 8, 9, 10) or min(l, r) < 13
    if s <= 7 and not e["link"] and kent:
        for y in (0, 1):
            g = min(KALD[s], AC[k][y] - yari[k] - .12)
            kal[k][y] = g if g >= .55 else 0
print("yarı genişlik ort", yari.mean().round(2), "kaldırımlı", (kal.max(1) > 0).mean().round(2))

# --- düğümleri sıkıştır ve yaz ---
kul = np.unique(np.concatenate([[e["a"], e["b"]] for e in E]))
yn = np.full(len(dugum), -1)
yn[kul] = np.arange(len(kul))
yuk = [OF[i].max() > .25 for i in idx]
npts, X, Y, bx, bz, oh, oa = [], [], [], [], [], [], []
for k, e in enumerate(E):
    p = D[k] if yuk[k] else e["p"]
    q = np.round(p * 10).astype(np.int32)
    npts.append(len(p))
    bx.append(q[0, 0])
    bz.append(q[0, 1])
    f = np.diff(q, axis=0)
    X.append(f[:, 0])
    Y.append(f[:, 1])
    if yuk[k]:
        oh.append(np.round((T[idx[k]] + OF[idx[k]]) * 20))
        oa.append(acik[idx[k]])
bayrak = np.array([e["tek"] * 1 + e["kop"] * 2 + e["tun"] * 4 + e["link"] * 8 + (yuk[k]) * 16 for k, e in enumerate(E)], np.uint8)
dg = np.round(PX[kul] * 10).astype(np.int32)

# --- noktalar: ışık, geçit, durak, ağaç, lamba, park, bank ... ---
I = pq.read_table(f"{ham}/infrastructure.parquet", columns=["names", "class", "geometry", "height"]).to_pylist()
arac = [k for k, e in enumerate(E) if e["s"] <= 8]
AT = STRtree(cz[arac])
der = C.Counter()
for k in arac:
    der[E[k]["a"]] += 1
    der[E[k]["b"]] += 1
kav = np.array([k for k, v in der.items() if v >= 3])
from scipy.spatial import cKDTree
KT = cKDTree(PX[kav])
isik, gecit, durak, nokta, pol, istasyon, piersi = set(), [], [], [], [], [], []
NK = dict(street_lamp=1, bench=2, waste_disposal=3, recycling=3, fountain=4, helipad=5, power_tower=6, communication_tower=7, mobile_phone_tower=7, atm=8, viewpoint=9, artwork=9, toll_booth=10, lift_gate=11, minaret=12)
for r in I:
    g = shapely.from_wkb(r["geometry"])
    c = g.representative_point()
    x, z = map(float, xz(c.x, c.y))
    if not ic(x, z):
        continue
    s = r["class"]
    ad = (r["names"] or {}).get("primary")
    if s == "traffic_signals":
        u, k = KT.query([x, z])
        if u < 45:
            isik.add(int(yn[kav[k]]))
    elif s == "crossing":
        k = arac[AT.nearest(shapely.Point(x, z))]
        if cz[k].distance(shapely.Point(x, z)) < 5 and E[k]["s"] <= 7:
            gecit.append((k, cz[k].project(shapely.Point(x, z), normalized=True)))
    elif s == "bus_stop":
        k = arac[AT.nearest(shapely.Point(x, z))]
        if cz[k].distance(shapely.Point(x, z)) < 25:
            durak.append((x, z, k, ad or "Durak"))
    elif s in ("subway_station", "railway_station", "ferry_terminal", "bus_station") and ad:
        istasyon.append([s, ad, round(x, 1), round(z, 1)])
    elif s in NK:
        nokta.append((NK[s], x, z))
    if s in ("runway", "taxiway") and g.geom_type == "LineString":
        q = np.round(np.array(xz(*np.asarray(g.coords).T[:2])).T, 1)
        pol.append([s, 45 if s == "runway" else 18, q.ravel().tolist()])
    if s in ("pier", "boardwalk"):
        for t in getattr(g, "geoms", [g]):
            q = np.asarray(t.exterior.coords if t.geom_type == "Polygon" else t.coords)
            piersi.append([t.geom_type == "Polygon", np.round(np.array(xz(*q.T[:2])).T, 1).ravel().tolist()])
agac = []
for r in pq.read_table(f"{ham}/land.parquet", columns=["class", "geometry"]).to_pylist():
    if r["class"] in ("tree", "tree_row"):
        g = shapely.from_wkb(r["geometry"])
        q = np.array(xz(*shapely.get_coordinates(g).T[:2])).T
        if len(q) > 1:
            q = sik(q, 8)
        agac += [t for t in q if ic(*t)]
agac = np.round(np.array(agac or [[0, 0]]) * 10).astype(np.int32).reshape(-1, 2)
yon = [y for y in yon if ic(y[0], y[1])]
ilb_yaz(f"{cikti}/yol.ilb", {
    "na": yn[[e["a"] for e in E]].astype(np.uint32), "nb": yn[[e["b"] for e in E]].astype(np.uint32), "s": np.array([e["s"] for e in E], np.uint8), "f": bayrak,
    "w": np.round(yari * 10).astype(np.uint8), "kl": np.round(kal[:, 0] * 10).astype(np.uint8), "kr": np.round(kal[:, 1] * 10).astype(np.uint8),
    "ad": np.array([e["ad"] for e in E], np.uint16), "n": np.array(npts, np.uint16), "bx": np.array(bx, np.int32), "bz": np.array(bz, np.int32),
    "dx": np.concatenate(X).astype(np.int16), "dz": np.concatenate(Y).astype(np.int16), "eh": np.concatenate(oh).astype(np.int16), "ea": np.concatenate(oa).astype(np.uint8),
    "nx": dg[:, 0], "nz": dg[:, 1], "isik": np.array(sorted(isik), np.uint32), "gk": np.array([g[0] for g in gecit], np.uint32), "gt": np.array([g[1] for g in gecit], np.float32),
    "dkx": np.array([d[0] for d in durak], np.float32), "dkz": np.array([d[1] for d in durak], np.float32), "dke": np.array([d[2] for d in durak], np.uint32),
    "pk": np.array([p[0] for p in nokta], np.uint8), "px": np.array([p[1] for p in nokta], np.float32), "pz": np.array([p[2] for p in nokta], np.float32),
    "ax": agac[:, 0], "az": agac[:, 1]},
    {"adlar": adlar, "durak": [d[3] for d in durak], "istasyon": istasyon, "pist": pol, "iskele": piersi, "yon": [[round(y[0], 1), round(y[1], 1), round(y[2], 1), round(y[3], 1), y[4]] for y in yon]})
np.savez(ham + "/yol.npz", s=np.array([e["s"] for e in E]), w=yari, kl=kal[:, 0], kr=kal[:, 1], yuk=np.array(yuk), ad=np.array([e["ad"] for e in E]))
np.save(ham + "/yolcz.npy", shapely.to_wkb(cz))
print("toplam km", sum(shapely.length(cz)) / 1000, "ışık", len(isik), "geçit", len(gecit), "durak", len(durak), "yükseltilmiş kenar", sum(yuk), "pist", [p[0] for p in pol].count("runway"), "iskele", len(piersi), "ağaç", len(agac), "yön", len(yon))
