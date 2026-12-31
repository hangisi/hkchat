// Sokak eşyası: aydınlatma direği, İETT durağı, trafik ışığı, bank, çöp konteyneri, çeşme, bankamatik, elektrik/baz direği
import * as T from '../vendor/three/three.module.js';
import { Kurucu, modelMalzeme } from './geo.js';
import { U } from './malzeme.js';
const kur = f => {
  const K = new Kurucu();
  f(K);
  return K.geo();
};
const MOD = {
  direk: kur(K => {
    K.mal('#565b60', 0.5, 0.6).boru([0, 0, 0], [0, 0.9, 0], 0.1, 0.09, 8);
    K.boru([0, 0.9, 0], [0, 6.2, 0], 0.07, 0.05, 7);
    K.boru([0, 6.2, 0], [0, 6.75, 0.55], 0.045, 0.035, 6);
    K.boru([0, 6.75, 0.55], [0, 6.85, 1.3], 0.035, 0.035, 6);
    K.mal('#3b3f43', 0.5, 0.4).kutu(0, 6.86, 1.55, 0.26, 0.1, 0.6, 0.04);
    K.mal('#ffd9a0', 0.4, 0, 5).kutu(0, 6.8, 1.55, 0.2, 0.02, 0.48, 0, 8);
  }),
  buyuk: kur(K => {
    K.mal('#7d8388', 0.45, 0.7).boru([0, 0, 0], [0, 1.2, 0], 0.14, 0.13, 8);
    K.boru([0, 1.2, 0], [0, 10, 0], 0.11, 0.07, 8);
    K.boru([0, 10, 0], [0, 10.6, 1.9], 0.055, 0.045, 6);
    K.mal('#3b3f43', 0.5, 0.4).kutu(0, 10.62, 2.25, 0.32, 0.12, 0.8, 0.05);
    K.mal('#fff0d2', 0.4, 0, 6).kutu(0, 10.55, 2.25, 0.26, 0.02, 0.62, 0, 8);
  }),
  durak: kur(K => {
    // İETT cam durak: arkası -z, yol +z
    K.mal('#2b2f33', 0.4, 0.7);
    for (const x of [-1.9, 1.9]) for (const z of [-0.7, 0.55]) K.boru([x, 0, z], [x, 2.45, z], 0.04, 0.04, 8);
    K.kutu(0, 2.52, -0.05, 4.2, 0.1, 1.6, 0.03);
    K.mal('#c8102e', 0.4).kutu(0, 2.62, 0.72, 4.2, 0.24, 0.06, 0.01);
    K.mal('#9fc0cc', 0.05, 0.3);
    K.kutu(0, 1.3, -0.7, 3.7, 1.9, 0.02);
    K.kutu(-1.9, 1.3, -0.1, 0.02, 1.9, 1.1);
    K.mal('#8a5a34', 0.7).kutu(0, 0.48, -0.42, 2.6, 0.05, 0.4, 0.01);
    K.mal('#2b2f33', 0.4, 0.7);
    for (const x of [-1, 1]) K.kutu(x, 0.24, -0.42, 0.06, 0.46, 0.34);
    K.mal('#f2f4f5', 0.4, 0, 2.6).kutu(1.9, 1.35, -0.1, 0.12, 1.7, 1.1, 0.02);
    K.mal('#c8102e', 0.4, 0, 2.2).kutu(1.97, 1.35, -0.1, 0.01, 1.4, 0.9);
    K.mal('#555', 0.5, 0.5).boru([-2.5, 0, 0.5], [-2.5, 2.7, 0.5], 0.035, 0.035, 6);
    K.mal('#c8102e', 0.4).kutu(-2.5, 2.55, 0.5, 0.04, 0.5, 0.5, 0.01);
    K.mal('#fff', 0.4).kutu(-2.5, 2.55, 0.5, 0.05, 0.22, 0.34);
  }),
  isikD: kur(K => {
    K.mal('#3a3e42', 0.5, 0.6).boru([0, 0, 0], [0, 3.6, 0], 0.06, 0.05, 8);
    K.mal('#15171a', 0.5).kutu(0, 3.05, 0.08, 0.32, 0.95, 0.2, 0.04);
    for (let i = 0; i < 3; i++) K.boru([0, 3.36 - i * 0.3, 0.18], [0, 3.36 - i * 0.3, 0.3], 0.12, 0.13, 10, false);
    K.kutu(0.0, 1.9, 0.06, 0.24, 0.5, 0.14, 0.03);
  }),
  isikK: kur(K => {
    K.mal('#ffffff', 0.4);
    K.boru([0, 0, 0], [0, 0, 0.012], 0.1, 0.1, 14);
  }),
  bank: kur(K => {
    K.mal('#7a4d2b', 0.8);
    for (let i = 0; i < 4; i++) K.kutu(0, 0.44, -0.18 + i * 0.12, 1.6, 0.035, 0.09, 0.008);
    for (let i = 0; i < 3; i++) K.kutu(0, 0.62 + i * 0.13, -0.27 - i * 0.02, 1.6, 0.09, 0.03, 0.008);
    K.mal('#2c3034', 0.5, 0.6);
    for (const x of [-0.65, 0.65]) {
      K.kutu(x, 0.22, -0.02, 0.05, 0.43, 0.4, 0.01);
      K.kutu(x, 0.68, -0.3, 0.04, 0.5, 0.04);
    }
  }),
  cop: kur(K => {
    K.mal('#2f6b3c', 0.6, 0.2).kutu(0, 0.72, 0, 1.3, 0.95, 0.95, 0.08);
    K.mal('#25562f', 0.6, 0.2).kutu(0, 1.24, 0, 1.38, 0.12, 1.02, 0.05);
    K.mal('#16181a', 0.8);
    for (const x of [-0.5, 0.5]) for (const z of [-0.35, 0.35]) K.boru([x, 0.1, z - 0.03], [x, 0.1, z + 0.03], 0.1, 0.1, 10);
    K.mal('#f0f0f0', 0.5).kutu(0, 0.8, 0.478, 0.5, 0.3, 0.01);
  }),
  kutu: kur(K => {
    K.mal('#3b6f8c', 0.5, 0.3).boru([0, 0.35, 0], [0, 1.0, 0], 0.2, 0.22, 12);
    K.mal('#33373b', 0.5, 0.6).boru([0, 0, 0], [0, 0.35, 0], 0.03, 0.03, 6);
    K.torna(
      [
        [0.23, 1.0],
        [0.23, 1.05],
        [0.17, 1.06]
      ],
      12
    );
  }),
  cesme: kur(K => {
    K.mal('#d8d2c4', 0.7).kutu(0, 1.2, -0.2, 1.8, 2.4, 0.5, 0.06);
    K.kutu(0, 0.35, 0.3, 1.5, 0.7, 0.7, 0.05);
    K.mal('#bfb7a6', 0.7).kutu(0, 2.5, -0.15, 2.1, 0.2, 0.8, 0.04);
    K.mal('#b08d4a', 0.3, 0.9).boru([0, 1.05, 0.05], [0, 1.05, 0.22], 0.03, 0.025, 8);
    K.mal('#2c5a68', 0.1).kutu(0, 0.66, 0.32, 1.25, 0.02, 0.5);
  }),
  atm: kur(K => {
    K.mal('#1c4f91', 0.5, 0.2).kutu(0, 1.1, 0, 0.95, 2.2, 0.85, 0.05);
    K.mal('#0c0f12', 0.2).kutu(0, 1.25, 0.43, 0.7, 0.8, 0.02);
    K.mal('#7fd0ff', 0.2, 0, 1.2).kutu(0, 1.42, 0.445, 0.42, 0.3, 0.01);
    K.mal('#ffffff', 0.4, 0, 2.6).kutu(0, 2.02, 0.43, 0.8, 0.22, 0.02);
  }),
  pilon: kur(K => {
    K.mal('#9a9ea2', 0.5, 0.6);
    const h = 34;
    for (const s of [
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1]
    ])
      K.boru([s[0] * 3, 0, s[1] * 3], [s[0] * 0.5, h, s[1] * 0.5], 0.14, 0.08, 5);
    for (let y = 2; y < h; y += 4) {
      const w = 3 - (2.5 * y) / h,
        w2 = 3 - (2.5 * (y + 4)) / h;
      for (const s of [1, -1]) {
        K.boru([-w, y, w * s], [w2, y + 4, w2 * s], 0.05, 0.05, 4);
        K.boru([w * s, y, -w], [w2 * s, y + 4, w2], 0.05, 0.05, 4);
      }
    }
    for (const y of [23, 28, 33]) K.kutu(0, y, 0, 13 - (y - 23) * 0.5, 0.25, 0.4);
  }),
  baz: kur(K => {
    K.mal('#b8bcc0', 0.5, 0.5).boru([0, 0, 0], [0, 28, 0], 0.5, 0.3, 10);
    K.mal('#e6e8ea', 0.5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.28;
      K.kutu(Math.cos(a) * 0.9, 26.5, Math.sin(a) * 0.9, 0.3, 2, 0.3, 0.04);
    }
    K.mal('#ff2a1a', 0.4, 0, 6).kure(0, 28.2, 0, 0.15);
  })
};
export class Esya {
  constructor(d, sahne) {
    this.d = d;
    const m = (this.m = modelMalzeme({}, { gece: U.uGece }));
    const im = (g, n, o = {}) => {
      const k = new T.InstancedMesh(g, o.m || m, n);
      k.count = 0;
      k.castShadow = o.g !== 0;
      k.receiveShadow = true;
      k.frustumCulled = false;
      sahne.add(k);
      return k;
    };
    this.k = {
      direk: im(MOD.direk, 460),
      buyuk: im(MOD.buyuk, 300),
      durak: im(MOD.durak, 60),
      isikD: im(MOD.isikD, 120),
      isikK: im(MOD.isikK, 360, { g: 0, m: new T.MeshBasicMaterial({ toneMapped: false }) }),
      k0: im(MOD.kutu, 160),
      k1: im(MOD.cop, 160),
      k2: im(MOD.bank, 160),
      k3: im(MOD.cesme, 30),
      k4: im(MOD.atm, 40),
      k5: im(MOD.pilon, 60),
      k6: im(MOD.baz, 30)
    };
    this.isikler = [];
    this.L = [];
    this.r = new T.Color();
  }
  guncelle(x, z) {
    if (this._x !== undefined && Math.hypot(x - this._x, z - this._z) < 30 && this._n === this.d.k.surum) return;
    this._x = x;
    this._z = z;
    this._n = this.d.k.surum;
    const K = this.k,
      c = {},
      M = new T.Matrix4(),
      q = new T.Quaternion(),
      p = new T.Vector3(),
      s1 = new T.Vector3(1, 1, 1),
      e = new T.Euler(),
      R2 = this.d.a.esya ** 2;
    this.L.length = 0;
    this.isikler.length = 0;
    this.engel = [];
    const ko = (a, X, Y, Z, r) => {
      const m = K[a],
        i = c[a] || 0;
      if (i >= m.instanceMatrix.count) return -1;
      m.setMatrixAt(i, M.compose(p.set(X, Y, Z), q.setFromEuler(e.set(0, r, 0)), s1));
      c[a] = i + 1;
      return i;
    };
    for (const k of this.d.k.values()) {
      const o = k.esya;
      if (!o) continue;
      const l = o.lamba;
      for (let i = 0; i < l.length; i += 5) {
        const D = (l[i] - x) ** 2 + (l[i + 2] - z) ** 2;
        if (D > R2) continue;
        const b = l[i + 4];
        ko(b ? 'buyuk' : 'direk', l[i], l[i + 1], l[i + 2], l[i + 3]);
        const u = b ? 2.25 : 1.55;
        this.L.push(l[i] + Math.sin(l[i + 3]) * u, l[i + 1] + (b ? 10.4 : 6.7), l[i + 2] + Math.cos(l[i + 3]) * u, b);
        this.engel.push(l[i], l[i + 2], 0.14, 0);
      }
      for (const t of o.durak)
        if ((t.x - x) ** 2 + (t.z - z) ** 2 < R2) {
          ko('durak', t.x, t.y, t.z, t.ry);
          this.L.push(t.x, t.y + 2.4, t.z, 2);
          for (const u of [-1.9, 1.9]) this.engel.push(t.x + Math.cos(t.ry) * u - Math.sin(t.ry) * 0.7, t.z - Math.sin(t.ry) * u - Math.cos(t.ry) * 0.7, 0.1, 0);
        }
      for (const t of o.isik)
        if ((t.x - x) ** 2 + (t.z - z) ** 2 < R2) {
          const i = ko('isikD', t.x, t.y, t.z, t.ry);
          if (i < 0) continue;
          const j = c.isikK || 0;
          for (let u = 0; u < 3; u++) ko('isikK', t.x + Math.sin(t.ry) * 0.22, t.y + 3.36 - u * 0.3, t.z + Math.cos(t.ry) * 0.22, t.ry);
          this.isikler.push({ t, j });
          this.engel.push(t.x, t.z, 0.1, 0);
        }
      const u = o.kucuk;
      for (let i = 0; i < u.length; i += 5) {
        const t = u[i + 4];
        if ((u[i] - x) ** 2 + (u[i + 2] - z) ** 2 > R2 * (t > 4 ? 9 : 0.5)) continue;
        ko('k' + t, u[i], u[i + 1], u[i + 2], u[i + 3]);
        this.engel.push(u[i], u[i + 2], [0.24, 0.7, 0.6, 0.9, 0.6, 3, 0.6][t], 0);
      }
    }
    for (const a in K) {
      K[a].count = c[a] || 0;
      K[a].instanceMatrix.needsUpdate = true;
    }
  }
  // trafik ışığı renkleri; f(düğüm, kenar, ters) -> 0 kırmızı 1 sarı 2 yeşil
  isikRenk(f) {
    const k = this.k.isikK;
    for (const { t, j } of this.isikler) {
      const d = f(t.v, t.e, t.ters);
      for (let u = 0; u < 3; u++) {
        const y = d === 3 ? u < 2 : d === [0, 1, 2][u];
        k.setColorAt(
          j + u,
          y
            ? this.r.setRGB(
                ...[
                  [7, 0.25, 0.1],
                  [7, 3.2, 0.1],
                  [0.2, 6, 1.6]
                ][u]
              )
            : this.r.setRGB(
                ...[
                  [0.09, 0.01, 0.01],
                  [0.09, 0.06, 0.01],
                  [0.01, 0.07, 0.03]
                ][u]
              )
        );
      }
    }
    if (k.instanceColor) k.instanceColor.needsUpdate = true;
  }
  // post işlemine en yakın lambaları gönder
  isikYolla(post, kam, n) {
    const L = this.L,
      a = (this._s ||= []);
    a.length = 0;
    const c = kam.position,
      f = (this._f ||= new T.Vector3());
    kam.getWorldDirection(f);
    for (let i = 0; i < L.length; i += 4) {
      const dx = L[i] - c.x,
        dz = L[i + 2] - c.z,
        d = Math.hypot(dx, dz);
      if (d > 24 && (dx * f.x + dz * f.z) / d < 0.15) continue;
      a.push([d, i]);
    }
    a.sort((p, q) => p[0] - q[0]);
    for (let q = 0; q < Math.min(n, a.length); q++) {
      const i = a[q][1],
        b = L[i + 3],
        s = Math.max(0, 1 - a[q][0] / this.d.a.esya);
      if (b === 2) post.isikEkle(L[i], L[i + 1], L[i + 2], 6, 0.9, 0.95, 1, 5 * Math.min(1, s * 3));
      else if (b) post.isikEkle(L[i], L[i + 1], L[i + 2], 25, 1, 0.82, 0.6, 24 * Math.min(1, s * 3));
      else post.isikEkle(L[i], L[i + 1], L[i + 2], 17, 1, 0.74, 0.45, 17 * Math.min(1, s * 3));
    }
  }
}
