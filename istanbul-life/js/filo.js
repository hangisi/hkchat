// Filo: bütün araçların çizimi (tip başına tek çizim) ve ortak araç kaydı
import * as T from '../vendor/three/three.module.js';
import { tasitModel, tasitMalzeme, teker, etiketDoku, direksiyon } from './tasit_model.js';
import { U } from './malzeme.js';
export const RENKLER = [
  '#d9dadb',
  '#d9dadb',
  '#f0f1f1',
  '#f0f1f1',
  '#f0f1f1',
  '#1a1b1e',
  '#1a1b1e',
  '#3b3e42',
  '#3b3e42',
  '#8a8d91',
  '#8a8d91',
  '#7c1b1f',
  '#1f3559',
  '#24507d',
  '#c5b79b',
  '#4a3327',
  '#1f4a3a',
  '#b8bdc2',
  '#a8321f',
  '#5d6b73'
];
const D = Math.PI * 2;
let no = 0;
export class Tasit {
  constructor(tip, o = {}) {
    const m = (this.m = tasitModel(tip));
    this.tip = tip;
    this.no = ++no;
    this.x = this.y = this.z = 0;
    this.yon = 0;
    this.eg = 0;
    this.yat = 0;
    this.hiz = 0;
    this.vx = this.vy = this.vz = 0;
    this.w = 0;
    const c = new T.Color(m.boya || RENKLER[Math.floor((o.r ?? Math.random()) * RENKLER.length)]);
    this.boya = [c.r, c.g, c.b];
    c.set(m.ikinci || '#e8e9ea');
    this.ikinci = [c.r, c.g, c.b];
    this.durum = [0, 0, 0, 0];
    this.plaka = Math.floor((o.p ?? Math.random()) * 128);
    this.don = 0;
    this.dir = 0;
    this.sus = [0, 0, 0, 0, 0, 0];
    this.hasar = 0;
    this.yakit = 25 + Math.random() * 25;
    this.depo = m.kutle > 5000 ? 200 : m.moto ? 16 : 50;
    this.mod = 'park';
    Object.assign(this, o);
  }
  yerel(x, z) {
    const s = Math.sin(this.yon),
      c = Math.cos(this.yon),
      a = x - this.x,
      b = z - this.z;
    return [a * c - b * s, a * s + b * c];
  } // [sol, ileri]
  dunya(l, i) {
    const s = Math.sin(this.yon),
      c = Math.cos(this.yon);
    return [this.x + l * c + i * s, this.z - l * s + i * c];
  }
}
export class Filo {
  constructor(sahne, ayar) {
    this.s = sahne;
    this.l = [];
    this.g = new Map();
    this.a = ayar;
    this.ort = { etiket: etiketDoku(), t: U.uT, kir: U.uKir, islak: U.uIslak };
    this.mt = tasitMalzeme(this.ort);
    this.cm = new T.MeshStandardMaterial({ color: 0x141b20, roughness: 0.04, metalness: 0.25, transparent: true, opacity: 0.62 });
    this.tm = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.45 });
    this.tk = this.ornek(teker(20), this.tm, 420, 1);
    this.tku = this.ornek(teker(9, true), this.tm, 700, 0);
    this.dg = new T.Mesh(direksiyon(), this.tm);
    this.dg.visible = false;
    sahne.add(this.dg);
    this._M = new T.Matrix4();
    this._N = new T.Matrix4();
    this._q = new T.Quaternion();
    this._e = new T.Euler(0, 0, 0, 'YXZ');
    this._p = new T.Vector3();
    this._s = new T.Vector3(1, 1, 1);
  }
  ornek(g, m, n, golge) {
    const h = new T.InstancedMesh(g, m, n);
    h.count = 0;
    h.frustumCulled = false;
    h.castShadow = !!golge;
    h.receiveShadow = !!golge;
    this.s.add(h);
    return h;
  }
  tip(ad, ozel) {
    // {yakın, uzak} örnek kümeleri
    let g = this.g.get(ozel ? ozel.no + 'o' : ad);
    if (g) return g;
    const m = tasitModel(ad),
      kur = (geo, cam, n, y) => {
        const a = new T.BufferGeometry().copy(geo),
          ek = (k, b) => {
            const q = new T.InstancedBufferAttribute(new Float32Array(n * b), b);
            a.setAttribute(k, q);
            return q;
          };
        const o = { b: ek('iBoya', 3), i: ek('iIkinci', 3), d: ek('iDurum', 4), p: ek('iPlaka', 1) };
        const h = this.ornek(a, this.mt, n, y),
          c = this.ornek(cam, this.cm, n, 0);
        c.renderOrder = 4;
        return { h, c, o, n: 0, mx: n };
      };
    g = { y: kur(m.govde, m.cam, ozel ? 1 : 26, 1), u: kur(m.uzak, m.uzakCam, ozel ? 1 : 60, 0) };
    this.g.set(ozel ? ozel.no + 'o' : ad, g);
    return g;
  }
  ekle(t) {
    this.l.push(t);
    return t;
  }
  sil(t) {
    const i = this.l.indexOf(t);
    if (i >= 0) this.l.splice(i, 1);
    t.silindi = true;
    const k = t.no + 'o',
      g = this.g.get(k);
    if (g) {
      for (const q of [g.y, g.u]) {
        this.s.remove(q.h, q.c);
        q.h.geometry.dispose();
      }
      this.g.delete(k);
    }
  }
  // çarpma izi: aracın kendi gövde kopyasında köşeleri içeri iter
  ezik(t, x, y, z, guc) {
    t.ozel = true;
    const g = this.tip(t.tip, t).y.h.geometry,
      P = g.attributes.position,
      mr = g.attributes.mr;
    const [l, f] = t.yerel(x, z),
      h = y - t.y,
      R = 0.55 + guc * 0.5,
      D2 = Math.min(0.22, guc * 0.16),
      cl = Math.sign(l) || 1,
      L = Math.hypot(l, f) || 1;
    for (let i = 0; i < P.count; i++) {
      const a = P.getX(i),
        b = P.getY(i),
        c = P.getZ(i),
        d = Math.hypot(a - l, (b - h) * 0.7, c - f);
      if (d > R || mr.getZ(i) === 11) continue;
      const k = (1 - d / R) ** 1.5 * D2 * (0.6 + 0.8 * Math.abs(Math.sin(a * 23 + c * 17 + b * 31)));
      if (P.getX(i) * l < -0.2) continue;
      P.setXYZ(i, a - (l / L) * k, b - k * 0.15, c - (f / L) * k);
    }
    P.needsUpdate = true;
  }
  guncelle(dt, kam, fr, ic) {
    const c = kam.position,
      uz = this.a.tasitUzak || 330,
      M = this._M,
      N = this._N;
    for (const g of this.g.values()) g.y.n = g.u.n = 0;
    let a = 0,
      b = 0;
    this.dg.visible = false;
    for (const t of this.l) {
      const d = Math.hypot(t.x - c.x, t.z - c.z);
      t.d = d;
      t.don = (t.don + (t.hiz * dt) / 0.33) % (D * 50);
      if (d > uz || t.gizli) continue;
      if (d > 14 && fr && !fr(t.x, t.y + 1, t.z, 4)) continue;
      const g = this.tip(t.tip, t.ozel ? t : null),
        k = d < (this.a.tasitYakin || 55) ? g.y : g.u,
        i = k.n;
      if (i >= k.mx) continue;
      k.n++;
      const yy = t.y + (t.sus[4] || 0);
      M.compose(this._p.set(t.x, yy, t.z), this._q.setFromEuler(this._e.set(t.eg, t.yon, t.yat)), this._s);
      k.h.setMatrixAt(i, M);
      k.c.setMatrixAt(i, M);
      const o = k.o;
      o.b.array.set(t.boya, i * 3);
      o.i.array.set(t.ikinci, i * 3);
      o.d.array.set(t.durum, i * 4);
      o.p.array[i] = t.plaka;
      const yk = d < 60,
        h = yk ? this.tk : this.tku;
      if (d < 150)
        t.m.tk.forEach((w, q) => {
          const s = yk ? a : b;
          if (s >= h.instanceMatrix.count) return;
          const u = (t.sus[q] || 0) - (t.sus[4] || 0);
          N.compose(
            this._p.set(w.x, w.y + u, w.z),
            this._q.setFromEuler(this._e.set(((t.don * 0.33) / w.r) % D, w.on ? t.dir : 0, 0)),
            this._s.set(w.w / 0.6, w.r, w.r)
          ).premultiply(M);
          this._s.set(1, 1, 1);
          h.setMatrixAt(s, N);
          yk ? a++ : b++;
        });
      if (ic === t && !t.m.moto) {
        const w = t.m.dir;
        this.dg.visible = true;
        this.dg.matrixAutoUpdate = false;
        N.compose(this._p.set(w[0], w[1], w[2]), this._q.setFromEuler(this._e.set(-0.42, Math.PI, 0)), this._s);
        this.dg.matrix
          .copy(M)
          .multiply(N)
          .multiply(new T.Matrix4().makeRotationZ(t.dir * 7));
      }
    }
    for (const g of this.g.values())
      for (const k of [g.y, g.u]) {
        k.h.count = k.c.count = k.n;
        k.h.visible = k.c.visible = k.n > 0;
        if (k.n) {
          k.h.instanceMatrix.needsUpdate = k.c.instanceMatrix.needsUpdate = true;
          for (const q in k.o) k.o[q].needsUpdate = true;
        }
      }
    this.tk.count = a;
    this.tku.count = b;
    this.tk.instanceMatrix.needsUpdate = this.tku.instanceMatrix.needsUpdate = true;
  }
  isikYolla(post, c, n) {
    // farlar, siren
    let k = 0;
    const L = this.l.filter(t => (t.durum[0] > 0.1 || t.durum[3] > 0.5) && t.d < 120).sort((a, b) => a.d - b.d);
    for (const t of L) {
      if (k++ > n) break;
      const s = Math.sin(t.yon),
        q = Math.cos(t.yon);
      if (t.durum[0] > 0.1)
        post.isikEkle(t.x + s * (t.m.L / 2 - 0.1), t.y + 0.75, t.z + q * (t.m.L / 2 - 0.1), 30, 1, 0.94, 0.82, 34 * t.durum[0], s * 0.985, -0.1, q * 0.985, 0.8);
      if (t.durum[3] > 0.5) {
        const f = (U.uT.value * 2.6) % 1 > 0.5;
        post.isikEkle(
          t.x,
          t.y + t.m.H + 0.4,
          t.z,
          16,
          f ? 0.1 : t.tip === 'polis' || t.tip === 'jandarma' ? 1 : 0.1,
          0.15,
          f ? 1 : t.tip === 'polis' || t.tip === 'jandarma' ? 0.08 : 1,
          16
        );
      }
    }
  }
}
