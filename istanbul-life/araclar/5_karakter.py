"""MakeHuman/MPFB (CC0) gövde + kıyafetlerden oyun karakterleri üretir.
python 5_karakter.py <mpfb/data> <ara3d-data/assets> <çıktı>      gerekenler: numpy pillow bpy"""
import sys, gzip, json, struct, math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from ortak import ilb_yaz

MP, AR, CIK = sys.argv[1:4]
SEC = sys.argv[4].split(",") if len(sys.argv) > 4 else None
V0, F, FT, UV, grup = [], [], [], [], {}
g = None
for l in open(MP + "/3dobjs/base.obj"):
    p = l.split()
    if not p:
        continue
    if p[0] == "v":
        V0.append([float(x) for x in p[1:4]])
    elif p[0] == "vt":
        UV.append([float(x) for x in p[1:3]])
    elif p[0] == "g":
        g = p[1]
    elif p[0] == "f":
        q = [x.split("/") for x in p[1:]]
        grup.setdefault(g, []).append(len(F))
        F.append([int(x[0]) - 1 for x in q])
        FT.append([int(x[1]) - 1 for x in q])
V0, UV = np.array(V0), np.array(UV)
kup = {k: np.unique([v for f in fs for v in F[f]]) for k, fs in grup.items() if k.startswith("joint")}


def hedef(ad):
    d = np.zeros_like(V0)
    for l in gzip.open(f"{MP}/targets/{ad}.target.gz", "rt"):
        p = l.split()
        if len(p) == 4 and p[0].isdigit():
            d[int(p[0])] = [float(x) for x in p[1:]]
    return d


def paket(ad):
    b = gzip.open(f"{AR}/proxies/{ad}.pack").read()
    n = struct.unpack("<I", b[4:8])[0]
    h = json.loads(b[8:8 + n])
    T = {"Uint32Array": "<u4", "Float32Array": "<f4", "Uint8Array": "u1"}
    b0 = 8 + n
    b0 += (-b0) % 4
    o = {a["name"]: np.frombuffer(b, T[a["type"]], a["length"], b0 + a["offset"]) for a in h["arrays"]}
    o["meta"] = h["meta"]
    return o


rig = json.load(open(MP + "/rigs/standard/rig.game_engine.json"))
agr = json.load(open(MP + "/rigs/standard/weights.game_engine.json"))["weights"]
KEM = "pelvis spine_01 spine_02 spine_03 neck_01 head clavicle_l upperarm_l lowerarm_l hand_l clavicle_r upperarm_r lowerarm_r hand_r thigh_l calf_l foot_l ball_l thigh_r calf_r foot_r ball_r".split()
EB = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20]
bon = [b for b in rig if b != "Root"]
WB = np.zeros((len(V0), len(bon)))
for i, b in enumerate(bon):
    for v, w in agr[b]:
        WB[v, i] = w
WB /= np.maximum(WB.sum(1, keepdims=True), 1e-9)


def hizala(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    v, c = np.cross(a, b), a @ b
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + K + K @ K / (1 + c)


def don(e, a):
    e = e / np.linalg.norm(e)
    K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]])
    return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K


def uc(V, e):
    s = e["strategy"]
    if s == "CUBE":
        return V[kup[e["cube_name"]]].mean(0)
    if s == "VERTEX":
        return V[e["vertex_index"]]
    return V[e["vertex_indices"]].mean(0)


def dur(V):
    """Kolları indirip parmakları büker; bütün kemiklerin dinlenme dönüşü birim olur."""
    H = {b: uc(V, rig[b]["head"]) for b in bon}
    T = {b: uc(V, rig[b]["tail"]) for b in bon}
    R, P = {}, {}

    def yap(b):
        e = rig[b]["parent"]
        if e in ("Root", "", None):
            R[b], P[b] = np.eye(3), H[b]
        else:
            if e not in R:
                yap(e)
            R[b], P[b] = R[e], P[e] + R[e] @ (H[b] - H[e])
        s = 1 if b.endswith("_l") else -1
        y = T[b] - H[b]
        if b.startswith("upperarm"):
            y = H["lowerarm" + b[-2:]] - H[b]
            R[b] = hizala(R[b] @ y, np.array([s * .13, -.985, -.02])) @ R[b]
        elif b.startswith("lowerarm"):
            y = H["hand" + b[-2:]] - H[b]
            R[b] = hizala(R[b] @ y, np.array([s * .03, -.985, .17])) @ R[b]
        elif b.startswith("hand"):
            y = H["middle_01" + b[-2:]] - H[b]
            R[b] = don(np.array([0, 1., 0]), s * .35) @ hizala(R[b] @ y, np.array([-s * .03, -.99, .14])) @ R[b]
        elif b[:3] in ("ind", "mid", "rin", "pin"):
            n = np.cross(H["pinky_01" + b[-2:]] - H["index_01" + b[-2:]], H["middle_01" + b[-2:]] - H["hand" + b[-2:]])
            ek = np.cross(R[b] @ (T[b] - H[b]), R["hand" + b[-2:]] @ n) * s
            ic = R["hand" + b[-2:]] @ (H["pinky_01" + b[-2:]] - H["index_01" + b[-2:]])
            R[b] = don(ic, -s * (.42 if "_01" in b else .55) * -1 * s) @ R[b]
    for b in bon:
        if b not in R:
            yap(b)
    A = np.stack([R[b] for b in bon])
    B = np.stack([P[b] - R[b] @ H[b] for b in bon])
    return A, B, {b: P[b] for b in bon}


ata = {}
for b in bon:
    e = b
    while e not in KEM:
        e = rig[e]["parent"]
    ata[b] = KEM.index(e)
W22 = np.zeros((len(V0), 22))
for i, b in enumerate(bon):
    W22[:, ata[b]] += WB[:, i]


def tek(ad, boy):
    """Kaynak dokular; 'solid' logosuz düz kumaş."""
    return Image.open(f"{AR}/textures/{ad}").convert("RGBA").resize(boy, Image.LANCZOS)


def renk(im, h):
    a = np.asarray(im).astype(np.float32)
    c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
    l = a[..., :3].mean(-1, keepdims=True) / 255
    l = l / max(.01, np.percentile(l, 90))
    a[..., :3] = np.clip(l, 0, 1.15) * c * 255
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA")


CIN = {
    "e": [("macrodetails/caucasian-male-young", 1), ("macrodetails/universal-male-young-averagemuscle-averageweight", 1)],
    "ek": [("macrodetails/caucasian-male-young", 1), ("macrodetails/universal-male-young-averagemuscle-maxweight", .55), ("macrodetails/universal-male-young-averagemuscle-averageweight", .45)],
    "ey": [("macrodetails/caucasian-male-old", .75), ("macrodetails/caucasian-male-young", .25), ("macrodetails/universal-male-old-averagemuscle-averageweight", .75), ("macrodetails/universal-male-young-averagemuscle-averageweight", .25)],
    "es": [("macrodetails/caucasian-male-young", 1), ("macrodetails/universal-male-young-maxmuscle-averageweight", .6), ("macrodetails/universal-male-young-averagemuscle-averageweight", .4)],
    "k": [("macrodetails/caucasian-female-young", 1), ("macrodetails/universal-female-young-averagemuscle-averageweight", 1)],
    "ky": [("macrodetails/caucasian-female-old", .6), ("macrodetails/caucasian-female-young", .4), ("macrodetails/universal-female-old-averagemuscle-averageweight", .5), ("macrodetails/universal-female-young-averagemuscle-maxweight", .5)],
}
A = 1024
YER = dict(giy=(0, 0, 640, 1024), ten=(640, 0, 384, 520), sac=(640, 520, 384, 296), ayak=(640, 816, 256, 208), goz=(896, 816, 64, 64), kas=(896, 880, 128, 64), duz=(960, 816, 64, 64), kil=(896, 944, 128, 80))


def karakter(ad, cins, kiyafet, sac=None, ayak="shoes04", ten=None, boy=1.76, boyama=None, ek=(), lod=(6500, 1100), goz="eyes_brown.png", buyuk=1):
    V = V0.copy()
    for h, w in CIN[cins]:
        V += hedef(h) * w
    kadin = cins[0] == "k"
    par = []                                                        # (pos, faces, uv, weights, bölge)
    sil = np.zeros(len(V), bool)
    say = np.zeros(len(V), int)

    def giydir(p, bolge, uvf=None, tut=None):
        s = [abs(V[a, i] - V[b, i]) / d for i, (a, b, d) in enumerate(p["meta"]["scale"])]
        r, w = p["refs"].reshape(-1, 3), p["weights"].reshape(-1, 3)
        po = (V[r] * w[..., None]).sum(1) + p["offsets"].reshape(-1, 3) * s
        ww = np.clip(w, 0, None)
        ww /= np.maximum(ww.sum(1, keepdims=True), 1e-6)
        n = p["faceVerts"].reshape(-1, 4)
        u = p["uvs"].reshape(-1, 2)[p["faceUVs"].reshape(-1, 4)]
        if tut is not None:
            m = tut(po, n)
            n, u = n[m], u[m]
        par.append([po, n, u, (r, ww), bolge])
        if len(p["deleteVerts"]):
            sil[p["deleteVerts"].astype(int) % len(V) if p["deleteVerts"].max() < len(V) else []] = True

    kisa = "sort" in ek
    diz = V[kup["joint-l-knee"]].mean(0)[1]
    bil = V[kup["joint-l-ankle"]].mean(0)[1]
    if kiyafet:
        giydir(paket("outfit_" + kiyafet), "giy", tut=(lambda po, n: po[n][:, :, 1].min(1) > diz - .25) if kisa else None)
    if ayak:
        giydir(paket("shoes_" + ayak), "ayak")
    if kisa:
        sil[(V[:, 1] < diz + .2) & (V[:, 1] > bil - .1)] = False
    if sac:
        giydir(paket("hair_" + sac), "sac")
    giydir(paket("eyes_low-poly"), "goz")
    giydir(paket("eyebrows_eyebrow00" + ("1" if not kadin else "6")), "kas")
    kf = np.array([F[i] for i in grup["body"]])
    kt = np.array([FT[i] for i in grup["body"]])
    tam = ~sil[kf].all(1)
    kend = (np.arange(len(V))[:, None].repeat(3, 1), np.tile([1., 0, 0], (len(V), 1)))
    gf, gt = kf[tam], kt[tam]
    cor = np.zeros(len(gf), bool)
    if kisa:
        o = V[gf][:, :, 1].mean(1)
        cor = (o < diz - .5) & (o > bil - 1)
        par.append([V + 0, gf[cor], None, kend, "corap"])
    par.append([V, gf[~cor], UV[gt[~cor]], kend, "ten"])
    N = np.zeros_like(V)
    for t in ((0, 1, 2), (0, 2, 3)):
        n = np.cross(V[kf[:, t[1]]] - V[kf[:, t[0]]], V[kf[:, t[2]]] - V[kf[:, t[0]]])
        for j in t:
            np.add.at(N, kf[:, j], n)
    N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    kafa = V[kup["joint-head"]].mean(0) if "joint-head" in kup else V[kup["joint-neck"]].mean(0)
    burun = V[:13380][(np.abs(V[:13380, 0]) < .15) & (V[:13380, 1] > kafa[1] - .3)][:, 2].max()
    c3 = V[kf].mean(1)
    tepe = V[:13380, 1].max()
    agiz = V[kup["joint-mouth"]].mean(0) if "joint-mouth" in kup else np.array([0, tepe - 1.75, burun - .3])
    if "ortu" in ek:
        # başörtüsü: baş + boyun + omuz yüzeyi yüz açıklığı bırakılarak dışa taşınır ve yumuşatılır
        boyun = V[kup["joint-neck"]].mean(0)
        # yüz ekseninden (+z) başlayan kutupsal yüzey: açıklık kenarı pürüzsüz elips, omuza örtü gibi iner
        gz = V[kup["joint-l-eye"]].mean(0)
        C = np.array([0, gz[1] - .12, gz[2] - .72])
        ycap, NP, NA = boyun[1] - .62, 56, 26
        G = V[np.unique(kf)]
        G = G[(G[:, 1] > ycap - .1) & (np.abs(G[:, 0]) < 1.5)] - C
        gu = np.linalg.norm(G, axis=1)
        Gb = G / gu[:, None]
        psi = np.arange(NP) / NP * 2 * np.pi

        def yon(al):                                                   # al: (NP,) kutup açısı
            return np.stack([np.sin(al) * np.cos(psi), np.sin(al) * np.sin(psi), np.cos(al)], 1)

        def des(D):
            c = D @ Gb.T
            r = np.where(c > .985, gu * c, 0).max(1)
            r = np.where(r <= 0, 1.0, r) + .10
            sn = np.where(D[:, 1] < -.05, (C[1] - ycap) / np.maximum(-D[:, 1], 1e-3), 99)
            return np.minimum(r, sn)
        el = 1 / np.hypot(np.cos(psi) / .565, np.sin(psi) / np.where(np.sin(psi) > 0, .66, .80))
        a0 = np.full(NP, .5)
        for _ in range(12):
            a0 = a0 * .5 + .5 * np.arcsin(np.clip(el / des(yon(a0)), 0, .98))
        AL = a0[None] + (np.pi - a0)[None] * (np.linspace(0, 1, NA)[:, None] ** 1.15)
        R = np.stack([des(yon(x)) for x in AL])
        for _ in range(3):
            Q = R.copy()
            Q[1:-1] = (R[1:-1] * 2 + R[:-2] + R[2:] + np.roll(R, 1, 1)[1:-1] + np.roll(R, -1, 1)[1:-1]) / 6
            R = np.maximum(Q, R - .05)
        R[0] -= .055
        R[-1] = R[-1].mean()
        O = np.concatenate([yon(x) * r[:, None] for x, r in zip(AL, R)]) + C
        kiv = np.sin(psi * 9)[None] * .022 * np.clip((boyun[1] + .5 - O[:, 1].reshape(NA, NP)) / .6, 0, 1)
        O += np.concatenate([yon(x) * r[:, None] for x, r in zip(AL, kiv)])
        idx = np.arange(NA * NP).reshape(NA, NP)
        sf = np.stack([idx[:-1], np.roll(idx, -1, 1)[:-1], np.roll(idx, -1, 1)[1:], idx[1:]], -1).reshape(-1, 4)[:, ::-1]
        gi = np.unique(kf)
        gi = gi[V[gi, 1] > ycap - .6]
        uz = np.linalg.norm(O[:, None] - V[gi][None], axis=2)
        ya = np.argsort(uz, axis=1)[:, :3]
        ag = 1 / (np.take_along_axis(uz, ya, 1) + .05)
        par.append([O, sf, None, (gi[ya], ag / ag.sum(1, keepdims=True)), "ortu"])
        t = par[[q[4] for q in par].index("ten")]
        c = V[t[1]].mean(1)
        ic = ((c[:, 0] / .66) ** 2 + ((c[:, 1] - C[1]) / .92) ** 2 < 1) & (c[:, 2] > C[2] + .1)
        m = ~((c[:, 1] > boyun[1] - .45) & (np.abs(c[:, 0]) < 1.4)) | ic
        t[1], t[2] = t[1][m], t[2][m]
    if "kollu" in ek:                                               # uzun kol: çıplak kol yüzeyi kumaş rengine geçer
        t = par[[q[4] for q in par].index("ten")]
        el = W22[t[1]][:, :, [KEM.index("hand_l"), KEM.index("hand_r")]].sum(-1).mean(1)
        c = V[t[1]].mean(1)
        m = (np.abs(c[:, 0]) > 1.45) & (el < .55) & (c[:, 1] > V[kup["joint-pelvis"]].mean(0)[1] - 1)
        par.append([V + N * .06, t[1][m], None, kend, "kol"])
        t[1], t[2] = t[1][~m], t[2][~m]
    if "etek" in ek:
        sf = np.array([F[i] for i in grup["helper-skirt"]])
        ys = V[sf][:, :, 1]
        ucs = V.copy()
        k = np.unique(sf)
        ucs[k, 0] *= 1.05
        ust_ = np.clip((ucs[k, 1] - bil) / .5, 0, 1)
        ucs[k, 0] *= 1 - .02 * ust_
        kb = ucs[k, 1] < diz
        ucs[k[kb], 1] = bil + .5 + (ucs[k[kb], 1] - ucs[k, 1].min()) * (diz - bil - .5) / max(.01, diz - ucs[k, 1].min())
        par.append([ucs, sf, None, kend, "etek"])

    # --- birleştir ---
    P3, FF, UU, RR, RW, BB = [], [], [], [], [], []
    o = 0
    for po, f, u, (r, w), b in par:
        if not len(f):
            continue
        kul, ters = np.unique(f, return_inverse=True)
        ters = ters.reshape(f.shape)
        P3.append(po[kul])
        RR.append(r[kul])
        RW.append(w[kul])
        FF.append(ters + o)
        o += len(kul)
        if u is None:
            q = po[f]
            if b == "kil":
                u = np.stack([q[..., 0] * .9 + .5, q[..., 1] * .9 % 1.0 * 0 + np.clip((q[..., 1] - agiz[1]) * .8 + .5, 0, 1)], -1)
            else:
                an = np.arctan2(q[..., 0], q[..., 2] - kafa[2] * 0)
                u = np.stack([np.full(q.shape[:2], .5), np.full(q.shape[:2], .5)], -1)
        kx, ky, kw, kh = YER[dict(corap="duz", ortu="duz", etek="duz", kol="duz").get(b, b)]
        if b in ("corap", "ortu", "etek", "kol"):                          # 64x64 düz renk alanının çeyrekleri
            qx, qy = dict(corap=(0, 0), ortu=(0, 0), etek=(1, 0), kol=(0, 1))[b]
            u = np.stack([(kx + 16 + 32 * qx + (u[..., 0] - .5) * 8) / A, 1 - (ky + 16 + 32 * qy) / A + 0 * u[..., 1]], -1)
        else:
            u = np.stack([(kx + u[..., 0] * kw) / A, 1 - (ky + (1 - u[..., 1]) * kh) / A], -1)
        UU.append(u)
        BB.append(np.full(len(f), b, object))
    P3, FF, UU, RR, RW, BB = map(np.concatenate, (P3, FF, UU, RR, RW, BB))
    wt = (W22[RR] * RW[..., None]).sum(1)
    wt5 = (WB[RR] * RW[..., None]).sum(1)
    if "etek" in ek:
        ev = np.unique(FF[BB == "etek"])
        t = np.clip((V[kup["joint-pelvis"]].mean(0)[1] - P3[ev, 1]) / 6, 0, 1)[:, None]
        yan = np.clip(P3[ev, 0:1] / 1.2, -1, 1) * .5 + .5
        for M, il in ((wt, KEM), (wt5, bon)):
            M[ev] = 0
            M[ev, il.index("pelvis")] = 1 - t[:, 0] * .72
            M[ev, il.index("thigh_l")] = (t * .72 * yan)[:, 0]
            M[ev, il.index("thigh_r")] = (t * .72 * (1 - yan))[:, 0]
    RA, RB, JP = dur(V)
    P4 = np.einsum("vb,bij,vj->vi", wt5, RA, P3) + wt5 @ RB
    zemin = P4[:, 1].min()
    olc = boy / (P4[:, 1].max() - zemin)
    if "ortu" in ek or sac:
        olc = boy / (V[:13380, 1].max() - zemin)
    P4 = (P4 - [0, zemin, 0]) * olc
    J = np.array([(JP[b] - [0, zemin, 0]) * olc for b in KEM])
    # --- doku atlası ---
    im = Image.new("RGBA", (A, A), (0, 0, 0, 255))
    boyama(im, dict(V=V, UV=UV, kf=kf, kt=kt, agiz=agiz)) if boyama else None
    t = tek("skin_" + (ten or ("young_caucasian_female" if kadin else "young_caucasian_male")) + ".jpg", (384, 520))
    # yalnız görünen ten korunur, kıyafet altı düz renkle kapatılır
    m = Image.new("L", (384, 520), 0)
    d = ImageDraw.Draw(m)
    for q in UV[gt]:
        d.polygon([(x * 384, (1 - y) * 520) for x, y in q], fill=255)
    m = m.filter(ImageFilter.MaxFilter(7))
    duz = Image.new("RGBA", t.size, tuple(int(v) for v in np.asarray(t)[260:300, 60:120, :3].mean((0, 1))) + (255,))
    im.paste(Image.composite(t, duz, m), YER["ten"][:2])
    if "biyik" in ek or "sakal" in ek:
        # sakal/bıyık ten dokusuna işlenir: yüz üçgenleri UV'de kıl yoğunluğuyla boyanır
        ly = V[kup["joint-l-eye"]].mean(0)[1] - .655
        x, dy, dz = np.abs(V[:, 0]), V[:, 1] - ly, V[:, 2] - burun
        yum = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
        by = yum((.30 - x) / .06) * yum((dy - .03) / .03) * yum((.175 - dy) / .04) * (dz > -.5)
        ust = np.where(x < .30, -.05, np.minimum(-.05 + (x - .30) * 1.5, .75))
        sk = yum((ust - dy) / .10) * yum((dy + .62) / .16) * (dz > -1.18) * (1 - yum(1 - np.hypot(x / .30, (dy + .01) / .085)))
        yn = yum((.12 - np.abs(x - .32)) / .06) * yum((.12 - dy) / .04) * yum((dy + .15) / .05) * (dz > -.7)
        w = np.maximum(by, np.maximum(sk, yn)) if "sakal" in ek else by
        ox, oy, tw, th = YER["ten"]
        S = 4
        mk = Image.new("L", (tw * S, th * S), 0)
        dm = ImageDraw.Draw(mk)
        for t_, u_ in zip(kf, kt):
            q = w[t_].mean()
            if q > .02:
                dm.polygon([(UV[k_][0] * tw * S, (1 - UV[k_][1]) * th * S) for k_ in u_], fill=int(q * 255))
        mk = np.asarray(mk.filter(ImageFilter.GaussianBlur(3)).resize((tw, th), Image.LANCZOS)).astype(float) / 255
        r_ = np.random.default_rng(3)
        gr = np.asarray(Image.fromarray((r_.random((th, tw)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.5))).astype(float) / 255
        kr = np.array([38, 29, 24] if "kir" not in ek else [176, 172, 166], float)
        al = np.clip(mk * (.40 if "kirli" in ek else .80 if "sakal" in ek else .95) * (.62 + .75 * gr), 0, .93)[..., None]
        kutu = (ox, oy, ox + tw, oy + th)
        tn = np.asarray(im.crop(kutu).convert("RGB")).astype(float)
        im.paste(Image.fromarray((tn * (1 - al) + kr * al).clip(0, 255).astype(np.uint8)), kutu[:2])
    im.paste(tek(goz, (64, 64)), YER["goz"][:2])
    kas = tek("eyebrows_eyebrow00" + ("1" if not kadin else "6") + ".png", (128, 64))
    im.paste(kas, YER["kas"][:2])
    if sac:
        im.paste(SACRENK(tek(f"hair_{sac}.png", (384, 296)), ek), YER["sac"][:2])
    if ayak and not any(e.startswith("ayak:") for e in ek):
        im.paste(tek("outfit_" + ayak + ".jpg", (256, 208)), YER["ayak"][:2])
    r_ = np.random.default_rng(3)
    k = (r_.random((80, 128)) * 255).astype(np.uint8)
    k = np.asarray(Image.fromarray(k).resize((128, 20)).resize((128, 80)).filter(ImageFilter.GaussianBlur(.6)))
    kl = np.zeros((80, 128, 4), np.uint8)
    kl[..., :3] = np.array([34, 26, 22] if "kir" not in ek else [120, 116, 112]) + (k[..., None] // 9)
    kl[..., 3] = np.where(k > (40 if "sakal" not in ek else 66), 255, 0)
    im.paste(Image.fromarray(kl, "RGBA"), YER["kil"][:2])
    if buyuk > 1:
        im = keskin(im, buyuk, kiyafet, ten or ("young_caucasian_female" if kadin else "young_caucasian_male"), sac, ayak)
    return azalt(ad, P4, FF, UU, wt, BB, J, im, lod)


def keskin(im, n, kiyafet, ten, sac, ayak):
    """Atlası n kat büyütür; kaynak dokuların ince ayrıntısını (boyanmış renkleri bozmadan) geri ekler."""
    o = np.asarray(im.resize((A * n, A * n), Image.BICUBIC)).astype(np.float32).copy()
    for b, ad in (("giy", f"outfit_{kiyafet}.jpg"), ("ten", f"skin_{ten}.jpg"), ("sac", f"hair_{sac}.png"), ("ayak", f"outfit_{ayak}.jpg")):
        x, y, w, h = YER[b]
        hi = tek(ad, (w * n, h * n)).convert("RGB")
        lo = np.asarray(hi.resize((w, h), Image.LANCZOS).resize((w * n, h * n), Image.BICUBIC)).astype(np.float32)
        d = np.asarray(hi).astype(np.float32) - lo
        o[y * n:(y + h) * n, x * n:(x + w) * n, :3] += d.mean(-1, keepdims=True) * 1.15
    return Image.fromarray(o.clip(0, 255).astype(np.uint8), "RGBA")


def SACRENK(im, ek):
    a = np.asarray(im).astype(np.float32)
    k = next((e[4:] for e in ek if e.startswith("sac:")), None)
    if k:
        c = np.array([int(k[i:i + 2], 16) for i in (1, 3, 5)], np.float32)
        l = a[..., :3].mean(-1, keepdims=True)
        a[..., :3] = np.clip(l / max(1, np.percentile(l[a[..., 3] > 128], 70)) * c, 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA")


def azalt(ad, P, Q, U, W, B, J, im, lod):
    import bpy
    cik = {}
    for sv, hdf in enumerate(lod):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        me = bpy.data.meshes.new("k")
        me.from_pydata(P.tolist(), [], Q.tolist())
        uv = me.uv_layers.new(name="u")
        uv.data.foreach_set("uv", U.reshape(-1))
        ob = bpy.data.objects.new("k", me)
        bpy.context.scene.collection.objects.link(ob)
        for j in range(22):
            vg = ob.vertex_groups.new(name=str(j))
            for w in np.unique(np.round(W[:, j], 2)):
                if w > .01:
                    vg.add(np.where(np.round(W[:, j], 2) == w)[0].tolist(), float(w), "REPLACE")
        uc3 = len(Q) * 2
        md = ob.modifiers.new("d", "DECIMATE")
        md.ratio = min(1, hdf / uc3)
        md.use_collapse_triangulate = True
        ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
        m = ev.to_mesh()
        m.calc_loop_triangles()
        nt = len(m.loop_triangles)
        lp, vi = np.zeros(nt * 3, np.int32), np.zeros(len(m.loops), np.int32)
        m.loop_triangles.foreach_get("loops", lp)
        m.loops.foreach_get("vertex_index", vi)
        co, no, uu = np.zeros(len(m.vertices) * 3), np.zeros(len(m.vertices) * 3), np.zeros(len(m.loops) * 2)
        m.vertices.foreach_get("co", co)
        m.vertices.foreach_get("normal", no)
        m.uv_layers[0].data.foreach_get("uv", uu)
        co, no, uu = co.reshape(-1, 3), no.reshape(-1, 3), uu.reshape(-1, 2)
        ww = np.zeros((len(co), 22))
        for v in m.vertices:
            for q in v.groups:
                ww[v.index, q.group] = q.weight
        an = np.c_[vi[lp], np.round(uu[lp] * 4096)].astype(np.int64)
        tk, ters = np.unique(an, axis=0, return_inverse=True)
        ters = ters.reshape(-1)
        s = tk[:, 0]
        o4 = np.argsort(-ww[s], 1)[:, :4]
        w4 = np.take_along_axis(ww[s], o4, 1)
        w4 = w4 / np.maximum(w4.sum(1, keepdims=True), 1e-6)
        wb = np.round(w4 * 255).astype(int)
        wb[:, 0] += 255 - wb.sum(1)
        cik.update({f"p{sv}": np.round(co[s] * 8000).clip(-32767, 32767).astype(np.int16), f"n{sv}": np.round(no[s] * 127).astype(np.int8), f"u{sv}": np.round(tk[:, 1:] / 4096 * 65535).clip(0, 65535).astype(np.uint16),
                    f"j{sv}": o4.astype(np.uint8), f"w{sv}": wb.astype(np.uint8), f"i{sv}": ters.astype(np.uint16)})
        print(ad, "LOD", sv, "üçgen", nt, "nokta", len(s))
    ilb_yaz(f"{CIK}/{ad}.ilb", cik, {"kemik": KEM, "ebeveyn": EB, "j": np.round(J, 4).ravel().tolist(), "olcek": 1 / 8000})
    im.save(f"{CIK}/{ad}.webp", quality=84, method=6)
    return im


font = lambda n: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", n)


def ikili(kaynak, ust, alt, uralt=None, sinir=.41, yazi=None, serit=None, solid=True):
    """Üst (tişört/gömlek) ve alt (pantolon) alanlarını ayrı renklendirir. ust/alt=None özgün dokuyu bırakır."""
    def f(im, b):
        oz = tek(f"outfit_{kaynak}.jpg", (640, 1024))
        dz = tek(f"outfit_{kaynak}_{'solid' if solid else 'dye'}.jpg", (640, 1024))
        y = int(1024 * sinir)
        o = oz.copy()
        if ust:
            o.paste(renk(dz.crop((0, 0, 640, y)), ust), (0, 0))
        if alt and y < 1024:
            o.paste(renk(dz.crop((0, y, 640, 1024)), alt), (0, y))
        if ust and kaynak.startswith("female"):
            o.paste(renk(dz.crop((466, y, 640, 1024)), ust), (466, y))
        d = ImageDraw.Draw(o)
        for s in serit or []:
            d.rectangle(s[:4], fill=s[4])
        for t, x, yy, n, c in yazi or []:
            d.text((x, yy), t, font=font(n), fill=c, anchor="mm")
        im.paste(o, YER["giy"][:2])
    return f


def duzle(f, corap=None, ortu=None, etek=None, ayak=None, kol=None):
    def g(im, b):
        f(im, b)
        d = ImageDraw.Draw(im)
        x, y, w, h = YER["duz"]
        d.rectangle([x, y, x + 31, y + 63], fill=corap or ortu or "#222")
        d.rectangle([x + 32, y, x + 63, y + 63], fill=etek or "#222")
        d.rectangle([x, y + 32, x + 31, y + 63], fill=kol or "#222")
        if ayak:
            im.paste(renk(tek("outfit_shoes04.jpg", (256, 208)), ayak), YER["ayak"][:2])
    return g


L = []
yap = lambda *a, **k: L.append((a, k)) if SEC is None or a[0] in SEC else None
m4 = "male_casualsuit04"
yap("oyuncu", "e", "male_casualsuit01", "short01", "shoes02", boyama=duzle(ikili("male_casualsuit01", None, None)), ek=("sakal", "kirli"), lod=(17000, 1600), boy=1.80, buyuk=2)
yap("koruma", "es", "male_elegantsuit01", "short01", "shoes04", boy=1.86, boyama=duzle(ikili("male_elegantsuit01", None, None), ayak="#121212"), lod=(9000, 1300))
yap("erkek1", "e", "male_casualsuit04", "short01", "shoes04", boyama=duzle(ikili(m4, "#c9c5bb", "#2b2d33")), ek=("sakal",))
yap("erkek2", "ek", "male_casualsuit03", "short04", "shoes01", boyama=duzle(ikili("male_casualsuit03", None, None)), ek=("biyik",))
yap("erkek3", "e", "male_elegantsuit01", "short02", "shoes04", boyama=duzle(ikili("male_elegantsuit01", None, None), ayak="#1a1512"))
yap("dede", "ey", "male_casualsuit05", "short04", "shoes01", ten="old_caucasian_male", boy=1.70, boyama=duzle(ikili("male_casualsuit05", None, None)), ek=("biyik", "kir", "sac:#b9b6b0"))
yap("usta1", "ek", "male_casualsuit05", "short01", "shoes02", ten="middleage_caucasian_male", boy=1.73, boyama=duzle(ikili("male_casualsuit05", None, None)), ek=("biyik",))
yap("usta2", "e", "male_worksuit01", "short02", "shoes02", ten="middleage_caucasian_male", boyama=duzle(ikili("male_worksuit01", None, None)), ek=("sakal",))
yap("kadin1", "k", "female_casualsuit01", "long01", "shoes04", boy=1.64, boyama=duzle(ikili("female_casualsuit01", "#8f4a52", None)))
yap("kadin2", "k", "female_elegantsuit01", "ponytail01", "shoes03", boy=1.65, boyama=duzle(ikili("female_elegantsuit01", None, None)))
yap("kadin3", "k", "female_casualsuit01", None, "shoes04", boy=1.62, boyama=duzle(ikili("female_casualsuit01", "#6d7f74", "#3d4a57"), ortu="#d9c9b4", etek="#3d4a57", kol="#6d7f74"), ek=("ortu", "etek", "kollu"))
yap("teyze", "ky", "female_casualsuit01", None, "shoes04", ten="old_caucasian_female", boy=1.58, boyama=duzle(ikili("female_casualsuit01", "#4a3c4c", "#2f2d38"), ortu="#8d5a64", etek="#2f2d38", kol="#4a3c4c"), ek=("ortu", "etek", "kollu"))
navy, koyu = "#1c2946", "#161d2e"
yap("polis", "es", "male_casualsuit04", "short02", "shoes04", boyama=duzle(ikili(m4, navy, koyu, yazi=[("POLİS", 118, 150, 28, "#f2f4f7"), ("POLİS", 372, 118, 13, "#f2f4f7")])))
yap("jandarma", "es", "male_casualsuit04", "short02", "shoes04", boyama=duzle(ikili(m4, "#2c4a66", "#22384e", yazi=[("JANDARMA", 118, 150, 19, "#f4f4f0")])))
def kamuflaj(im, b):
    r = np.random.default_rng(7)
    dz = np.asarray(tek("outfit_male_casualsuit04_solid.jpg", (640, 1024)))[..., :3].mean(-1) / 235
    a = np.asarray(Image.fromarray((r.random((64, 40)) * 255).astype(np.uint8)).resize((640, 1024), Image.BICUBIC)).astype(float)
    c = np.asarray(Image.fromarray((r.random((90, 56)) * 255).astype(np.uint8)).resize((640, 1024), Image.BICUBIC)).astype(float)
    o = np.zeros((1024, 640, 3))
    o[:] = (118, 112, 84)
    o[a > 140] = (84, 92, 62)
    o[c > 150] = (92, 74, 54)
    o[(a < 88) & (c < 120)] = (48, 52, 40)
    im.paste(Image.fromarray((o * dz[..., None]).clip(0, 255).astype(np.uint8)), (0, 0))
yap("asker", "es", "male_casualsuit04", None, "shoes02", boyama=duzle(kamuflaj))
yap("ozelharekat", "es", "male_casualsuit03", None, "shoes02", boyama=duzle(ikili("male_casualsuit03", "#20242c", "#20242c", sinir=1.0, solid=True)), ek=("sakal",))
def forma(im, b):
    """Boş forma: renkleri oyun içinde takıma göre boyanır (kırmızı kanal=ana, yeşil=ikincil)."""
    o = Image.new("RGBA", (640, 1024), "#ff0000")
    dz = np.asarray(tek("outfit_male_casualsuit04_solid.jpg", (640, 1024)))[..., :3].mean(-1)
    d = ImageDraw.Draw(o)
    for x in (18, 62, 106, 150, 194, 300, 344, 388, 432):
        d.rectangle([x, 0, x + 21, 420], fill="#00ff00")
    d.rectangle([0, 420, 640, 1024], fill="#00ff00")
    a = np.asarray(o).astype(float)
    a[..., :3] *= (dz / 235)[..., None]
    im.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8), "RGBA"), (0, 0))
yap("futbolcu", "es", "male_casualsuit04", "short02", "shoes02", boy=1.81, boyama=duzle(forma, corap="#ff0000"), ek=("sort",))
import os
os.makedirs(CIK, exist_ok=True)
for a, k in L:
    karakter(*a, **k)
