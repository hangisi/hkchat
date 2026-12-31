// Araç modelleri: gövde, gerçek otomobil hatlarını izleyen kesit eğrilerinden (loft) üretilir.
// İleri yön +z, sol +x. mr.z kodları: -1 boya, -2 ikinci renk, 3 far, 4 stop, 5 sol sinyal, 6 sağ sinyal, 7 mavi tepe, 8 kırmızı tepe, 9 tavan yazısı, 10 etiket, 11 plaka
import * as T from '../vendor/three/three.module.js';
import { Kurucu } from './geo.js';

const egri = k => {
  // tek yönlü kübik (pchip)
  const n = k.length,
    d = [],
    m = [];
  for (let i = 0; i < n - 1; i++) d.push((k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return z => {
    if (z <= k[0][0]) return k[0][1];
    if (z >= k[n - 1][0]) return k[n - 1][1];
    let i = 0;
    while (z > k[i + 1][0]) i++;
    const h = k[i + 1][0] - k[i][0],
      t = (z - k[i][0]) / h,
      a = t * t * (3 - 2 * t),
      b = t * t * t - 2 * t * t + t,
      c = t * t * t - t * t;
    return k[i][1] * (1 - a) + k[i + 1][1] * a + h * (b * m[i] + c * m[i + 1]);
  };
};
let DUS = false;
const KOY = ['#0c0d0f', 0.75, 0],
  PLASTIK = ['#17191c', 0.55, 0],
  KROM = ['#c9ccd0', 0.18, 1],
  CAMK = ['#11161a', 0.06, 0.1];

// Etiket atlası (1024x1024): üst yarı 128 plaka, alt yarı yazılar
export const YAZI = {};
const YZ = [
  ['POLİS', '#ffffff', '#12357a', 4],
  ['JANDARMA', '#ffffff', '#16325c', 4],
  ['TAKSİ', '#111111', '#f6c400', 4],
  ['AMBULANS', '#d01522', '#ffffff', 4],
  ['112', '#d01522', '#ffffff', 4],
  ['İTFAİYE', '#ffffff', '#b3151b', 4],
  ['ÖZEL HAREKÂT', '#ffffff', '#141a26', 4],
  ['İETT', '#ffffff', '#c8102e', 4],
  ['İSTANBUL BÜYÜKŞEHİR BELEDİYESİ', '#1d3557', '#ffffff', 4],
  ['132 SULTANBEYLİ - KADIKÖY', '#ffb01f', '#0b0b0b', 4],
  ['SULTANBEYLİ - PENDİK', '#ffffff', '#1b5fae', 4],
  ['155', '#ffffff', '#12357a', 4],
  ['ISTANBUL LIFE', '#c8102e', '#ffffff', 4],
  ['SERVİS', '#111111', '#f4f4f4', 4],
  ['KARGO', '#ffffff', '#e06a10', 4],
  ['ASKERİ', '#ffffff', '#39452c', 4]
];
export function etiketDoku() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d');
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const H = 'ABCDEFGHJKLMNPRSTUVYZ',
    r = n => Math.floor(Math.random() * n);
  for (let i = 0; i < 128; i++) {
    const X = (i % 8) * 128,
      Y = Math.floor(i / 8) * 32;
    x.fillStyle = '#f2f3f1';
    x.fillRect(X, Y, 128, 32);
    x.strokeStyle = '#111';
    x.lineWidth = 2;
    x.strokeRect(X + 2, Y + 2, 124, 28);
    x.fillStyle = '#0a3fa0';
    x.fillRect(X + 3, Y + 3, 13, 26);
    x.fillStyle = '#fff';
    x.font = 'bold 8px sans-serif';
    x.fillText('TR', X + 9.5, Y + 23);
    const h = 1 + r(3);
    let s = '';
    for (let q = 0; q < h; q++) s += H[r(H.length)];
    const no = h === 1 ? 1000 + r(9000) : h === 2 ? 100 + r(9900) : 10 + r(990);
    x.fillStyle = '#0b0b0b';
    x.font = 'bold 20px "Arial Narrow",Arial,sans-serif';
    x.fillText(`34 ${s} ${no}`, X + 71, Y + 17, 104);
  }
  YZ.forEach((q, i) => {
    const X = (i % 2) * 512,
      Y = 512 + (i >> 1) * 64;
    x.fillStyle = q[2];
    x.fillRect(X, Y, 512, 64);
    x.fillStyle = q[1];
    let f = 54;
    x.font = `900 ${f}px Arial,sans-serif`;
    while (x.measureText(q[0]).width > 490) x.font = `900 ${--f}px Arial,sans-serif`;
    x.fillText(q[0], X + 256, Y + 35);
  });
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  t.generateMipmaps = true;
  return t;
}
YZ.forEach((q, i) => {
  const X = (i % 2) * 0.5,
    Y = 0.5 - ((i >> 1) + 1) * 0.0625;
  YAZI[q[0]] = [X + 0.002, Y + 0.002, X + 0.498, Y + 0.0605];
});

function etiket(K, ad, w, h, yer) {
  const u = YAZI[ad];
  K.mal('#ffffff', 0.5, 0, 10).yer(...yer);
  K.dort([-w / 2, -h / 2, 0], [w / 2, -h / 2, 0], [w / 2, h / 2, 0], [-w / 2, h / 2, 0], [u[0], u[1], u[2], u[1], u[2], u[3], u[0], u[3]]);
  K.donusum();
}
function plaka(K, x, y, z, ry) {
  K.mal('#fff', 0.5, 0, 11).yer(x, y, z, ry);
  K.dort([-0.26, -0.055, 0], [0.26, -0.055, 0], [0.26, 0.055, 0], [-0.26, 0.055, 0], [0, 0, 1, 0, 1, 1, 0, 1]);
  K.donusum();
}

export function teker(n = 20, sade = false) {
  // birim yarıçap 1, genişlik .6 (x ekseni)
  const K = new Kurucu();
  K.donusum(new T.Matrix4().makeRotationZ(Math.PI / 2));
  K.mal('#101113', 0.92, 0);
  K.torna(
    [
      [0.68, -0.3],
      [0.86, -0.33],
      [0.96, -0.29],
      [1, -0.2],
      [1, 0.2],
      [0.96, 0.29],
      [0.86, 0.33],
      [0.68, 0.3]
    ],
    n
  );
  K.mal('#8f9499', 0.32, 0.9);
  K.torna(
    [
      [0.7, -0.3],
      [0.66, -0.27],
      [0.64, 0],
      [0.66, 0.27],
      [0.7, 0.3]
    ].reverse(),
    n
  );
  K.mal('#33363a', 0.5, 0.8);
  K.torna(
    [
      [0, -0.03],
      [0.6, -0.03],
      [0.6, 0.03],
      [0, 0.03]
    ],
    n
  );
  for (const s of sade ? [] : [1, -1]) {
    K.mal('#a9aeb3', 0.28, 0.95);
    for (let q = 0; q < 5; q++) {
      const a = (q / 5) * Math.PI * 2;
      for (const o of [-0.17, 0.17])
        K.boru([Math.cos(a) * 0.12, s * 0.22, Math.sin(a) * 0.12], [Math.cos(a + o) * 0.67, s * 0.25, Math.sin(a + o) * 0.67], 0.07, 0.055, 5, false);
    }
    K.torna(
      s > 0
        ? [
            [0.16, 0.18],
            [0.16, 0.25],
            [0, 0.27]
          ]
        : [
            [0, -0.27],
            [0.16, -0.25],
            [0.16, -0.18]
          ],
      10
    );
  }
  return K.geo();
}

function koltuk(K, x, z, y, r = '#2b2d31', w = 0.5) {
  if (DUS) return;
  K.mal(r, 0.85, 0);
  K.kutu(x, y, z, w, 0.16, 0.5, 0.06);
  K.yer(x, y + 0.06, z - 0.24, 0, -0.22).kutu(0, 0.3, 0, w, 0.62, 0.14, 0.06);
  K.kutu(0, 0.7, 0, w * 0.5, 0.18, 0.09, 0.04);
  K.donusum();
}

function otomobil(t) {
  const K = new Kurucu(),
    C = new Kurucu(),
    L = t.L / 2,
    r = t.r,
    R = r + 0.065,
    tav = egri(t.tav),
    bel = egri(t.bel),
    wB = egri(t.w),
    wT = egri(t.wt),
    sac = t.alt || 0.2;
  const zs = new Set();
  const ek = z => {
    if (z >= -L && z <= L) zs.add(Math.round(z * 1000) / 1000);
  };
  {
    const m = DUS ? 5 : 22;
    for (let i = 0; i <= m; i++) ek(-L + (t.L * i) / m);
  }
  for (const zw of [t.on, t.ark]) for (const q of DUS ? [-1, -0.7, 0, 0.7, 1] : [-1, -0.97, -0.85, -0.6, -0.3, 0, 0.3, 0.6, 0.85, 0.97, 1]) ek(zw + q * R);
  for (const q of [-L, -L + 0.05, -L + 0.14, -L + 0.3, L - 0.3, L - 0.14, L - 0.05, L, ...t.cam.flat(), t.ocam[0], t.ocam[1], t.acam[0], t.acam[1]]) ek(q);
  const Z = [...zs].sort((a, b) => a - b).filter((z, i, a) => !i || z - a[i - 1] > 0.012);
  const kes = z => {
    let ya = sac + (Math.abs(z) > L - 0.35 ? (Math.abs(z) - L + 0.35) * 0.18 : 0);
    for (const zw of [t.on, t.ark]) {
      const d = Math.abs(z - zw);
      if (d < R) ya = Math.max(ya, r + Math.sqrt(R * R - d * d));
    }
    const yb = bel(z),
      yt = tav(z),
      w = wB(z),
      h = yb - ya,
      wt = wT(z),
      kab = yt - yb;
    const P = [
      [w - 0.1, ya],
      [w - 0.035, ya + 0.02 * Math.min(1, h * 3)],
      [w - 0.004, ya + h * 0.34],
      [w, ya + h * 0.62],
      [w - 0.012, ya + h * 0.84],
      [w - 0.045, yb]
    ];
    const e = [wt, yb + kab * 0.9];
    P.push(
      [(w - 0.045) * 0.45 + e[0] * 0.55 + 0.012, yb + kab * 0.5],
      [e[0] + 0.018, e[1] - 0.02 * Math.min(1, kab * 4)],
      [e[0] - 0.035, e[1] + 0.03 * Math.min(1, kab * 4)],
      [e[0] * 0.55, yt - 0.008],
      [0, yt]
    );
    return P;
  };
  const Pz = Z.map(z => kes(z).map(q => [q[0], q[1], z]));
  const icinde = (z, a) => z > a[0] - 0.001 && z < a[1] + 0.001;
  for (const s of [1, -1]) {
    const G = Pz.map(q => q.map(e => [e[0] * s, e[1], e[2]])),
      cam = [],
      mk = (j, i) => {
        const z = (Z[j] + Z[j + 1]) / 2;
        if (i >= 5 && i < 7 && t.cam.some(a => icinde(z, a))) return 'c';
        if (i >= 8 && (icinde(z, t.ocam) || icinde(z, t.acam))) return 'c';
        if (i === 7 && (icinde(z, t.ocam) || icinde(z, t.acam))) return 'b';
        if (i >= 5 && i < 7 && z > t.cam[0][0] - 0.02 && z < t.cam[t.cam.length - 1][1] + 0.02) return 'k';
        if (i === 4 && z > L - 0.34) return 'f';
        if (i >= 3 && i < 5 && z < -L + 0.24) return 's';
        if (i === 0 || (i === 1 && t.koruma)) return 'k';
        return t.bant && i === 3 ? 'i' : 'b';
      };
    const M = { b: ['#ffffff', 0.28, 0.15, -1], i: ['#ffffff', 0.3, 0.1, -2], k: [...PLASTIK], f: ['#7f8890', 0.07, 0.55, 3], s: ['#7d0c10', 0.12, 0.1, 4] };
    K.izgara(
      G,
      (j, i, k) => {
        const q = mk(j, i);
        if (q === 'c') return false;
        k.mal(...M[q]);
      },
      s < 0,
      0.72
    );
    C.mal(...CAMK);
    C.izgara(G, (j, i) => mk(j, i) === 'c', s < 0, 0.5);
    // çamurluk içi ve marşpiyel altı
    K.mal(...KOY);
    K.izgara(
      Pz.map(q => [
        [(q[0][0] - 0.28) * s, q[0][1] + 0.02, q[0][2]],
        [q[0][0] * s, q[0][1], q[0][2]]
      ]),
      null,
      s < 0
    );
    // kapı çizgileri ve kolları
    K.mal('#050506', 0.9, 0);
    if (!DUS)
      for (const z of t.kapi) {
        const q = kes(z),
          a = [];
        for (let i = 1; i < 6; i++)
          a.push([
            [(q[i][0] + 0.003) * s, q[i][1], z - 0.006],
            [(q[i][0] + 0.003) * s, q[i][1], z + 0.006]
          ]);
        K.izgara(a, null, s > 0);
      }
    {
      const a = [];
      for (const z of Z)
        if (z > t.kapi[0] && z < t.kapi[t.kapi.length - 1]) {
          const q = kes(z);
          a.push([
            [(q[1][0] + 0.006) * s, q[1][1] + 0.02, z],
            [(q[1][0] + 0.006) * s, q[1][1] + 0.035, z]
          ]);
        }
      K.izgara(a, null, s < 0);
    }
    K.mal('#ffffff', 0.3, 0.2, -1);
    if (!DUS)
      for (const z of t.kol) {
        const q = kes(z);
        K.kutu((q[4][0] + 0.012) * s, q[4][1] - 0.01, z, 0.03, 0.028, 0.17, 0.01);
      }
    const am = kes(t.ocam[0] + 0.02 - (t.ayna || 0.28));
    K.mal('#ffffff', 0.3, 0.2, -1).kutu((am[5][0] + 0.13) * s, am[5][1] + 0.1, t.ocam[0] - 0.22, 0.2, 0.14, 0.1, 0.04);
    K.mal(...PLASTIK).kutu((am[5][0] + 0.03) * s, am[5][1] + 0.05, t.ocam[0] - 0.22, 0.12, 0.04, 0.06);
    K.mal('#aeb9c4', 0.05, 1).kutu((am[5][0] + 0.13) * s, am[5][1] + 0.1, t.ocam[0] - 0.275, 0.16, 0.1, 0.005);
  }
  // ön ve arka yüz
  for (const s of [1, -1]) {
    const z = s * L,
      q = kes(z),
      ys = q.map(e => e[1]),
      yF = i => ys[Math.min(i, ys.length - 1)],
      G = [],
      fx = [-1, -0.86, -0.72, -0.56, -0.3, 0, 0.3, 0.56, 0.72, 0.86, 1];
    for (let j = 0; j < q.length; j++) G.push(fx.map(f => [f * q[j][0], ys[j], z + s * 0.035 * (1 - f * f)]));
    K.izgara(
      G,
      (j, i, k) => {
        const f = Math.abs((fx[i] + fx[i + 1]) / 2),
          M = { b: ['#ffffff', 0.28, 0.15, -1], g: ['#0a0b0c', 0.5, 0.2], f: ['#7f8890', 0.07, 0.55, 3], s: ['#7d0c10', 0.12, 0.1, 4], k: [...PLASTIK] };
        let m = 'b';
        if (j === 0) m = 'k';
        else if (s > 0) {
          if (j >= 3 && j < 5) m = f > 0.5 ? (j === 4 ? 'f' : 'b') : 'g';
          else if (j === 1 && f < 0.6) m = 'g';
        } else if (j >= 3 && j < 5 && f > 0.55) m = 's';
        else if (j <= 1) m = 'k';
        k.mal(...M[m]);
      },
      s < 0,
      0.8
    );
    const w = q[3][0];
    K.mal(...KROM);
    if (s > 0) {
      K.kutu(0, (yF(3) + yF(5)) / 2, z + 0.045, w * 0.95, 0.02, 0.015);
      K.kutu(0, yF(5) - 0.012, z + 0.038, w * 1.1, 0.014, 0.02);
      K.kutu(0, (yF(3) + yF(5)) / 2 + 0.01, z + 0.052, 0.1, 0.075, 0.012, 0.005);
    }
    plaka(K, 0, s > 0 ? yF(2) - 0.01 : yF(3) + 0.07, z + s * 0.05, s > 0 ? 0 : Math.PI);
    K.mal('#f39a1c', 0.2, 0.1, s > 0 ? 5 : 5);
    K.kutu(w * 0.8, yF(2) + 0.02, z - s * 0.02, 0.16, 0.035, 0.06);
    K.mal('#f39a1c', 0.2, 0.1, 6);
    K.kutu(-w * 0.8, yF(2) + 0.02, z - s * 0.02, 0.16, 0.035, 0.06);
    if (s < 0) {
      K.mal('#777', 0.3, 0.9).boru([0.5, sac + 0.03, z + 0.1], [0.5, sac + 0.03, z - 0.03], 0.035, 0.035, 8);
    }
  }
  // taban, iç mekân
  K.mal(...KOY).kutu(0, sac + 0.06, 0, wB(0) * 2 - 0.5, 0.06, t.L - 0.5);
  const yo = t.otur || 0.42,
    zd = t.sur;
  for (const x of [0.37, -0.37]) koltuk(K, x, zd, yo, t.doseme);
  if (!t.iki) {
    K.mal(t.doseme || '#2b2d31', 0.85, 0).kutu(0, yo, zd - 0.95, 1.2, 0.16, 0.5, 0.06);
    K.yer(0, yo + 0.06, zd - 1.2, 0, -0.25).kutu(0, 0.28, 0, 1.2, 0.56, 0.14, 0.06);
    K.donusum();
  }
  const yd = bel(t.ocam[1] - 0.1) - 0.04;
  K.mal('#1b1c1f', 0.8, 0).kutu(0, yd - 0.13, zd + 0.86, wB(zd) * 2 - 0.22, 0.24, 0.42, 0.08);
  K.mal('#0b1d2b', 0.3, 0, 0.5).kutu(0.37, yd + 0.0, zd + 0.68, 0.3, 0.09, 0.02);
  K.mal('#12232e', 0.3, 0, 0.35).kutu(0, yd - 0.06, zd + 0.645, 0.22, 0.13, 0.02);
  K.mal('#141517', 0.7, 0).kutu(0, yo - 0.02, zd + 0.2, 0.2, 0.22, 0.9, 0.04);
  return {
    K,
    C,
    tk: [
      [t.iz, t.on, 1],
      [-t.iz, t.on, 1],
      [t.iz, t.ark, 0],
      [-t.iz, t.ark, 0]
    ].map(q => ({ x: q[0], y: r, z: q[1], r, w: t.tw || 0.21, on: q[2] })),
    dir: [0.37, yd - 0.06, zd + 0.52],
    goz: [0.37, yo + 0.72, zd + 0.06],
    otur: [0.37, yo + 0.06, zd - 0.02],
    kes
  };
}

const SED = {
  L: 4.62,
  r: 0.325,
  on: 1.36,
  ark: -1.33,
  iz: 0.77,
  sur: -0.02,
  kapi: [-1.02, -0.12, 0.92],
  kol: [-0.72, 0.2],
  tav: [
    [-2.31, 0.9],
    [-2.2, 0.99],
    [-1.75, 1.055],
    [-1.62, 1.06],
    [-0.88, 1.385],
    [-0.2, 1.455],
    [0.28, 1.42],
    [1.12, 0.995],
    [1.7, 0.9],
    [2.15, 0.77],
    [2.31, 0.68]
  ],
  bel: [
    [-2.31, 0.84],
    [-2.1, 0.93],
    [-1.4, 0.975],
    [0, 0.925],
    [1.0, 0.905],
    [1.7, 0.82],
    [2.15, 0.7],
    [2.31, 0.62]
  ],
  w: [
    [-2.31, 0.7],
    [-2.2, 0.82],
    [-1.9, 0.885],
    [-1, 0.9],
    [1, 0.9],
    [1.8, 0.875],
    [2.12, 0.82],
    [2.25, 0.73],
    [2.31, 0.62]
  ],
  wt: [
    [-2.31, 0.6],
    [-1.7, 0.72],
    [-1.6, 0.72],
    [-0.9, 0.6],
    [0.3, 0.6],
    [1.1, 0.74],
    [1.7, 0.7],
    [2.31, 0.5]
  ],
  cam: [
    [-1.32, -1.02],
    [-0.98, -0.15],
    [-0.08, 0.92]
  ],
  ocam: [0.3, 1.12],
  acam: [-1.62, -0.88]
};
const TIP = {
  sedan: SED,
  luks: {
    ...SED,
    L: 5.02,
    r: 0.355,
    on: 1.52,
    ark: -1.5,
    iz: 0.81,
    kapi: [-1.15, -0.1, 1.0],
    tav: SED.tav.map(q => [q[0] * 1.087, q[1] * 1.01]),
    bel: SED.bel.map(q => [q[0] * 1.087, q[1] * 1.02]),
    w: SED.w.map(q => [q[0] * 1.087, q[1] * 1.045]),
    wt: SED.wt.map(q => [q[0] * 1.087, q[1] * 1.04]),
    cam: [
      [-1.45, -1.15],
      [-1.1, -0.13],
      [-0.06, 1.0]
    ],
    ocam: [0.33, 1.217],
    acam: [-1.76, -0.957],
    doseme: '#7a5236',
    tw: 0.25
  },
  hatchback: {
    L: 4.02,
    r: 0.31,
    on: 1.22,
    ark: -1.24,
    iz: 0.74,
    sur: -0.05,
    kapi: [-1.0, -0.12, 0.88],
    kol: [-0.74, 0.18],
    tav: [
      [-2.01, 0.86],
      [-1.96, 1.0],
      [-1.86, 1.08],
      [-1.52, 1.4],
      [-1.2, 1.47],
      [-0.2, 1.51],
      [0.25, 1.475],
      [1.02, 1.04],
      [1.5, 0.95],
      [1.88, 0.82],
      [2.01, 0.72]
    ],
    bel: [
      [-2.01, 0.84],
      [-1.9, 0.95],
      [-1.3, 1.0],
      [0, 0.945],
      [0.95, 0.93],
      [1.5, 0.86],
      [1.88, 0.74],
      [2.01, 0.64]
    ],
    w: [
      [-2.01, 0.7],
      [-1.9, 0.81],
      [-1.6, 0.865],
      [-0.8, 0.875],
      [0.9, 0.875],
      [1.55, 0.85],
      [1.84, 0.8],
      [1.95, 0.71],
      [2.01, 0.6]
    ],
    wt: [
      [-2.01, 0.62],
      [-1.86, 0.66],
      [-1.5, 0.6],
      [0.25, 0.61],
      [1.0, 0.74],
      [2.01, 0.5]
    ],
    cam: [
      [-1.42, -1.06],
      [-0.97, -0.15],
      [-0.09, 0.84]
    ],
    ocam: [0.27, 1.02],
    acam: [-1.86, -1.52]
  },
  suv: {
    L: 4.5,
    r: 0.37,
    on: 1.33,
    ark: -1.34,
    iz: 0.8,
    sur: -0.02,
    alt: 0.3,
    otur: 0.62,
    koruma: 1,
    kapi: [-1.05, -0.12, 0.92],
    kol: [-0.74, 0.2],
    tav: [
      [-2.25, 1.0],
      [-2.2, 1.14],
      [-2.08, 1.2],
      [-1.78, 1.55],
      [-1.4, 1.65],
      [-0.2, 1.69],
      [0.28, 1.65],
      [1.02, 1.17],
      [1.6, 1.09],
      [2.1, 0.97],
      [2.25, 0.84]
    ],
    bel: [
      [-2.25, 0.95],
      [-2.1, 1.07],
      [-1.4, 1.12],
      [0, 1.08],
      [0.95, 1.06],
      [1.6, 0.99],
      [2.1, 0.87],
      [2.25, 0.76]
    ],
    w: [
      [-2.25, 0.76],
      [-2.12, 0.88],
      [-1.8, 0.93],
      [-0.8, 0.935],
      [1, 0.935],
      [1.7, 0.915],
      [2.05, 0.86],
      [2.18, 0.77],
      [2.25, 0.66]
    ],
    wt: [
      [-2.25, 0.68],
      [-2.08, 0.72],
      [-1.75, 0.66],
      [0.28, 0.665],
      [1.0, 0.8],
      [2.25, 0.56]
    ],
    cam: [
      [-1.66, -1.12],
      [-1.0, -0.15],
      [-0.08, 0.88]
    ],
    ocam: [0.3, 1.02],
    acam: [-2.08, -1.78],
    tw: 0.24
  },
  spor: {
    L: 4.5,
    r: 0.345,
    on: 1.32,
    ark: -1.26,
    iz: 0.82,
    sur: -0.12,
    alt: 0.14,
    otur: 0.28,
    iki: 1,
    kapi: [-0.42, 0.86],
    kol: [-0.28],
    doseme: '#5a1717',
    tw: 0.27,
    tav: [
      [-2.25, 0.84],
      [-2.18, 0.93],
      [-1.75, 0.955],
      [-0.75, 1.19],
      [-0.25, 1.255],
      [0.1, 1.235],
      [1.02, 0.87],
      [1.6, 0.79],
      [2.08, 0.64],
      [2.25, 0.54]
    ],
    bel: [
      [-2.25, 0.78],
      [-2.05, 0.88],
      [-1.3, 0.92],
      [-0.3, 0.84],
      [0.85, 0.8],
      [1.5, 0.74],
      [2.05, 0.58],
      [2.25, 0.48]
    ],
    w: [
      [-2.25, 0.78],
      [-2.1, 0.9],
      [-1.5, 0.955],
      [-0.4, 0.915],
      [0.6, 0.905],
      [1.4, 0.94],
      [1.9, 0.89],
      [2.12, 0.79],
      [2.25, 0.62]
    ],
    wt: [
      [-2.25, 0.66],
      [-1.75, 0.7],
      [-0.75, 0.56],
      [0.1, 0.56],
      [1.0, 0.74],
      [2.25, 0.5]
    ],
    cam: [
      [-0.9, -0.42],
      [-0.36, 0.82]
    ],
    ocam: [0.12, 1.02],
    acam: [-1.75, -0.75]
  },
  klasik: {
    L: 4.22,
    r: 0.3,
    on: 1.22,
    ark: -1.18,
    iz: 0.68,
    sur: -0.06,
    kapi: [-0.95, -0.14, 0.82],
    kol: [-0.72, 0.15],
    tav: [
      [-2.11, 0.9],
      [-2.08, 0.955],
      [-1.5, 0.97],
      [-1.42, 0.98],
      [-0.98, 1.37],
      [-0.75, 1.41],
      [0.12, 1.42],
      [0.32, 1.39],
      [0.86, 0.98],
      [1.5, 0.945],
      [2.05, 0.91],
      [2.11, 0.84]
    ],
    bel: [
      [-2.11, 0.86],
      [-1.9, 0.915],
      [0, 0.915],
      [0.9, 0.91],
      [2.0, 0.87],
      [2.11, 0.8]
    ],
    w: [
      [-2.11, 0.74],
      [-2.05, 0.79],
      [-1.8, 0.81],
      [1.7, 0.81],
      [2.03, 0.79],
      [2.11, 0.73]
    ],
    wt: [
      [-2.11, 0.68],
      [-1.42, 0.7],
      [-0.95, 0.58],
      [0.3, 0.585],
      [0.86, 0.7],
      [2.11, 0.66]
    ],
    cam: [
      [-1.2, -0.97],
      [-0.92, -0.17],
      [-0.1, 0.74]
    ],
    ocam: [0.32, 0.86],
    acam: [-1.42, -0.98],
    tw: 0.17,
    doseme: '#4a3a2c'
  },
  panelvan: {
    L: 4.42,
    r: 0.32,
    on: 1.38,
    ark: -1.4,
    iz: 0.77,
    sur: 0.1,
    otur: 0.62,
    iki: 1,
    kapi: [-0.95, 0.02, 1.02],
    kol: [-0.8, 0.3],
    tav: [
      [-2.21, 1.0],
      [-2.2, 1.6],
      [-2.14, 1.78],
      [-1.9, 1.83],
      [0.1, 1.85],
      [0.45, 1.8],
      [1.3, 1.16],
      [1.7, 1.06],
      [2.1, 0.93],
      [2.21, 0.82]
    ],
    bel: [
      [-2.21, 0.98],
      [-2.1, 1.1],
      [0, 1.08],
      [1.2, 1.05],
      [1.7, 0.97],
      [2.1, 0.84],
      [2.21, 0.74]
    ],
    w: [
      [-2.21, 0.86],
      [-2.12, 0.895],
      [-1.5, 0.905],
      [1, 0.905],
      [1.75, 0.88],
      [2.05, 0.82],
      [2.21, 0.66]
    ],
    wt: [
      [-2.21, 0.78],
      [-1.9, 0.8],
      [0.3, 0.74],
      [1.3, 0.8],
      [2.21, 0.56]
    ],
    cam: [[0.06, 0.98]],
    ocam: [0.45, 1.3],
    acam: [9, 9.1]
  },
  minibus: {
    L: 6.3,
    r: 0.36,
    on: 2.0,
    ark: -1.75,
    iz: 0.88,
    sur: 1.0,
    alt: 0.28,
    otur: 0.85,
    kapi: [0.35, 1.45, 2.0],
    kol: [0.5, 1.35],
    ayna: 0.1,
    tav: [
      [-3.15, 1.0],
      [-3.14, 2.2],
      [-3.08, 2.45],
      [-2.8, 2.55],
      [1.0, 2.57],
      [1.35, 2.48],
      [2.45, 1.42],
      [2.75, 1.27],
      [3.05, 1.05],
      [3.15, 0.92]
    ],
    bel: [
      [-3.15, 1.2],
      [1.6, 1.2],
      [2.4, 1.22],
      [2.75, 1.1],
      [3.05, 0.95],
      [3.15, 0.84]
    ],
    w: [
      [-3.15, 0.95],
      [-3.08, 1.0],
      [2.0, 1.01],
      [2.75, 0.97],
      [3.02, 0.88],
      [3.15, 0.7]
    ],
    wt: [
      [-3.15, 0.86],
      [-2.8, 0.88],
      [1.3, 0.84],
      [2.45, 0.88],
      [3.15, 0.6]
    ],
    cam: [
      [-2.95, -2.05],
      [-1.98, -1.05],
      [-0.98, -0.05],
      [0.02, 0.95],
      [1.02, 1.95]
    ],
    ocam: [1.35, 2.45],
    acam: [9, 9.1],
    tw: 0.24
  }
};

function otobus() {
  const K = new Kurucu(),
    C = new Kurucu(),
    L = 6,
    W = 1.27,
    H = 3.05,
    r = 0.48,
    b = ['#ffffff', 0.32, 0.1, -1];
  const zw = [3.35, -2.65],
    R = r + 0.09;
  const zs = [];
  for (let i = 0; i <= 24; i++) zs.push(-L + i * 0.5);
  for (const z of zw) for (const q of [-1, -0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1]) zs.push(z + q * R);
  zs.sort((a, b) => a - b);
  const Z = zs.filter((z, i, a) => !i || z - a[i - 1] > 0.02),
    kes = z => {
      let ya = 0.34;
      for (const q of zw) {
        const d = Math.abs(z - q);
        if (d < R) ya = Math.max(ya, r + Math.sqrt(R * R - d * d));
      }
      const k = Math.max(0, Math.abs(z) - L + 0.25) * 0.4,
        w = W - k;
      return [
        [w - 0.06, ya],
        [w, ya + 0.03],
        [w, 1.12],
        [w, 1.2],
        [w, 2.45],
        [w - 0.02, 2.75],
        [w - 0.14, H - 0.06],
        [w - 0.5, H],
        [0, H + 0.02]
      ];
    };
  const kap = [
    [4.35, 5.55],
    [0.2, 1.5],
    [-4.9, -3.8]
  ];
  for (const s of [1, -1]) {
    const G = Z.map(z => kes(z).map(q => [q[0] * s, q[1], z])),
      cm = (j, i) => {
        const z = (Z[j] + Z[j + 1]) / 2;
        if (Math.abs(z) > L - 0.12) return 0;
        if (i === 3) return 1;
        return s < 0 && i < 4 && i > 0 && kap.some(q => z > q[0] && z < q[1]);
      };
    K.izgara(
      G,
      (j, i, k) => {
        if (cm(j, i)) return false;
        i === 0 ? k.mal(...PLASTIK) : i === 1 ? k.mal('#ffffff', 0.32, 0.1, -2) : k.mal(...b);
      },
      s < 0,
      0.7
    );
    C.mal(...CAMK);
    C.izgara(G, cm, s < 0);
    K.mal(...KOY);
    K.izgara(
      Z.map(z => {
        const q = kes(z)[0];
        return [
          [(q[0] - 0.4) * s, q[1] + 0.02, z],
          [q[0] * s, q[1], z]
        ];
      }),
      null,
      s < 0
    );
    K.mal('#0c0d0e', 0.5);
    for (let z = -5.4; z < 5.6; z += 1.45) K.kutu((W + 0.004) * s, 1.83, z, 0.012, 1.26, 0.07);
    if (s < 0) for (const q of kap) for (const z of [q[0], (q[0] + q[1]) / 2, q[1]]) K.kutu((W + 0.006) * s, 1.42, z, 0.02, 2.1, 0.05);
    K.mal(...PLASTIK).kutu((W + 0.22) * s, 2.35, L - 0.1, 0.2, 0.42, 0.14, 0.04);
    K.boru([(W - 0.05) * s, 2.7, L - 0.15], [(W + 0.22) * s, 2.6, L - 0.1], 0.025);
    etiket(K, 'İETT', 0.9, 0.16, [(W + 0.01) * s, 0.95, 1.9, (s * Math.PI) / 2]);
    etiket(K, 'İSTANBUL BÜYÜKŞEHİR BELEDİYESİ', 1.8, 0.22, [(W + 0.01) * s, 2.62, -1, (s * Math.PI) / 2]);
  }
  for (const s of [1, -1]) {
    const q = kes(s * L),
      w = q[2][0],
      z = s * L;
    const ys = [0.34, 0.62, 0.85, 1.12, 2.4, 2.45, 2.8, H];
    const G = ys.map(y => [-1, -0.8, -0.5, 0, 0.5, 0.8, 1].map(f => [f * (y > 2.9 ? w - 0.12 : w), y, z + s * 0.06 * (1 - f * f)]));
    K.izgara(
      G,
      (j, i, k) => {
        const f = i === 0 || i === 5;
        if (j === 3) return false;
        if (j === 5 && s > 0) return k.mal('#090a0b', 0.4);
        j === 1 && f ? k.mal(s > 0 ? '#e4ebf0' : '#a01015', 0.1, 0.2, s > 0 ? 3 : 4) : j === 0 ? k.mal(...PLASTIK) : k.mal(...b);
      },
      s < 0
    );
    C.mal(...CAMK);
    C.izgara(G, j => j === 3, s < 0);
    plaka(K, 0, 0.55, z + s * 0.08, s > 0 ? 0 : Math.PI);
    if (s > 0) etiket(K, '132 SULTANBEYLİ - KADIKÖY', 1.9, 0.26, [0, 2.62, z + 0.075, 0]);
    else etiket(K, '132 SULTANBEYLİ - KADIKÖY', 1.0, 0.16, [0, 2.62, z - 0.075, Math.PI]);
  }
  K.mal('#e8eaec', 0.5).kutu(0, H + 0.12, -1.5, 1.7, 0.22, 2.6, 0.08);
  K.mal(...KOY).kutu(0, 0.38, 0, 2.3, 0.08, 11.6);
  for (let z = -4.9; z < 3.6; z += 0.82)
    for (const x of [0.95, 0.5, -0.95, -0.5]) if (!(x < 0 && kap.some(q => z > q[0] - 0.3 && z < q[1] + 0.3))) koltuk(K, x, z, 0.82, '#1f4f8f', 0.42);
  K.mal('#e2b92a', 0.4, 0.3);
  if (!DUS) for (let z = -4; z < 4; z += 1.6) for (const x of [0.3, -0.3]) K.boru([x, 0.42, z], [x, 2.6, z], 0.017);
  koltuk(K, 0.72, 4.65, 0.95);
  K.mal('#1b1c1f', 0.8).kutu(0.6, 1.0, 5.55, 1.2, 0.3, 0.5, 0.08);
  return {
    K,
    C,
    tk: [
      [1.05, 3.35, 1],
      [-1.05, 3.35, 1],
      [1.0, -2.65, 0],
      [-1.0, -2.65, 0]
    ].map((q, i) => ({ x: q[0], y: r, z: q[1], r, w: i > 1 ? 0.5 : 0.3, on: q[2] })),
    dir: [0.72, 1.28, 5.2],
    goz: [0.72, 1.75, 4.8],
    otur: [0.72, 1.02, 4.62]
  };
}

function kamyon(kucuk) {
  const K = new Kurucu(),
    C = new Kurucu(),
    s0 = kucuk ? 0.78 : 1,
    r = kucuk ? 0.35 : 0.5,
    L = kucuk ? 5.4 : 8.2,
    W = kucuk ? 0.98 : 1.25,
    zk = L / 2 - (kucuk ? 0.75 : 1.0),
    hk = kucuk ? 2.1 : 2.95,
    ya = kucuk ? 0.42 : 0.55,
    kd = kucuk ? 0.72 : 0.95;
  const b = ['#ffffff', 0.3, 0.1, -1],
    yc = ya + (hk - ya) * 0.5,
    yk = hk - 0.28 * s0;
  const P = [
    [-kd, ya],
    [kd, ya],
    [kd + 0.04, yc - 0.06],
    [kd + 0.02, yc],
    [kd - 0.16, yk],
    [kd - 0.34, hk - 0.03],
    [-kd, hk]
  ];
  for (const s of [1, -1]) {
    // kabin yanları
    const a = [
        [kd, ya],
        [kd + 0.04, yc]
      ],
      x = W * s;
    K.mal(...b);
    const X = (A, B, C2, D, k) => {
        const o = s > 0 ? [A, B, C2, D] : [A, D, C2, B];
        k.dort(...o.map(e => [x, e[1], zk + e[0]]));
      },
      q = (A, B, C2, D) => X(A, B, C2, D, K);
    q([-kd, ya], [-kd, yc], [kd + 0.02, yc], [kd, ya]);
    q([-kd, yc], [-kd, hk], [-kd + 0.42 * s0, hk], [-kd + 0.42 * s0, yc]);
    q([-kd + 0.42 * s0, yk], [-kd + 0.42 * s0, hk], [kd - 0.34, hk - 0.03], [kd - 0.16, yk]);
    C.mal(...CAMK);
    X([-kd + 0.42 * s0, yc], [-kd + 0.42 * s0, yk], [kd - 0.16, yk], [kd + 0.02, yc], C);
    K.mal(...PLASTIK).kutu((W + 0.16) * s, yc + 0.3 * s0, zk + kd - 0.05, 0.16, 0.42 * s0, 0.12, 0.03);
    K.boru([W * s, yc + 0.55 * s0, zk + kd - 0.1], [(W + 0.16) * s, yc + 0.5 * s0, zk + kd - 0.05], 0.02);
    K.mal('#050506', 0.9).kutu(W * s, ya + 0.5 * (yc - ya), zk - kd + 0.36 * s0, 0.008, yc - ya, 0.012);
    K.mal('#dfe7ee', 0.08, 0.3, 3).kutu(W * 0.76 * s, ya + 0.24, zk + kd + 0.02, W * 0.36, 0.17 * s0, 0.05, 0.02);
    K.mal('#f39a1c', 0.2, 0, s > 0 ? 5 : 6).kutu(W * 0.97 * s, ya + 0.24, zk + kd, 0.06, 0.15 * s0, 0.07);
    K.mal('#a01015', 0.2, 0, 4).kutu(W * 0.8 * s, ya + 0.12, -L / 2 - 0.01, 0.3, 0.12, 0.04);
  }
  const yz = (A, B, m, k) => {
    k.mal(...m);
    k.dort([-W, A[1], zk + A[0]], [W, A[1], zk + A[0]], [W, B[1], zk + B[0]], [-W, B[1], zk + B[0]]);
  };
  yz(P[1], P[2], b, K);
  yz(P[2], P[3], b, K);
  yz(P[3], P[4], CAMK, C);
  yz(P[4], P[5], b, K);
  yz(P[5], P[6], b, K);
  K.mal(...b).dort([W, ya, zk - kd], [-W, ya, zk - kd], [-W, hk, zk - kd], [W, hk, zk - kd]);
  K.mal(...KOY).kutu(0, ya + (yc - ya) * 0.55, zk + kd + 0.03, W * 1.1, 0.3 * s0, 0.03);
  K.mal(...PLASTIK).kutu(0, ya - 0.06, zk + kd - 0.06, W * 2, 0.24, 0.3, 0.05);
  plaka(K, 0, ya - 0.04, zk + kd + 0.1, 0);
  plaka(K, 0, ya + 0.02, -L / 2 - 0.03, Math.PI);
  K.mal('#1a1b1d', 0.7, 0.4);
  for (const x of [0.42, -0.42]) K.kutu(x * s0, ya + 0.06, -0.4, 0.1, 0.2, L - 0.9);
  const ky = kucuk ? 0.78 : 1.12,
    kl = L - 2 * kd - 0.25,
    kz = -L / 2 + kl / 2;
  if (kucuk) {
    K.mal('#ffffff', 0.4, 0.1, -2);
    K.kutu(0, ky, kz, W * 2.04, 0.08, kl);
    for (const s of [1, -1]) K.kutu(W * 1.0 * s, ky + 0.24, kz, 0.05, 0.42, kl);
    K.kutu(0, ky + 0.24, kz - kl / 2, W * 2, 0.42, 0.05);
    K.kutu(0, ky + 0.35, kz + kl / 2, W * 2, 0.7, 0.05);
  } else {
    K.mal('#ffffff', 0.45, 0.05, -2).kutu(0, ky + 1.2, kz, 2.5, 2.4, kl, 0.04);
    K.mal('#6d7278', 0.5, 0.6);
    for (const s of [1, -1]) K.kutu(1.25 * s, ky + 0.03, kz, 0.04, 0.1, kl);
    etiket(K, 'KARGO', 3.2, 0.7, [1.262, ky + 1.4, kz, Math.PI / 2]);
    etiket(K, 'KARGO', 3.2, 0.7, [-1.262, ky + 1.4, kz, -Math.PI / 2]);
  }
  const yo = yc - 0.42 * s0;
  koltuk(K, 0.45 * s0, zk - 0.25, yo);
  koltuk(K, -0.45 * s0, zk - 0.25, yo);
  K.mal('#1b1c1f', 0.8).kutu(0, yc - 0.16, zk + kd - 0.22, W * 1.9, 0.26, 0.36, 0.06);
  const tk = [
    [W - 0.18, zk + (kucuk ? 0.05 : 0), 1],
    [-W + 0.18, zk + (kucuk ? 0.05 : 0), 1],
    [W - 0.26, -L / 2 + 1.25 * s0, 0],
    [-W + 0.26, -L / 2 + 1.25 * s0, 0]
  ];
  if (!kucuk) tk.push([W - 0.26, -L / 2 + 2.45, 0], [-W + 0.26, -L / 2 + 2.45, 0]);
  K.mal(...KOY);
  for (const q of tk.slice(0, 2)) K.boru([q[0] - 0.16, r, q[1]], [q[0] + 0.16, r, q[1]], r + 0.05, r + 0.05, 16);
  return {
    K,
    C,
    tk: tk.map(q => ({ x: q[0], y: r, z: q[1], r, w: q[2] ? 0.28 * s0 : 0.5 * s0, on: q[2] })),
    dir: [0.45 * s0, yc + 0.02, zk + 0.28],
    goz: [0.45 * s0, yo + 0.78, zk - 0.15],
    otur: [0.45 * s0, yo + 0.07, zk - 0.27],
    L,
    W,
    H: kucuk ? hk : ky + 2.4
  };
}

function motosiklet() {
  const K = new Kurucu(),
    C = new Kurucu(),
    r = 0.31,
    b = ['#ffffff', 0.25, 0.2, -1];
  K.mal(...b).kure(0, 0.84, 0.16, 0.15, 0.13, 0.28, 14, 9);
  K.mal('#141416', 0.85).kutu(0, 0.82, -0.32, 0.26, 0.09, 0.62, 0.04);
  K.mal(...b).kutu(0, 0.86, -0.66, 0.2, 0.1, 0.3, 0.04);
  K.kutu(0, 0.92, 0.52, 0.3, 0.28, 0.2, 0.07);
  K.mal('#3a3d41', 0.4, 0.8).kutu(0, 0.48, 0.08, 0.26, 0.32, 0.4, 0.05);
  K.boru([0.12, 0.5, 0.1], [-0.12, 0.5, 0.1], 0.1);
  K.mal('#202225', 0.5, 0.6);
  for (const s of [1, -1]) {
    K.boru([0.05 * s, 0.85, 0.3], [0.11 * s, 0.36, -0.05], 0.022);
    K.boru([0.11 * s, 0.36, -0.05], [0.07 * s, 0.3, -0.62], 0.024);
    K.boru([0.09 * s, 0.74, -0.5], [0.09 * s, 0.32, -0.62], 0.025);
    K.mal(...KROM).boru([0.09 * s, 0.98, 0.46], [0.09 * s, r, 0.72], 0.026);
    K.mal('#202225', 0.5, 0.6);
    K.boru([0.06 * s, 1.02, 0.42], [0.34 * s, 1.03, 0.3], 0.014);
    K.mal(...KOY).boru([0.27 * s, 1.03, 0.33], [0.38 * s, 1.035, 0.28], 0.02);
    K.mal('#9aa3ab', 0.1, 1).kure(0.3 * s, 1.16, 0.36, 0.07, 0.045, 0.02, 8, 5);
    K.mal('#202225', 0.5, 0.6);
    K.boru([0.13 * s, 0.33, -0.08], [0.24 * s, 0.33, -0.08], 0.015);
  }
  K.mal(...KROM).boru([-0.13, 0.32, 0.1], [-0.15, 0.4, -0.72], 0.035, 0.05, 10);
  K.mal('#e7eef4', 0.08, 0.2, 3).kure(0, 0.93, 0.62, 0.1, 0.09, 0.05);
  K.mal('#a01015', 0.2, 0, 4).kutu(0, 0.87, -0.82, 0.14, 0.05, 0.03);
  K.mal(...b)
    .yer(0, r, 0.72)
    .torna(
      [
        [r + 0.03, -0.06],
        [r + 0.05, 0],
        [r + 0.03, 0.06]
      ].map(q => [q[0], q[1]]),
      8,
      0,
      0,
      0,
      0,
      0.01
    );
  K.donusum();
  C.mal(...CAMK)
    .yer(0, 1.12, 0.56, 0, -0.6)
    .kutu(0, 0, 0, 0.3, 0.24, 0.01);
  C.donusum();
  plaka(K, 0, 0.68, -0.84, Math.PI);
  return {
    K,
    C,
    tk: [
      { x: 0, y: r, z: 0.72, r, w: 0.11, on: 1 },
      { x: 0, y: r, z: -0.62, r, w: 0.14, on: 0 }
    ],
    dir: [0, 1.03, 0.35],
    goz: [0, 1.6, -0.02],
    otur: [0, 0.86, -0.28],
    L: 2.1,
    W: 0.36,
    H: 1.25
  };
}

function tepe(K, y, z, w = 1.1, tip = 'ikili') {
  K.mal('#1b1d20', 0.5).kutu(0, y + 0.02, z, w, 0.04, 0.24);
  for (const s of [1, -1])
    K.mal(tip === 'mavi' || s > 0 ? '#1a45ff' : '#ff1a1a', 0.15, 0, tip === 'mavi' || s > 0 ? 7 : 8).kutu(w * 0.27 * s, y + 0.09, z, w * 0.42, 0.1, 0.2, 0.03);
}

// Görev/taksi giydirmeleri
const GIYDIR = {
  polis: {
    temel: 'sedan',
    boya: '#f3f5f7',
    ikinci: '#16409a',
    f(K, m) {
      tepe(K, 1.455, -0.1);
      for (const s of [1, -1]) {
        etiket(K, 'POLİS', 0.95, 0.17, [0.914 * s, 0.7, 0.4, (s * Math.PI) / 2]);
      }
      etiket(K, '155', 0.4, 0.1, [0, 0.99, -2.02, Math.PI, -1.2]);
    }
  },
  jandarma: {
    temel: 'suv',
    boya: '#eef1f3',
    ikinci: '#1c3f6e',
    f(K) {
      tepe(K, 1.69, -0.1);
      for (const s of [1, -1]) etiket(K, 'JANDARMA', 1.1, 0.19, [0.95 * s, 0.83, 0.1, (s * Math.PI) / 2]);
    }
  },
  taksi: {
    temel: 'sedan',
    boya: '#f5bd00',
    ikinci: '#f5bd00',
    f(K) {
      etiket(K, 'TAKSİ', 0.5, 0.15, [0, 1.56, -0.03, 0]);
      etiket(K, 'TAKSİ', 0.5, 0.15, [0, 1.56, -0.13, Math.PI]);
      K.mal('#f5bd00', 0.4, 0, 9).kutu(0, 1.55, -0.08, 0.54, 0.18, 0.09);
      for (const s of [1, -1]) etiket(K, 'TAKSİ', 0.55, 0.11, [0.914 * s, 0.7, -0.55, (s * Math.PI) / 2]);
    }
  },
  ambulans: {
    temel: 'minibus',
    boya: '#f7f8f8',
    ikinci: '#d01522',
    f(K) {
      tepe(K, 2.56, 0.9, 1.5, 'mavi');
      tepe(K, 2.54, -2.7, 1.5, 'mavi');
      for (const s of [1, -1]) {
        etiket(K, 'AMBULANS', 1.9, 0.28, [1.02 * s, 0.98, -0.6, (s * Math.PI) / 2]);
        etiket(K, '112', 0.8, 0.24, [1.02 * s, 0.98, 1.1, (s * Math.PI) / 2]);
      }
    }
  },
  ozelharekat: { temel: 'zirhli', boya: '#1d2430', ikinci: '#1d2430' },
  askerikamyon: {
    temel: 'kamyonet',
    boya: '#4a5438',
    ikinci: '#3f4830',
    f(K) {
      K.mal('#4d573b', 0.95);
      for (const s of [1, -1]) K.kutu(0.96 * s, 1.75, -0.95, 0.03, 1.1, 3.4);
      K.kutu(0, 2.3, -0.95, 1.96, 0.04, 3.4, 0.015);
    }
  },
  itfaiye: {
    temel: 'kamyon',
    boya: '#b5141a',
    ikinci: '#b5141a',
    f(K) {
      tepe(K, 2.95, 3.1, 1.6, 'mavi');
      for (const s of [1, -1]) {
        etiket(K, 'İTFAİYE', 2.6, 0.5, [1.266 * s, 1.75, -1, (s * Math.PI) / 2]);
      }
      K.mal('#c9ccd0', 0.3, 0.9);
      for (const x of [-0.3, 0.3]) K.boru([x, 3.66, -3.8], [x, 3.75, 2], 0.035);
      for (let z = -3.6; z < 2; z += 0.35) K.boru([-0.3, 3.67 + (z + 3.8) * 0.015, z], [0.3, 3.67 + (z + 3.8) * 0.015, z], 0.02);
    }
  },
  yunus: {
    temel: 'motosiklet',
    boya: '#f3f5f7',
    ikinci: '#16409a',
    f(K) {
      K.mal('#1a45ff', 0.2, 0, 7).kutu(0, 1.0, -0.78, 0.1, 0.12, 0.08, 0.02);
      etiket(K, 'POLİS', 0.3, 0.09, [0.155, 0.84, 0.16, Math.PI / 2]);
      etiket(K, 'POLİS', 0.3, 0.09, [-0.155, 0.84, 0.16, -Math.PI / 2]);
      K.mal('#f3f5f7', 0.4);
      for (const s of [1, -1]) K.kutu(0.24 * s, 0.68, -0.6, 0.18, 0.28, 0.38, 0.05);
    }
  },
  dolmus: {
    temel: 'minibus',
    boya: '#8fc3e8',
    ikinci: '#f4f6f7',
    f(K) {
      etiket(K, 'SULTANBEYLİ - PENDİK', 1.3, 0.2, [0, 2.36, 1.62, 0, -0.75]);
      for (const s of [1, -1]) etiket(K, 'SULTANBEYLİ - PENDİK', 1.7, 0.2, [1.02 * s, 1.0, -0.4, (s * Math.PI) / 2]);
    }
  },
  servis: {
    temel: 'minibus',
    boya: '#f3f4f4',
    ikinci: '#f3f4f4',
    f(K) {
      etiket(K, 'SERVİS', 0.8, 0.18, [0, 2.36, 1.62, 0, -0.75]);
    }
  }
};
function zirhli() {
  const m = otomobil({
    ...TIP.suv,
    L: 5.1,
    r: 0.47,
    on: 1.6,
    ark: -1.55,
    iz: 0.92,
    alt: 0.48,
    otur: 0.95,
    sur: 0.1,
    kapi: [-1.05, -0.1, 0.95],
    tw: 0.32,
    tav: [
      [-2.55, 1.2],
      [-2.54, 2.2],
      [-2.4, 2.38],
      [0.5, 2.4],
      [0.75, 2.36],
      [1.35, 1.62],
      [2.3, 1.48],
      [2.5, 1.34],
      [2.55, 1.2]
    ],
    bel: [
      [-2.55, 1.18],
      [-2.4, 1.52],
      [1.3, 1.52],
      [2.4, 1.36],
      [2.55, 1.1]
    ],
    w: [
      [-2.55, 1.0],
      [-2.4, 1.08],
      [2.2, 1.08],
      [2.5, 1.0],
      [2.55, 0.92]
    ],
    wt: [
      [-2.55, 0.86],
      [0.7, 0.88],
      [1.35, 0.98],
      [2.55, 0.84]
    ],
    cam: [
      [-1.6, -1.15],
      [-0.9, -0.2],
      [0, 0.85]
    ],
    ocam: [0.75, 1.35],
    acam: [9, 9.1]
  });
  tepe(m.K, 2.4, 0.2, 1.3, 'mavi');
  for (const s of [1, -1]) etiket(m.K, 'ÖZEL HAREKÂT', 1.7, 0.24, [1.1 * s, 1.18, 0, (s * Math.PI) / 2]);
  etiket(m.K, 'POLİS', 1.1, 0.24, [0, 1.95, -2.6, Math.PI]);
  m.K.mal('#15181d', 0.6, 0.4).kutu(0, 0.75, 2.66, 1.7, 0.5, 0.16, 0.05);
  m.K.torna(
    [
      [0.45, 0],
      [0.45, 0.18],
      [0, 0.2]
    ],
    14,
    0,
    2.38,
    -0.9
  );
  m.K.boru([0, 2.7, -0.9], [0, 2.72, 0.2], 0.03);
  return m;
}

const SOZ = {
  sedan: ['Sedan', 1350, 105, 1.46],
  hatchback: ['Hatchback', 1150, 82, 1.51],
  suv: ['SUV', 1650, 130, 1.69],
  spor: ['Spor Otomobil', 1420, 330, 1.255],
  luks: ['Lüks Sedan', 1850, 250, 1.47],
  klasik: ['Klasik Sedan', 1010, 60, 1.42],
  panelvan: ['Panelvan', 1450, 75, 1.85],
  minibus: ['Minibüs', 2600, 115, 2.57],
  otobus: ['Otobüs', 11500, 220, 3.05],
  kamyonet: ['Kamyonet', 2100, 96, 2.1],
  kamyon: ['Kamyon', 9500, 240, 3.5],
  motosiklet: ['Motosiklet', 220, 48, 1.25],
  polis: ['Polis Otosu', 1450, 140, 1.6],
  jandarma: ['Jandarma Aracı', 1750, 140, 1.8],
  taksi: ['Taksi', 1380, 95, 1.62],
  ambulans: ['Ambulans', 2900, 125, 2.7],
  ozelharekat: ['Özel Harekât Zırhlısı', 5200, 230, 2.6],
  askerikamyon: ['Askerî Kamyonet', 2400, 100, 2.3],
  itfaiye: ['İtfaiye Aracı', 10500, 250, 3.8],
  yunus: ['Yunus Motosikleti', 240, 85, 1.25],
  dolmus: ['Dolmuş', 2700, 110, 2.6],
  servis: ['Servis Minibüsü', 2700, 115, 2.6]
};
export const TASITLAR = Object.keys(SOZ);
const onb = {};
export function tasitModel(tip) {
  if (onb[tip]) return onb[tip];
  const g = GIYDIR[tip],
    t = g ? g.temel : tip,
    yap = () => {
      const m =
        t === 'otobus'
          ? otobus()
          : t === 'kamyon'
            ? kamyon(0)
            : t === 'kamyonet'
              ? kamyon(1)
              : t === 'motosiklet'
                ? motosiklet()
                : t === 'zirhli'
                  ? zirhli()
                  : otomobil(g && g.ikinci !== g.boya ? { ...TIP[t], bant: 1 } : TIP[t]);
      g?.f?.(m.K, m);
      return m;
    };
  DUS = true;
  const u = yap();
  DUS = false;
  const m = yap();
  const gv = m.K.geo(),
    S = SOZ[tip];
  gv.computeBoundingBox();
  const B = gv.boundingBox;
  return (onb[tip] = {
    tip,
    ad: S[0],
    kutle: S[1],
    guc: S[2] * 1000,
    govde: gv,
    cam: m.C.geo(),
    uzak: u.K.geo(),
    uzakCam: u.C.geo(),
    tk: m.tk,
    dir: m.dir,
    goz: m.goz,
    otur: m.otur,
    L: B.max.z - B.min.z,
    W: Math.min(m.W ? m.W * 2 : 9, B.max.x - B.min.x),
    H: S[3],
    boya: g?.boya,
    ikinci: g?.ikinci,
    moto: t === 'motosiklet'
  });
}
export const direksiyon = () => {
  const K = new Kurucu();
  K.mal('#121315', 0.6);
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.2832,
      b = ((i + 1) / n) * 6.2832;
    K.boru([Math.cos(a) * 0.18, Math.sin(a) * 0.18, 0], [Math.cos(b) * 0.18, Math.sin(b) * 0.18, 0], 0.014, 0.014, 6, false);
  }
  K.kutu(0, 0, 0.01, 0.12, 0.1, 0.04, 0.02);
  for (const a of [0, Math.PI, -Math.PI / 2])
    K.boru([Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0.01], [Math.cos(a) * 0.175, Math.sin(a) * 0.175, 0], 0.012, 0.012, 5, false);
  return K.geo();
};

// ---- hava araçları ----
export function helikopter(polis) {
  const K = new Kurucu(),
    C = new Kurucu(),
    G = [],
    n = 20,
    k = [
      [-6.2, 0.16, 2.35, 0.18],
      [-4, 0.26, 2.2, 0.28],
      [-2.2, 0.42, 2.05, 0.45],
      [-1.4, 0.9, 1.75, 0.85],
      [-0.6, 1.08, 1.6, 1.0],
      [0.6, 1.1, 1.55, 1.02],
      [1.5, 0.98, 1.45, 0.92],
      [2.2, 0.72, 1.3, 0.7],
      [2.65, 0.4, 1.15, 0.4],
      [2.8, 0.05, 1.08, 0.06]
    ];
  const w = egri(k.map(q => [q[0], q[1]])),
    y = egri(k.map(q => [q[0], q[2]])),
    h = egri(k.map(q => [q[0], q[3]]));
  for (let j = 0; j <= 36; j++) {
    const z = -6.2 + (9 * j) / 36,
      R = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const c = Math.sin(a),
        d = -Math.cos(a),
        p = 2.6;
      const q = 1 / Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(d), p), 1 / p);
      R.push([c * q * w(z), y(z) + d * q * h(z), z]);
    }
    G.push(R);
  }
  const cm = (j, i) => {
    const z = -6.2 + (9 * (j + 0.5)) / 36,
      a = ((i + 0.5) / n) * Math.PI * 2,
      d = -Math.cos(a);
    return (z > 1.2 && d > -0.45) || (z > -1 && z < 0.95 && Math.abs(z) > 0.08 && d > 0.05 && d < 0.82);
  };
  K.izgara(
    G,
    (j, i, q) => {
      if (cm(j, i)) return false;
      q.mal('#ffffff', 0.3, 0.1, ((i + 0.5) / n > 0.3 && (i + 0.5) / n < 0.4) || ((i + 0.5) / n > 0.6 && (i + 0.5) / n < 0.7) ? -2 : -1);
    },
    false,
    0.3
  );
  C.mal(...CAMK).izgara(G, cm, false, 0.2);
  K.mal('#ffffff', 0.4, 0.1, -1).kutu(0, 2.75, -0.4, 0.9, 0.5, 2, 0.2);
  K.kutu(0, 3.0, -6.0, 0.08, 1.3, 0.7, 0.03);
  K.kutu(0, 2.35, -5.2, 1.9, 0.05, 0.5, 0.02);
  K.mal('#26282b', 0.4, 0.7);
  K.boru([0, 2.9, -0.2], [0, 3.35, -0.2], 0.09);
  for (const s of [1, -1]) {
    K.boru([1.15 * s, 0.06, -1.8], [1.15 * s, 0.06, 2.0], 0.05);
    for (const z of [-1, 1.1]) K.boru([0.5 * s, 0.75, z], [1.15 * s, 0.06, z], 0.04);
  }
  for (const x of [0.42, -0.42]) {
    koltuk(K, x, 1.0, 0.95);
    koltuk(K, x, -0.4, 0.95);
  }
  K.mal('#1b1c1f', 0.8).kutu(0, 1.0, 1.75, 1.2, 0.4, 0.4, 0.08);
  if (polis) for (const s of [1, -1]) etiket(K, 'POLİS', 1.5, 0.3, [0.5 * s, 2.12, -2.8, s * 1.68]);
  const P = new Kurucu();
  P.mal('#1d1f21', 0.6, 0.2);
  for (let i = 0; i < 4; i++) {
    P.yer(0, 0, 0, (i * Math.PI) / 2, 0, 0).kutu(2.7, 0.02, 0, 5, 0.03, 0.28);
  }
  P.donusum().boru([0, -0.05, 0], [0, 0.12, 0], 0.2);
  const Q = new Kurucu();
  Q.mal('#1d1f21', 0.6, 0.2);
  for (let i = 0; i < 3; i++) Q.yer(0, 0, 0, 0, i * 2.094, 0).kutu(0, 0.45, 0, 0.02, 0.8, 0.12);
  Q.donusum();
  return {
    govde: K.geo(),
    cam: C.geo(),
    pal: P.geo(),
    kuy: Q.geo(),
    palY: 3.36,
    palZ: -0.2,
    kuyr: [0.14, 3.0, -6.1],
    L: 9,
    W: 2.4,
    H: 3.4,
    goz: [0.42, 1.85, 1.15],
    ad: polis ? 'Polis Helikopteri' : 'Helikopter'
  };
}
export function ucak(buyuk) {
  const K = new Kurucu(),
    C = new Kurucu(),
    s = buyuk ? 1 : 0.23,
    L = buyuk ? 37.5 : 8.2,
    R = buyuk ? 1.98 : 0.62,
    y0 = buyuk ? 3.6 : 1.25,
    n = 24,
    G = [],
    z0 = -L / 2;
  const w = egri(
      buyuk
        ? [
            [0, 0.12],
            [0.12, 0.55],
            [0.28, 0.97],
            [0.36, 1],
            [0.88, 1],
            [0.94, 0.8],
            [0.98, 0.42],
            [1, 0.03]
          ]
        : [
            [0, 0.12],
            [0.35, 0.55],
            [0.52, 1],
            [0.72, 1],
            [0.8, 0.85],
            [0.98, 0.55],
            [1, 0.35]
          ]
    ),
    dy = egri([
      [0, 0.62],
      [0.15, 0.35],
      [0.36, 0],
      [0.88, 0],
      [1, buyuk ? -0.28 : -0.2]
    ]);
  for (let j = 0; j <= 60; j++) {
    const f = j / 60,
      z = z0 + L * f,
      q = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      q.push([Math.sin(a) * w(f) * R, y0 + dy(f) * R - Math.cos(a) * w(f) * R * (buyuk ? 1 : f > 0.5 && f < 0.8 ? 1.25 : 1), z]);
    }
    G.push(q);
  }
  const cm = (j, i) => {
    const f = (j + 0.5) / 60,
      d = -Math.cos(((i + 0.5) / n) * Math.PI * 2);
    return buyuk ? f > 0.945 && f < 0.972 && d > 0.3 && d < 0.85 : f > 0.55 && f < 0.8 && d > 0.25 && d < 0.95;
  };
  K.izgara(
    G,
    (j, i, q) => {
      if (cm(j, i)) return false;
      q.mal('#ffffff', 0.25, 0.1, -Math.cos(((i + 0.5) / n) * Math.PI * 2) < -0.55 ? -2 : -1);
    },
    false,
    0.3
  );
  C.mal(...CAMK).izgara(G, cm, false, 0.2);
  const kan = (x0, x1, yy, y1, za, zb, c0, c1, kal) => {
    for (const t of [1, -1]) {
      const P = [];
      for (const [x, yq, z, c, k] of [
        [x0, yy, za, c0, kal],
        [x1, y1, zb, c1, kal * 0.35]
      ]) {
        const r = [];
        for (const [u, v] of [
          [0, 0],
          [0.08, 0.5],
          [0.3, 1],
          [0.6, 0.7],
          [1, 0],
          [0.6, -0.3],
          [0.3, -0.45],
          [0.08, -0.3],
          [0, 0]
        ])
          r.push([x * t, yq + v * k * c, z - u * c]);
        P.push(r);
      }
      K.izgara(P, null, t > 0, 0.4);
    }
  };
  K.mal('#e9ebed', 0.35, 0.3);
  if (buyuk) {
    kan(1.4, 17.2, y0 - 1.0, y0 + 0.5, 3.6, -5.2, 6.8, 1.6, 0.06);
    kan(0.4, 6.2, y0 + 0.9, y0 + 1.5, -14.6, -17.4, 3.6, 1.3, 0.05);
    K.kutu(17.2, y0 + 1.3, -6, 0.1, 1.7, 1.0);
    K.kutu(-17.2, y0 + 1.3, -6, 0.1, 1.7, 1.0);
    K.mal('#c8102e', 0.35, 0.1);
    const P = [
      [y0 + 1.5, -12.2, 6.2],
      [y0 + 8.1, -17.2, 2.2]
    ].map(q => [0, 0.3, 1, 0.3, 0].map((u, i) => [[0, 0.16, 0, -0.16, 0][i], q[0], q[1] - [0, 0.3, 1, 0.3, 0][i] * q[2]]));
    K.izgara(P, null, false, 0.3);
    for (const t of [1, -1]) {
      K.mal('#d5d8db', 0.3, 0.5)
        .yer(5.8 * t, y0 - 1.95, 2.4, 0, Math.PI / 2)
        .torna(
          [
            [0.75, -2.4],
            [1.02, -1],
            [1.08, 0.4],
            [1.0, 1.2],
            [0.85, 1.15],
            [0.82, 0.4]
          ],
          18
        );
      K.mal('#222', 0.5, 0.6).torna(
        [
          [0.83, 0.35],
          [0, 0.8]
        ],
        18
      );
      K.donusum();
      K.mal('#d5d8db', 0.4).kutu(5.8 * t, y0 - 1.05, 1, 0.2, 0.7, 3);
      etiket(K, 'ISTANBUL LIFE', 9, 1.1, [(R + 0.02) * t, y0 + 0.75, 6.5, (t * Math.PI) / 2, 0]);
    }
    K.mal('#0d1318', 0.1, 0.3);
    for (const t of [1, -1]) for (let z = -12; z < 14.6; z += 0.62) K.kutu(R * 0.985 * t, y0 + 0.32, z, 0.04, 0.34, 0.23);
  } else {
    kan(0.3, 5.4, y0 + 0.86, y0 + 0.95, 1.5, 1.3, 1.5, 1.15, 0.1);
    kan(0.1, 1.7, y0 + 0.35, y0 + 0.35, -3.3, -3.5, 1.0, 0.7, 0.08);
    K.mal('#c8102e', 0.4).kutu(0, y0 + 0.95, -3.7, 0.07, 1.3, 0.8, 0.02);
    K.mal('#ddd', 0.4);
    for (const t of [1, -1]) K.boru([0.5 * t, 0.9, 0.7], [2.6 * t, y0 + 0.9, 0.9], 0.035);
    for (const x of [0.28, -0.28]) koltuk(K, x, 0.75, 0.95, '#2b2d31', 0.42);
  }
  K.mal('#16181a', 0.8);
  const tk = buyuk
    ? [
        [2.6, 0, -1.3, 0.55],
        [2.6, 0, -2.5, 0.55],
        [-2.6, 0, -1.3, 0.55],
        [-2.6, 0, -2.5, 0.55],
        [0.25, 0, 13.4, 0.4],
        [-0.25, 0, 13.4, 0.4]
      ]
    : [
        [1.1, 0, 0.2, 0.22],
        [-1.1, 0, 0.2, 0.22],
        [0, 0, 2.9, 0.2]
      ];
  for (const q of tk) {
    K.boru([q[0] - 0.14 * (buyuk ? 1.4 : 0.5), q[3], q[2]], [q[0] + 0.14 * (buyuk ? 1.4 : 0.5), q[3], q[2]], q[3], q[3], 14);
    K.mal('#b9bdc1', 0.3, 0.8).boru([q[0], q[3], q[2]], [q[0] * (buyuk ? 1 : 0.4), y0 - R * 0.8, q[2]], buyuk ? 0.12 : 0.04);
    K.mal('#16181a', 0.8);
  }
  const P = new Kurucu();
  if (!buyuk) {
    P.mal('#1b1c1e', 0.5).kutu(0, 0.5, 0, 0.14, 0.95, 0.03);
    P.kutu(0, -0.5, 0, 0.14, 0.95, 0.03);
    P.kure(0, 0, 0.05, 0.1, 0.1, 0.16);
  }
  return {
    govde: K.geo(),
    cam: C.geo(),
    pal: P.geo(),
    palY: y0 - 0.15,
    palZ: L / 2 + 0.02,
    L,
    W: buyuk ? 34.4 : 10.8,
    H: buyuk ? 11.8 : 2.9,
    goz: buyuk ? [0.5, y0 + 0.75, L / 2 - 1.6] : [0.28, y0 + 0.62, 0.85],
    ad: buyuk ? 'Yolcu Uçağı' : 'Pervaneli Uçak'
  };
}

// boya + ışık kodlarını işleyen malzeme (InstancedMesh; öznitelikler: iBoya, iIkinci, iDurum[far,fren,sinyal,siren], iPlaka)
export function tasitMalzeme(ort) {
  const m = new T.MeshPhysicalMaterial({ roughness: 1, metalness: 1, vertexColors: true, clearcoat: 0.0, clearcoatRoughness: 0.06 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uEtiket: { value: ort.etiket }, uT: ort.t, uKir: ort.kir, uIslak: ort.islak });
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec3 mr; attribute vec3 iBoya,iIkinci; attribute vec4 iDurum; attribute float iPlaka; varying vec3 vMr,vB,vI,vL; varying vec4 vD; varying vec2 vE;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vMr=mr; vB=iBoya; vI=iIkinci; vD=iDurum; vL=position; vE=uv; if(mr.z>10.5) vE=vec2((mod(iPlaka,8.)+uv.x)/8.,1.-(floor(iPlaka/8.)+1.-uv.y)/32.);`
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vMr,vB,vI,vL; varying vec4 vD; varying vec2 vE; uniform sampler2D uEtiket; uniform float uT,uKir,uIslak; float _boya; vec3 _isi;
float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);} float gr3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`
      )
      .replace(
        '#include <color_fragment>',
        `diffuseColor.rgb=vColor.rgb; float k=vMr.z; _boya=0.; _isi=vec3(0.);
if(k<-1.5){diffuseColor.rgb=vI;_boya=1.;} else if(k<-.5){diffuseColor.rgb=vB;_boya=1.;}
else if(k>9.5){vec4 e=texture2D(uEtiket,vE); diffuseColor.rgb=e.rgb; if(k>9.9&&k<10.5&&vL.y>2.3) _isi=e.rgb*vD.x*.8;}
else if(k>8.5){_isi=vColor.rgb*vD.x*.9;} else if(k>7.5){_isi=vec3(1.,.05,.04)*step(.5,vD.w)*step(.5,fract(uT*2.6+.5))*14.;} else if(k>6.5){_isi=vec3(.08,.2,1.)*step(.5,vD.w)*step(.5,fract(uT*2.6+step(vL.x,0.)*.5))*16.;}
else if(k>5.5){_isi=vec3(1.,.45,.05)*step(1.5,vD.z)*step(.5,fract(uT*1.5))*5.;} else if(k>4.5){_isi=vec3(1.,.45,.05)*(step(.5,vD.z)*step(vD.z,1.5)+step(2.5,vD.z))*step(.5,fract(uT*1.5))*5.;}
else if(k>3.5){_isi=vec3(1.,.04,.03)*(vD.x*.55+vD.y*4.);} else if(k>2.5){_isi=vec3(1.,.93,.8)*vD.x*7.; diffuseColor.rgb*=.8+.35*sin(abs(vL.x)*62.)*sin(vL.y*48.);} else if(k>0.){_isi=vColor.rgb*k*(.2+vD.x);}
float kir=_boya*uKir*(smoothstep(.95,.25,vL.y)*.55+.12)*smoothstep(.25,.8,gr3(vL*vec3(5.,3.5,5.))+.25*gr3(vL*31.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.27,.23),kir*(1.-uIslak*.6));
float ciz=_boya*smoothstep(.955,.985,gr3(vec3(vL.z*2.2,vL.y*60.,vL.x*3.)))*smoothstep(.55,.75,gr3(vL*2.7))*.5; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72),ciz*.45);`
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMr.x+kir*.5+_boya*.12*gr3(vL*3.),.04,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMr.y*(1.-kir);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=_isi;')
      .replace('#include <clearcoat_pars_fragment>', '#include <clearcoat_pars_fragment>')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat=_boya*(1.-kir);\n#endif');
  };
  m.clearcoat = 1;
  return m;
}
