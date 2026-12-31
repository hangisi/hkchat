"""Zemin/cephe doku dizisi: 512x512 katmanlar alt alta. renk.webp (RGB) + yuk.webp (gri yükseklik).
Kullanım: 6_doku.py <fit klasörü (fitout-assets, Poly Haven CC0)> <aframe-enviropacks/package/asset> <çıktı>"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
FIT, ENV, CIK = sys.argv[1:4]
N = 512
rs = np.random.default_rng(5)

def gur(f, oct=5, s=1):                       # döşenebilir gürültü (0..1)
    r = np.random.default_rng(s); o = np.zeros((N, N)); a = 1; t = 0
    for k in range(oct):
        n = f * 2 ** k
        if n > N: break
        g = r.random((n, n)); g = np.pad(g, ((2, 3), (2, 3)), mode="wrap")
        im = Image.fromarray((g * 65535).astype(np.uint16).astype(np.int32), "I").convert("F")
        b = N // n
        im = im.resize((b * (n + 5), b * (n + 5)), Image.BICUBIC).crop((2 * b, 2 * b, 2 * b + N, 2 * b + N)) if N % n == 0 else im.resize((N, N), Image.BICUBIC)
        o += np.asarray(im) / 65535 * a; t += a; a *= .55
    o /= t; return (o - o.min()) / (o.max() - o.min())

def renkle(h, r1, r2): h = np.clip(h, 0, 1)[..., None]; return np.array(r1, float) * (1 - h) + np.array(r2, float) * h
def bul(a, r=1): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))) / 255
def oku(p, kirp=None):
    im = Image.open(p).convert("RGB")
    return np.asarray((im.crop(kirp) if kirp else im).resize((N, N), Image.LANCZOS)).astype(float)
def yuk(c, k=1.6):
    l = c.mean(-1) / 255; d = l - np.asarray(Image.fromarray((l * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(24))) / 255
    return np.clip(.5 + d * k, 0, 1)
def disp(p): return np.asarray(Image.open(p).convert("L").resize((N, N), Image.LANCZOS)) / 255

K = []
def ekle(ad, c, h): K.append((ad, np.clip(c, 0, 255), np.clip(h, 0, 1)))

# 0 asfalt: 4 m döşeme; agrega + çatlak + yama
ag = rs.random((N, N)); ag = .6 * bul(ag, .7) + .4 * bul(rs.random((N, N)), 1.6); ag = (ag - ag.min()) / (ag.max() - ag.min())
c = renkle(ag * .8 + gur(4, 4, 2) * .5 - .15, (52, 53, 55), (112, 111, 108))
f = np.abs(gur(4, 5, 9) - .5); ca = np.clip(1 - f / .006, 0, 1) * (gur(2, 2, 11) > .55); c *= (1 - .55 * bul(ca, .6))[..., None]
ekle("asfalt", c, ag * .7 - bul(ca, .8) * .5)
# 1 kilit parke (20x10 cm, 2 m döşeme)
im = Image.new("L", (N, N), 0); d = ImageDraw.Draw(im); rk = np.zeros((N, N)); q = N / 20
ri = Image.new("L", (N, N), 0); dr = ImageDraw.Draw(ri)
for j in range(20):
    for i in range(-1, 11):
        x = i * 2 * q + (j % 2) * q; v = int(90 + rs.random() * 130)
        for ox in (0, N if x < 0 else (-N if x + 2 * q > N else 0)):
            d.rounded_rectangle([x + 1.4 + ox, j * q + 1.4, x + 2 * q - 1.8 + ox, j * q + q - 1.8], 3, fill=255); dr.rectangle([x + ox, j * q, x + 2 * q + ox, j * q + q], fill=v)
m = np.asarray(im.filter(ImageFilter.GaussianBlur(.9))) / 255; v = np.asarray(ri) / 255
c = renkle(v * .75 + ag * .35 - .05, (108, 104, 100), (166, 160, 152)) * (.45 + .55 * m[..., None]); ekle("parke", c * (.88 + .2 * gur(4, 3, 4))[..., None], m * .8 + ag * .15)
s = oku(FIT + "/wall.plaster-white_0.png"); ekle("siva", s / s.mean() * 205, yuk(s, 3))
s = oku(FIT + "/wall.brick-red_0.png"); ekle("tugla", s, yuk(s, 2))
# 4 beton: düz döküm, ince gözenek ve hafif leke
bt = .5 * bul(rs.random((N, N)), .7) + .5 * bul(rs.random((N, N)), 1.6); bt = (bt - bt.min()) / (bt.max() - bt.min()); gz = (bul(rs.random((N, N)), 1.1) > .632).astype(float); lk = gur(3, 5, 41)
ekle("beton", renkle(bt * .35 + lk * .75 - .05, (128, 126, 121), (170, 168, 162)) * (1 - .16 * bul(gz, .6))[..., None], np.clip(.55 + bt * .3 - gz * .4, 0, 1))
# 5 kiremit: 8 sütun x 6 sıra (2.4 m)
y, x = np.mgrid[0:N, 0:N] / N; kx = x * 10 % 1; ky = y * 7 % 1; oluk = np.sin(kx * np.pi) ** .7; sira = 1 - ky * .55
hu = np.random.default_rng(8).random((7, 10))[(y * 7).astype(int), (x * 10).astype(int)]
h = oluk * .6 + sira * .35 - (ky > .93) * .3; c = renkle(hu * .8 + gur(8, 4, 3) * .3, (128, 62, 40), (186, 98, 66)) * (.35 + .65 * np.clip(h + .2, 0, 1))[..., None]; ekle("kiremit", c, h)
s = oku(ENV + "/aerial_grass_rock_2k_jpg/aerial_grass_rock_diff_2k.jpg"); g = gur(8, 5, 21); gg = .5 * bul(rs.random((N, N)), .8) + .5 * bul(rs.random((N, N)), 2); gg = (gg - gg.min()) / (gg.max() - gg.min())
ekle("cim", renkle(gg * .7 + g * .5 - .1, (44, 58, 22), (112, 126, 58)), gg)
p = ENV + "/forrest_ground_03_2k_jpg/forrest_ground_03_"; s = oku(p + "diff_2k.jpg"); ekle("orman", s, yuk(s, 1.6))
ekle("toprak", renkle(gg * .5 + g * .6, (104, 82, 58), (158, 132, 98)), gg * .5 + g * .4)
import glob
s = oku(glob.glob(ENV + "/rock_05*/**/*diff*", recursive=True)[0]); ekle("kaya", s, yuk(s, 1.8))
tr = np.clip(np.abs((x * 8 % 1) - .5) * 4 - .6, 0, 1); ekle("sac", renkle(tr * .5 + g * .4, (150, 154, 158), (200, 203, 206)), tr)
for ad, f in [("tas", "wall.stone"), ("ahsap", "floor.oak"), ("hali", "floor.carpet-wool"), ("ceviz", "wall.walnut")]:
    if ad == "hali":  # 13 karo: 60x60 açık seramik
        fy, fx = y * 4 % 1, x * 4 % 1; der = (np.minimum(np.minimum(fx, 1 - fx), np.minimum(fy, 1 - fy)) < .008).astype(float); ton = np.random.default_rng(5).random((4, 4))[(y * 4).astype(int), (x * 4).astype(int)]
        ekle("karo", renkle(ton * .35 + gur(6, 5, 9) * .55, (204, 199, 188), (228, 224, 214)) * (1 - .32 * bul(der, .5))[..., None], .75 - .6 * bul(der, .5) + bt * .03)
    if ad == "ceviz":  # 15 terrazzo ve 16 mermer
        c = renkle(gur(5, 4, 12), (196, 193, 186), (212, 209, 202)); sc = np.random.default_rng(17)
        im = Image.fromarray(c.astype(np.uint8)); dr = ImageDraw.Draw(im)
        for _ in range(2600):
            px, py, r = sc.random() * N, sc.random() * N, .8 + sc.random() ** 3 * 5; k = [(150, 146, 138), (118, 112, 104), (232, 229, 222), (176, 150, 124), (92, 90, 88)][int(sc.random() * 5)]; pt = [(px + np.cos(t + sc.random() * .6) * r, py + np.sin(t + sc.random() * .6) * r) for t in np.arange(0, 6.2, 1.25)]
            for ox in (-N, 0, N):
                for oy in (-N, 0, N):
                    if -9 < px + ox < N + 9 and -9 < py + oy < N + 9: dr.polygon([(a + ox, b + oy) for a, b in pt], fill=k)
        fd = ((x % 1 < .004) | (y % 1 < .004)).astype(float); t = np.asarray(im.filter(ImageFilter.GaussianBlur(.5))).astype(float); ekle("terrazzo", t * (1 - .4 * bul(fd, .5))[..., None], .7 - .4 * bul(fd, .5))
        a = gur(3, 6, 31) * 2.4 + gur(6, 5, 77) * .8; da = np.clip(1 - np.abs(np.sin((a + x * 0) * 9.4)) * 7, 0, 1) ** 1.4 * (.35 + .65 * gur(4, 3, 55)); fy, fx = y * 3 % 1, x * 3 % 1; der = (np.minimum(np.minimum(fx, 1 - fx), np.minimum(fy, 1 - fy)) < .004).astype(float)
        ekle("mermer", renkle(1 - np.clip(da * .8 + (gur(4, 4, 91) - .5) * .5 + .12, 0, 1), (150, 148, 146), (236, 234, 229)) * (1 - .3 * bul(der, .5))[..., None], .72 - .5 * bul(der, .5))
    s = oku(f"{FIT}/{f}_0.png"); ekle(ad, s, yuk(s, 2))
# 18 delikli tuğla (sıvasız yan cephe): 19x19 cm yatay oluklu, 2 m döşeme
kx = (x * 5 + ((y * 10).astype(int) % 2) * .5) % 1; ky = y * 10 % 1; der = (kx < .03) | (ky < .09); ol = np.sin(ky * np.pi * 8) * .5 + .5
hu = np.random.default_rng(3).random((10, 11))[(y * 10).astype(int), ((x * 5 + ((y * 10).astype(int) % 2) * .5)).astype(int)]
c = renkle(hu * .7 + gur(8, 4, 6) * .4, (158, 80, 50), (202, 122, 82)) * (.82 + .18 * ol)[..., None]; c[der] = (150, 146, 138); ekle("delikli", bul(c[..., 0] / 255, .5)[..., None] * 255 * (c / np.maximum(c[..., :1], 1)), np.where(der, .1, .6 + ol * .25))
R = np.concatenate([k[1] for k in K]).astype(np.uint8); H = (np.concatenate([k[2] for k in K]) * 255).astype(np.uint8)
Image.fromarray(R).save(CIK + "/renk.webp", quality=84, method=5); Image.fromarray(H).save(CIK + "/yuk.webp", quality=70, method=5)
print([k[0] for k in K])
