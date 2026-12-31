"""Ortak yardımcılar: projeksiyon, ızgara ölçüleri ve oyunun ikili dosya biçimi (ILB)."""
import gzip, json, math, os, struct
import numpy as np

# Bölgeler: merkez enlem/boylam ve merkezden batı, doğu, kuzey, güneye 512 m'lik karo sayısı
BOLGELER = {
    "anadolu":  ("Sultanbeyli · Pendik · Kartal · Maltepe", 40.96742, 29.26570, 27, 13, 11, 25),
    "tarihi":   ("Tarihi Yarımada · Beşiktaş", 41.02400, 28.98300, 6, 6, 7, 6),
    "kadikoy":  ("Kadıköy · Fenerbahçe", 40.98770, 29.03700, 4, 4, 4, 4),
    "rams":     ("RAMS Park · Seyrantepe", 41.10340, 28.99100, 4, 4, 4, 4),
    "istpark":  ("İstanbul Park · Tuzla", 40.95200, 29.40600, 4, 4, 4, 4),
    "istair":   ("İstanbul Havalimanı", 41.26500, 28.74200, 10, 9, 10, 10),
    "ataturk":  ("Atatürk Havalimanı", 40.97700, 28.81500, 5, 5, 5, 4),
}
BOLGE = os.environ.get("BOLGE", "anadolu")
BOLGE_AD, LAT0, LON0, _b, _d, _k, _g = BOLGELER[BOLGE]      # merkez = (0, 0); ana bölgede Sultanbeyli Meydanı
_f = math.radians(LAT0)
MLAT = 111132.954 - 559.822 * math.cos(2 * _f) + 1.175 * math.cos(4 * _f)
MLON = 111412.84 * math.cos(_f) - 93.5 * math.cos(3 * _f)

X0, Z0 = -_b * 512, -_k * 512              # bölgenin kuzeybatı köşesi (metre)
TILE, NX, NZ = 512, _b + _d, _k + _g      # 512 m'lik karolar
PACK = 2048                               # bina paketleri
W, H = TILE * NX, TILE * NZ
CELL = 16                                 # arazi ızgarası
GW, GH = W // CELL + 1, H // CELL + 1


def xz(lon, lat):
    return (np.asarray(lon) - LON0) * MLON, -(np.asarray(lat) - LAT0) * MLAT


def lonlat(x, z):
    return x / MLON + LON0, LAT0 - z / MLAT


BATI, KUZEY = lonlat(X0, Z0)
DOGU, GUNEY = lonlat(X0 + W, Z0 + H)


def ilb_yaz(yol, dizi, meta=None):
    """{ad: ndarray} sözlüğünü gzip'li tek dosyaya yazar. Başlık JSON, veriler 4 bayt hizalı."""
    kayit, govde, ofs = {}, [], 0
    for ad, a in dizi.items():
        a = np.ascontiguousarray(a)
        b = a.tobytes()
        kayit[ad] = [a.dtype.str[1:], ofs, int(a.size)]
        pad = (-len(b)) % 8
        govde.append(b + b"\0" * pad)
        ofs += len(b) + pad
    bas = json.dumps({"d": kayit, "m": meta or {}}, ensure_ascii=False, separators=(",", ":")).encode()
    bas += b" " * ((-(len(bas) + 8)) % 8)
    ham = b"ILB1" + struct.pack("<I", len(bas)) + bas + b"".join(govde)
    with open(yol, "wb") as f:
        f.write(gzip.compress(ham, 9, mtime=0))
    return len(ham)


def fark(a, tip=np.int16):
    """2B alanı sıkıştırılabilir artıklara çevirir (sol+üst-çapraz tahmini)."""
    a = a.astype(np.int32)
    p = np.zeros_like(a)
    p[1:, 1:] = a[1:, :-1] + a[:-1, 1:] - a[:-1, :-1]
    p[0, 1:] = a[0, :-1]
    p[1:, 0] = a[:-1, 0]
    return (a - p).astype(tip)
