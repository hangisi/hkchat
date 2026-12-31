// Açık alan mekânları: stadyumlar ve antrenman, çalışan şantiyeler, metro girişleri, benzin istasyonları, askerî nizamiye, karakol önü, havalimanı apronu, tren, pist
import * as T from '../vendor/three/three.module.js';
import { adimHiz } from './insan.js';
import { Kurucu, modelMalzeme } from './geo.js';
import { U } from './malzeme.js';
import { HavaArac } from './ucak.js';
import { Tasit } from './filo.js';
import { oturt } from './fizik.js';
import { YERLER } from './yerler.js';
import { ATLAS, atlasKur, atlasYasam } from './atlaspark.js';
import { platoKur, platoYasam, belediyeKur, belediyeYasam } from './merkez.js';
const PI = Math.PI,
  R = Math.random,
  sec = a => a[(R() * a.length) | 0],
  S = (x, a, b) => (x < a ? a : x > b ? b : x);
const FORMA = {
  rams: [
    [0.78, 0.05, 0.06],
    [0.98, 0.68, 0.04]
  ],
  kadikoy: [
    [0.05, 0.1, 0.34],
    [0.98, 0.8, 0.06]
  ],
  tarihi: [
    [0.04, 0.04, 0.05],
    [0.95, 0.95, 0.95]
  ]
};
const GIRIS = {
  Ayasofya: 'cami',
  'Topkapı Sarayı': 'saray',
  Kapalıçarşı: 'carsi',
  'Dolmabahçe Sarayı': 'saray',
  'Süleymaniye Camii': 'cami',
  'Sabiha Gökçen Havalimanı': 'havalimani',
  'İstanbul Havalimanı': 'havalimani',
  'Atatürk Havalimanı': 'havalimani',
  'Sultanbeyli Metro': 'istasyon',
  'Hasanpaşa Metro': 'istasyon',
  'Pendik Viaport': 'avm',
  'Sultanbeyli Kaymakamlığı': 'resmi',
  'Sultanbeyli Merkez Camii': 'cami',
  "Merkez Kur'an Kursu": 'kuran',
  'Ahmet Yesevi Polis Karakolu': 'karakol',
  'İlçe Emniyet Müdürlüğü': 'karakol',
  'Devlet Hastanesi': 'hastane',
  İtfaiye: 'karakol',
  'Galata Kulesi': 'kule',
  'Aydos Sosyal Tesisleri': 'yemek'
};
export class Mekan {
  constructor(o) {
    this.o = o;
    this.kisi = [];
    this.l = [];
    this.m = modelMalzeme({}, { gece: U.uGece, islak: U.uIslak });
    this.eng = [];
    this.t = 0;
    const d = o.dis,
      z = d.zemin.bind(d),
      me = this;
    d.zemin = (x, zz, y) => {
      const h = z(x, zz, y);
      for (const s of me.zem) {
        const q = s(x, zz, y ?? 1e9, h);
        if (q !== null) return q;
      }
      return h;
    };
    this.zem = [];
    d.ekDuvar = [];
  }
  temizle() {
    for (const e of this.l) this.at(e);
    this.l = [];
    this.o.dis.ekDuvar = [];
    this.eng = [];
    this.zem = [];
    for (const h of this.o.hava || []) h.sil();
    if (this.tr) {
      this.o.sahne.remove(this.tr.g);
      this.tr = null;
    }
    if (this.jet) {
      this.o.sahne.remove(this.jet.g);
      this.jet = null;
    }
  }
  mesh(K, golge = true) {
    const m = new T.Mesh(K.geo(), this.m);
    m.castShadow = m.receiveShadow = golge;
    return m;
  }
  yazi(s, w, h, zem, r, isikli) {
    const c = document.createElement('canvas');
    c.width = Math.min(1024, (w * 160) | 0) || 256;
    c.height = Math.max(40, ((c.width * h) / w) | 0);
    const g = c.getContext('2d');
    if (zem) {
      g.fillStyle = zem;
      g.fillRect(0, 0, c.width, c.height);
    }
    g.fillStyle = r;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const L = s.split('\n');
    let p = (c.height / L.length) * 0.66;
    g.font = `700 ${p}px "Barlow Condensed",sans-serif`;
    const mw = Math.max(...L.map(l => g.measureText(l).width));
    if (mw > c.width * 0.92) {
      p *= (c.width * 0.92) / mw;
      g.font = `700 ${p}px "Barlow Condensed",sans-serif`;
    }
    L.forEach((l, i) => g.fillText(l, c.width / 2, (c.height * (i + 0.5)) / L.length));
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshStandardMaterial({
        map: t,
        roughness: 0.5,
        transparent: !zem,
        side: T.DoubleSide,
        emissive: 0xffffff,
        emissiveMap: t,
        emissiveIntensity: isikli ? 0.55 : 0.06
      })
    );
  }
  bolge(B) {
    this.B = B;
    const L = (this.l = []);
    const ek = (tur, x, z, R, v) => L.push({ tur, x, z, R, v });
    for (const s of B.yer.stad)
      if (s[2] > 45 && s[3] > 34 && !/Ülker/.test(s[5]) && !L.some(q => q.tur === 'stad' && Math.hypot(q.x - s[0], q.z - s[1]) < 90)) ek('stad', s[0], s[1], 750, s);
    for (const s of B.yer.santiye) if (s[2] > 9 && s[3] > 8) ek('santiye', s[0], s[1], 210, s);
    for (const s of B.yer.benzin) ek('benzin', s[1], s[2], 260, s);
    const G = new Set();
    for (const i of B.y.m.istasyon || [])
      if ((i[0] === 'subway_station' || i[0] === 'railway_station') && i[1]) {
        const k = Math.round(i[2] / 120) + '_' + Math.round(i[3] / 120);
        if (G.has(k)) continue;
        G.add(k);
        ek('metro', i[2], i[3], 240, i);
      }
    for (const p of B.yer.polis || []) {
      const x = p.x ?? p[1],
        z = p.z ?? p[2];
      if (typeof x === 'number') ek('polis', x, z, 200, p);
    }
    for (const s of B.yer.saha)
      if (s[2] > 14 && s[3] > 9 && (!s[5] || /soccer|football|futbol/.test(s[5])) && !L.some(q => q.tur === 'stad' && Math.hypot(q.x - s[0], q.z - s[1]) < 130))
        ek('saha', s[0], s[1], 190, s);
    for (const y of YERLER)
      if (y.bolge === B.ad && GIRIS[y.ad]) {
        const [x, z] = this.o.yerXZ(y);
        ek('giris', x, z, 200, y);
      }
    if (B.ad === 'anadolu') {
      ek('atlas', ATLAS.x, ATLAS.z, 1500, null);
      ek('atlasYasam', ATLAS.x, ATLAS.z, 190, null);
      ek('plato', -395, -188, 1400, null);
      ek('platoYasam', -395, -170, 170, null);
      ek('belediye', -545, -385, 1400, null);
      ek('belediyeYasam', -545, -380, 170, null);
    }
    this.asker(B, ek);
    this.apron(B, ek);
    const hp = [];
    B.y.pk.forEach((k, i) => {
      if (k === 5) {
        const x = B.y.px[i],
          z = B.y.pz[i];
        if (hp.length < 40 && !hp.some(q => Math.hypot(q[0] - x, q[1] - z) < 60)) hp.push([x, z]);
      }
    });
    for (const [x, z] of hp) ek('heli', x, z, 520, null);
    if (B.ad === 'istpark') this.pistHaz(B, ek);
  }
  at(e) {
    if (!e.ac) return;
    e.ac = false;
    const o = this.o;
    if (e.g) {
      o.sahne.remove(e.g);
      e.g.traverse(m => {
        if (m.isMesh) {
          m.geometry.dispose();
          if (m.material !== this.m && !m.material.ortak && m.material.map) m.material.map.dispose();
        }
      });
      e.g = null;
    }
    for (const k of e.k || []) {
      o.insan.sil(k);
      const i = this.kisi.indexOf(k);
      if (i >= 0) this.kisi.splice(i, 1);
    }
    e.k = null;
    for (const t of e.t || [])
      if (t.mod === 'park' || t.mod === 'garaj') {
        if (o.oy.arac !== t) o.filo.sil(t);
      }
    e.t = null;
    if (e.h) {
      if (o.oy.arac !== e.h) {
        e.h.sil();
        const i = o.hava.indexOf(e.h);
        if (i >= 0) o.hava.splice(i, 1);
      }
      e.h = null;
    }
    this.duvarYenile();
  }
  duvarYenile() {
    const D = [],
      E = [],
      Z = [];
    for (const e of this.l)
      if (e.ac) {
        if (e.d) D.push(...e.d);
        if (e.e) E.push(...e.e);
        if (e.zf) Z.push(e.zf);
      }
    this.o.dis.ekDuvar = D;
    this.eng = E;
    this.zem = Z;
  }
  engeller() {
    const P = this.o.oy;
    return this.eng.filter(e => Math.abs(e[0] - P.x) < 6 && Math.abs(e[1] - P.z) < 6);
  }
  insan(e, tip, x, z, yon = 0, poz = 'dur', o = {}) {
    const k = this.o.insan.ekle(tip, { x, z, y: o.y ?? this.o.dis.zemin(x, z), yon, poz, ...o });
    k.pz0 = poz;
    k.can = 100;
    (e.k ||= []).push(k);
    this.kisi.push(k);
    return k;
  }
  arac(e, tip, x, z, yon, o = {}) {
    const t = this.o.filo.ekle(new Tasit(tip, o));
    t.x = x;
    t.z = z;
    t.y = this.o.dis.zemin(x, z) + 0.05;
    t.yon = yon;
    t.mod = 'park';
    oturt(t, this.o.dis);
    (e.t ||= []).push(t);
    return t;
  }
  guncelle(dt, zorla) {
    this.t += dt;
    const P = this.o.oy,
      x = P.x,
      z = P.z;
    if ((this._s = (this._s || 0) - dt) < 0 || zorla) {
      this._s = 0.4;
      let n = 0;
      for (const e of this.l) {
        const d = Math.hypot(e.x - x, e.z - z);
        e.u = d;
        if (!e.ac && d < e.R && (n < 1 || zorla)) {
          if (!this.o.dis.hazir(e.x, e.z) && e.tur !== 'stad') continue;
          e.ac = true;
          e.g = new T.Group();
          try {
            this[e.tur + '_'](e);
          } catch (q) {
            console.error('mekân', e.tur, q);
          }
          this.o.sahne.add(e.g);
          this.duvarYenile();
          n++;
        } else if (e.ac && d > e.R * 1.35 + 60) this.at(e);
      }
      this.trenHaz();
    }
    for (const e of this.l) if (e.ac) e.gun?.(dt, this.t, e);
    for (const k of this.kisi) {
      if (k.svur > 0) k.svur -= dt;
      if (k.is === 'sersem' || k.is === 'yat') {
        k.sure -= dt;
        k.poz = k.is === 'yat' ? 'yat' : 'sersem';
        if (k.sure < 0) {
          k.is = null;
          k.can = 80;
          k.poz = k.pz0;
        }
        continue;
      }
      if (k.rota) (this.o.ic.gez(k, dt), (k.y = this.o.dis.zemin(k.x, k.z, k.y + 1)));
      if (k.soz && R() < dt * 0.05 && Math.hypot(k.x - x, k.z - z) < 13) this.o.ui.balon(k, sec(k.soz));
    }
    this.tren(dt);
    this.ucus(dt);
  }
  etkilesim(x, z) {
    for (const e of this.l)
      if (e.ac && e.et) {
        const r = e.et(x, z);
        if (r) return r;
      }
    return null;
  }
  benzin(x, z) {
    return this.l.some(e => e.tur === 'benzin' && e.ac && Math.hypot(e.x - x, e.z - z) < 17);
  }
  yak(x, z) {
    const B = this.B,
      k = B.yakin(x, z, 160, e => B.y.s[e] >= 2 && B.y.s[e] <= 9 && !(B.y.f[e] & 16));
    if (!k) return [x, z, 0];
    const w = B.y.w[k.e] / 10 + 1.4,
      s = k.yan > 0 ? 1 : -1;
    return [k.x - k.dz * w * s, k.z + k.dx * w * s, Math.atan2(k.dz * s, -k.dx * s)];
  }
  atlas_(e) {
    atlasKur(this, e);
  }
  plato_(e) {
    platoKur(this, e);
  }
  platoYasam_(e) {
    platoYasam(this, e);
  }
  belediye_(e) {
    belediyeKur(this, e);
  }
  belediyeYasam_(e) {
    belediyeYasam(this, e);
  }
  atlasYasam_(e) {
    atlasYasam(this, e);
  }
  // --- giriş noktaları (metro, terminal, saray, AVM...)
  tabela(e, x, z, ry, ad, zemin = '#12324a', r = '#ffffff') {
    const y = this.o.dis.zemin(x, z),
      K = new Kurucu();
    K.yer(x, y, z, ry);
    K.mal('#3a3f44', 0.4, 0.7);
    for (const s of [-1.5, 1.5]) K.boru([s, 0, 0], [s, 3.1, 0], 0.05);
    K.kutu(0, 2.65, 0, 3.3, 0.95, 0.1, 0.02);
    e.g.add(this.mesh(K));
    const m = this.yazi(ad, 3.15, 0.8, zemin, r, true);
    m.position.set(x + Math.sin(ry) * 0.06, y + 2.65, z + Math.cos(ry) * 0.06);
    m.rotation.y = ry;
    e.g.add(m);
    const ar = m.clone();
    ar.position.set(x - Math.sin(ry) * 0.06, y + 2.65, z - Math.cos(ry) * 0.06);
    ar.rotation.y = ry + PI;
    e.g.add(ar);
    const c = Math.cos(ry),
      s = Math.sin(ry);
    e.e = [
      [x + 1.5 * c, z - 1.5 * s, 0.1],
      [x - 1.5 * c, z + 1.5 * s, 0.1]
    ];
  }
  giris_(e) {
    const y = e.v,
      tur = GIRIS[y.ad],
      [x, z, ry] = this.yak(e.x, e.z);
    this.tabela(
      e,
      x,
      z,
      ry,
      y.ad,
      tur === 'cami' || tur === 'kuran' ? '#1d5c4a' : tur === 'karakol' ? '#14284f' : tur === 'saray' || tur === 'carsi' || tur === 'kule' ? '#6b3a1c' : '#12324a'
    );
    e.et = (a, b) =>
      Math.hypot(a - x, b - z) < 2.8
        ? {
            yazi: tur === 'kule' ? 'Kuleye çık' : `Gir: ${y.ad}`,
            f: () => (tur === 'kule' ? this.kule(e, x, z, ry) : this.o.icGir(tur, y.ad, { x, z, nx: Math.sin(ry), nz: Math.cos(ry), al: 1200, tip: 1 }))
          }
        : null;
  }
  kule(e, x, z) {
    // Galata seyir balkonu: külahın altındaki halka
    const P = this.o.oy,
      X = -738.6,
      Z = -181,
      h = this.B.h(X, Z) + 50.1;
    if (!e.kl) {
      e.kl = 1;
      e.zf = (a, b, y) => (y > h - 3 && Math.hypot(a - X, b - Z) < 9.2 ? h : null);
      const D = (e.d = e.d || []);
      for (const r of [6.7, 8.9])
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * PI * 2,
            b = ((i + 1) / 24) * PI * 2;
          D.push(X + Math.cos(a) * r, Z + Math.sin(a) * r, X + Math.cos(b) * r, Z + Math.sin(b) * r, h + 2.6, h - 1, 0);
        }
      const ot = e.et;
      e.et = (a, b) =>
        P.y > h - 2 && Math.hypot(a - X, b - Z) < 9.3
          ? {
              yazi: 'Aşağı in',
              f: () => {
                P.koy(x, z, 0);
              }
            }
          : ot(a, b);
      this.duvarYenile();
    }
    P.koy(X + 7.9, Z, 1.2, h);
    this.o.ui.bildir('Galata Kulesi seyir terası');
  }
  metro_(e) {
    const [x, z, ry] = this.yak(e.x, e.z),
      y = this.o.dis.zemin(x, z),
      K = new Kurucu(),
      ad = e.v[1],
      s = Math.sin(ry),
      c = Math.cos(ry),
      X = x - s * 3.2,
      Z = z - c * 3.2;
    K.yer(X, y, Z, ry);
    K.mal('#d5d8da', 0.3, 0.5).kutu(0, 2.9, 0, 4.2, 0.18, 5.6, 0.06);
    K.mal('#9fc0cf', 0.05, 0.3);
    K.kutu(-2, 1.45, 0, 0.05, 2.7, 5.2);
    K.kutu(2, 1.45, 0, 0.05, 2.7, 5.2);
    K.kutu(0, 1.45, -2.6, 4, 2.7, 0.05);
    K.mal('#15181b', 0.9).kutu(0, 0.03, -0.6, 3.6, 0.05, 3.6);
    K.mal('#8f9498', 0.7);
    for (let i = 0; i < 6; i++) K.kutu(0, 0.05, 1.6 - i * 0.5, 3.4, 0.06, 0.08);
    K.mal('#3a3f44', 0.4, 0.7).boru([2.9, 0, 2.6], [2.9, 4.4, 2.6], 0.07);
    e.g.add(this.mesh(K));
    const m = this.yazi(e.v[0] === 'subway_station' ? 'M' : 'T', 1.1, 1.1, e.v[0] === 'subway_station' ? '#d2202a' : '#0f5fa8', '#fff', true);
    m.position.set(X + c * 2.9 + s * 2.6, y + 4.3, Z - s * 2.9 + c * 2.6);
    m.rotation.y = ry;
    e.g.add(m);
    const n = this.yazi(ad, 3.8, 0.5, '#12324a', '#fff', true);
    n.position.set(X + s * 2.83, y + 2.62, Z + c * 2.83);
    n.rotation.y = ry;
    e.g.add(n);
    const kn = (a, b) => [X + a * c + b * s, Z - a * s + b * c],
      dv = (p, q) => e.d.push(...p, ...q, y + 3, y - 1, 0);
    e.d = [];
    dv(kn(-2, -2.6), kn(-2, 2.6));
    dv(kn(2, -2.6), kn(2, 2.6));
    dv(kn(-2, -2.6), kn(2, -2.6));
    e.et = (a, b) => (Math.hypot(a - X, b - Z) < 3.4 ? { yazi: `İstasyona in: ${ad}`, f: () => this.o.icGir('istasyon', ad, { x, z, nx: s, nz: c }) } : null);
  }
  // --- benzin istasyonu
  benzin_(e) {
    const [ad, x, z, cati] = e.v,
      y = this.o.dis.zemin(x, z),
      k = this.B.yakin(x, z, 80, q => this.B.y.s[q] <= 7),
      ry = k ? Math.atan2(k.dx, k.dz) : 0,
      K = new Kurucu(),
      r = /shell/i.test(ad) ? '#e8b81c' : /opet/i.test(ad) ? '#1c4f91' : /petrol ofisi|^po/i.test(ad) ? '#c8262a' : /bp/i.test(ad) ? '#1f8a4a' : '#d2562a';
    K.yer(x, y, z, ry);
    if (!cati) {
      K.mal('#f2f3f4', 0.4).kutu(0, 5, 0, 9, 0.7, 15, 0.08);
      K.mal(r, 0.4).kutu(0, 5, 0, 9.1, 0.4, 15.1);
      K.mal('#fff6e6', 0.5, 0, 3);
      for (const a of [-2.4, 2.4]) for (const b of [-5, 0, 5]) K.kutu(a, 4.62, b, 1.1, 0.05, 1.1);
      K.mal('#d5d8da', 0.4, 0.5);
      for (const b of [-5, 5]) K.boru([0, 0, b], [0, 4.8, b], 0.18, 0.18, 12);
    }
    for (const b of [-3.2, 3.2]) {
      K.mal('#c9ccce', 0.8).kutu(0, 0.08, b, 1.2, 0.16, 3.4, 0.04);
      for (const q of [-0.8, 0.8]) {
        K.mal('#f2f3f4', 0.3, 0.2).kutu(0, 1.0, b + q, 0.55, 1.7, 0.8, 0.04);
        K.mal(r, 0.4).kutu(0, 1.7, b + q, 0.57, 0.3, 0.82, 0.03);
        K.mal('#0d1418', 0.1, 0).kutu(0, 1.3, b + q, 0.58, 0.3, 0.5);
        K.mal('#15171a', 0.6);
        for (const s of [-1, 1]) {
          K.kutu(0.3 * s, 0.95, b + q + 0.2, 0.06, 0.3, 0.08);
          K.boru([0.3 * s, 0.8, b + q + 0.2], [0.32 * s, 0.35, b + q - 0.1], 0.02, 0.02, 5);
        }
      }
    }
    K.mal('#e9ebec', 0.4).kutu(7, 2.6, -8, 0.5, 5.2, 1.7, 0.05);
    e.g.add(this.mesh(K));
    const c = Math.cos(ry),
      s = Math.sin(ry),
      kn = (a, b) => [x + a * c + b * s, z - a * s + b * c];
    for (const g of [1, -1]) {
      const m = this.yazi(`${ad}\nBenzin 52,40\nMotorin 54,10\nLPG 27,90`, 1.6, 3.4, r, '#fff', true),
        [a, b] = kn(7 + 0.27 * g, -8);
      m.position.set(a, y + 3.2, b);
      m.rotation.y = ry + (g * PI) / 2;
      e.g.add(m);
    }
    e.e = [];
    for (const b of [-4, -2.4, 2.4, 4]) e.e.push([...kn(0, b), 0.55]);
    e.e.push([...kn(7, -8), 0.7]);
    const [px, pz] = kn(1.6, 0),
      p = this.insan(e, 'usta1', px, pz, ry + PI / 2, 'dur', { r1: [0.9, 0.5, 0.3, 0] });
    p.soz = ['Hoş geldin abi, fulleyelim mi?', 'Kontağı kapatalım'];
  }
  // --- polis noktası
  polis_(e) {
    const [x, z, ry] = this.yak(e.x, e.z),
      B = this.B,
      k = B.yakin(x, z, 40, q => B.y.s[q] <= 8);
    if (k)
      for (const d of [5, 11]) {
        const p = B.konum(k.e, S(k.s + d, 2, B.uz[k.e] - 2), {}),
          w = Math.max(0, B.y.w[k.e] / 10 - 1.1);
        this.arac(e, d === 5 ? 'polis' : sec(['polis', 'ozelharekat', 'yunus']), p.x - p.dz * w, p.z + p.dx * w, Math.atan2(p.dx, p.dz));
      }
    for (const d of [-1, 1]) {
      const q = this.insan(e, 'polis', x + Math.cos(ry) * d, z - Math.sin(ry) * d, ry, 'nobet', { ek: ['sapka'] });
      q.gorevli = true;
      q.soz = ['İyi günler', 'Kemerinizi takmayı unutmayın'];
    }
    const ad = e.v.ad ?? e.v[0] ?? 'Polis';
    e.et = (a, b) => (Math.hypot(a - x, b - z) < 2.2 ? { yazi: `Gir: ${ad}`, f: () => this.o.icGir('karakol', ad, { x, z, nx: Math.sin(ry), nz: Math.cos(ry) }) } : null);
  }
  heli_(e) {
    const o = this.o,
      y = o.dis.zemin(e.x, e.z),
      h = (e.h = new HavaArac('heli', o.filo, o.sahne, e.x, y, e.z, R() * 6));
    o.hava.push(h);
    const K = new Kurucu();
    K.mal('#5d6163', 0.9).boru([e.x, y - 0.4, e.z], [e.x, y + 0.04, e.z], 7, 7, 32);
    K.mal('#f2f2f0', 0.8);
    K.kutu(e.x - 1.3, y + 0.05, e.z, 0.5, 0.02, 4);
    K.kutu(e.x + 1.3, y + 0.05, e.z, 0.5, 0.02, 4);
    K.kutu(e.x, y + 0.05, e.z, 2.2, 0.02, 0.5);
    e.g.add(this.mesh(K));
  }
  // --- askerî bölge
  asker(B, ek) {
    this.ask = [];
    for (const [ad, p] of B.yer.askeri) {
      if (p.length < 6) continue;
      let a = 0;
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length;
        a += p[i] * p[j + 1] - p[j] * p[i + 1];
      }
      if (Math.abs(a) < 20000 || /lojman/i.test(ad)) continue;
      const q = { ad: ad || 'Askerî bölge', p };
      this.ask.push(q);
      let en = null,
        b = 1e9;
      for (let i = 0; i < p.length; i += 2) {
        const j = (i + 2) % p.length,
          L = Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]),
          n = Math.ceil(L / 25);
        for (let t = 0; t < n; t++) {
          const x = p[i] + ((p[j] - p[i]) * t) / n,
            z = p[i + 1] + ((p[j + 1] - p[i + 1]) * t) / n,
            k = B.yakin(x, z, 30, e => B.y.s[e] <= 8 && !(B.y.f[e] & 16));
          if (k) {
            const u = B.y.s[k.e] * 10 + k.d;
            if (u < b) {
              b = u;
              en = [x, z, k];
            }
          }
        }
      }
      if (en) ek('nizamiye', en[0], en[1], 260, { ...q, k: en[2] });
    }
  }
  icinde(p, x, z) {
    let c = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
      if (p[i + 1] > z !== p[j + 1] > z && x < ((p[j] - p[i]) * (z - p[i + 1])) / (p[j + 1] - p[i + 1]) + p[i]) c = !c;
    return c;
  }
  nizamiye_(e) {
    const { k, ad, p } = e.v,
      dx = k.dx,
      dz = k.dz,
      x = k.x,
      z = k.z,
      y = this.o.dis.zemin(x, z),
      ry = Math.atan2(dx, dz),
      w = this.B.y.w[k.e] / 10,
      K = new Kurucu(),
      c = Math.cos(ry),
      s = Math.sin(ry),
      kn = (a, b) => [x + a * c + b * s, z - a * s + b * c];
    K.yer(x, y, z, ry);
    K.mal('#4a5538', 0.8).kutu(-w - 1.6, 1.25, 0, 1.8, 2.5, 1.8, 0.03);
    K.mal('#9fc0cf', 0.05, 0.3).kutu(-w - 1.6, 1.6, 0.92, 1.3, 0.8, 0.03);
    K.mal('#6a7355', 0.8).kutu(-w - 1.6, 2.6, 0, 2.2, 0.2, 2.2);
    K.mal('#c9ccce', 0.6).kutu(-w - 0.4, 0.55, 0, 0.35, 1.1, 0.35);
    for (let i = 0; i < 8; i++) K.mal(i % 2 ? '#d2202a' : '#f2f2f0', 0.5).kutu(-w - 0.2 + ((i + 0.5) * (w * 2)) / 8, 1, 0, (w * 2) / 8, 0.11, 0.09);
    K.mal('#7d8388', 0.9);
    for (const g of [-1, 1])
      for (let i = 0; i < 6; i++) {
        K.kutu(g * (w + 3.6 + i * 4), 1.1, 0, 4, 2.2, 0.3);
        K.mal('#8d9296', 0.4, 0.8);
        K.boru([g * (w + 1.7 + i * 4), 2.5, 0], [g * (w + 5.6 + i * 4), 2.5, 0], 0.12, 0.12, 8);
        K.mal('#7d8388', 0.9);
      }
    e.g.add(this.mesh(K));
    const m = this.yazi(`${ad}\nASKERİ YASAK BÖLGE  GİRİLMEZ`, 6, 1.4, '#8a1f1a', '#fff', true),
      [a, b] = kn(w + 6, 0.2);
    m.position.set(a, y + 1.5, b);
    m.rotation.y = ry;
    e.g.add(m);
    const m2 = m.clone();
    m2.position.set(...(q => [q[0], y + 1.5, q[1]])(kn(w + 6, -0.2)));
    m2.rotation.y = ry + PI;
    e.g.add(m2);
    e.d = [];
    for (const g of [-1, 1]) e.d.push(...kn(g * (w + 1.6), 0), ...kn(g * (w + 25.6), 0), y + 2.4, y - 2, 0);
    e.d.push(...kn(-w, 0), ...kn(w, 0), y + 1.1, y + 0.6, 0);
    for (const g of [-1, 1]) {
      const [u, v] = kn(g * (w + 0.8), 1.2),
        q = this.insan(e, 'asker', u, v, ry, 'nobet', { ek: ['miğfer'] });
      q.gorevli = true;
      q.soz = ['Dur! Burası yasak bölge', 'Geri dönün lütfen'];
    }
    const ici = this.icinde(p, ...kn(0, -20)) ? -1 : 1;
    for (let i = 0; i < 6; i++) {
      const [u, v] = kn(-3 + (i % 3) * 1.2, ici * (24 + ((i / 3) | 0) * 1.3)),
        q = this.insan(e, 'asker', u, v, ry + PI / 2, 'yuru', { ek: ['miğfer'] });
      q.gorevli = true;
      q.tb = i;
      q.rota = [
        [...kn(-3 + (i % 3) * 1.2, ici * (60 + ((i / 3) | 0) * 1.3)), 'dur', 1],
        [u, v, 'dur', 1]
      ];
      q.v0 = 1.5;
    }
    const [kx, kz] = kn(w + 8, ici * 14);
    this.arac(e, 'askerikamyon', kx, kz, ry);
    const T1 = new Kurucu();
    for (let i = 0; i < 2; i++) {
      const [u, v] = kn(-w - 9 - i * 6, ici * 20);
      T1.yer(u, this.o.dis.zemin(u, v), v, ry);
      tank(T1);
      (e.e ||= []).push([u, v, 2.3]);
    }
    e.g.add(this.mesh(T1));
    e.gun = dt => {
      const P = this.o.oy;
      if (!this.o.basladi || this.o.icte || (P.arac?.hava && P.y > this.B.h(P.x, P.z) + 60)) return;
      if (this.icinde(p, P.x, P.z)) {
        e.sn = (e.sn || 0) + dt;
        if (e.sn > 1 && !e.uy) {
          e.uy = 1;
          this.o.ui.bildir('Askerî yasak bölgedesin, hemen çık!', 'uyari');
        }
        if (e.sn > 9 && this.o.polis.s < 2) {
          this.o.polis.s = Math.max(this.o.polis.s, 2);
          this.o.polis.son = { x: P.x, z: P.z };
          this.o.polis.sak = 0;
          this.o.ui.bildir('Askerî bölge ihlali — jandarma peşinde', 'uyari');
        }
      } else {
        e.sn = 0;
        e.uy = 0;
      }
    };
  }
  // --- saha: kaleler ve çizgiler, mahalle maçı
  saha_(e) {
    const [x, z, hx, hz, a] = e.v,
      uz = hx >= hz,
      L = Math.max(hx, hz) - 1,
      W = Math.min(hx, hz) - 1,
      r = uz ? a : a + PI / 2,
      cx = Math.cos(r),
      cz = Math.sin(r),
      kn = (u, v) => [x + u * cx - v * cz, z + u * cz + v * cx],
      y = (u, v) => this.o.dis.zemin(...kn(u, v));
    const K = new Kurucu();
    const ciz = (u1, v1, u2, v2) => {
      const n = Math.ceil(Math.hypot(u2 - u1, v2 - v1) / 3);
      for (let i = 0; i < n; i++) {
        const p = kn(u1 + ((u2 - u1) * i) / n, v1 + ((v2 - v1) * i) / n),
          q = kn(u1 + ((u2 - u1) * (i + 1)) / n, v1 + ((v2 - v1) * (i + 1)) / n),
          dx = q[0] - p[0],
          dz = q[1] - p[1],
          l = Math.hypot(dx, dz),
          nx = (-dz / l) * 0.05,
          nz = (dx / l) * 0.05,
          h1 = this.o.dis.zemin(...p) + 0.03,
          h2 = this.o.dis.zemin(...q) + 0.03;
        K.dort([p[0] + nx, h1, p[1] + nz], [q[0] + nx, h2, q[1] + nz], [q[0] - nx, h2, q[1] - nz], [p[0] - nx, h1, p[1] - nz]);
      }
    };
    K.mal('#f2f2ee', 0.8);
    ciz(-L, -W, L, -W);
    ciz(L, -W, L, W);
    ciz(L, W, -L, W);
    ciz(-L, W, -L, -W);
    ciz(0, -W, 0, W);
    for (let i = 0; i < 20; i++) {
      const t = (i / 20) * PI * 2,
        t2 = ((i + 1) / 20) * PI * 2,
        q = Math.min(5, W * 0.4);
      ciz(Math.cos(t) * q, Math.sin(t) * q, Math.cos(t2) * q, Math.sin(t2) * q);
    }
    for (const s of [-1, 1]) this.kale(K, ...kn(s * L, 0), y(s * L, 0), Math.atan2(-s * cx, -s * cz), Math.min(3.6, W * 0.35), 2.2);
    e.g.add(this.mesh(K));
    if (e.R && R() < 0.7)
      this.mac(
        e,
        kn,
        L,
        W,
        Math.min(5, Math.max(3, Math.round(L / 6))),
        [
          [0.85, 0.2, 0.15],
          [1, 1, 1]
        ],
        [
          [0.15, 0.35, 0.8],
          [1, 1, 1]
        ]
      );
  }
  kale(K, x, z, y, ry, w, h) {
    K.yer(x, y, z, ry);
    K.mal('#f4f4f2', 0.4, 0.2);
    K.boru([-w, 0, 0], [-w, h, 0], 0.06, 0.06, 10);
    K.boru([w, 0, 0], [w, h, 0], 0.06, 0.06, 10);
    K.boru([-w, h, 0], [w, h, 0], 0.06, 0.06, 10);
    K.mal('#e9ecee', 0.9);
    for (let i = 0; i <= 12; i++) K.boru([-w + (i * w) / 6, h, 0], [-w + (i * w) / 6, 0, -1.6], 0.008, 0.008, 3);
    for (let i = 1; i < 6; i++) K.boru([-w, (h * i) / 6, -1.6 * (1 - i / 6)], [w, (h * i) / 6, -1.6 * (1 - i / 6)], 0.008, 0.008, 3);
    K.donusum();
  }
  top(e) {
    const g = new T.SphereGeometry(0.11, 18, 12),
      c = document.createElement('canvas');
    c.width = 128;
    c.height = 64;
    const q = c.getContext('2d');
    q.fillStyle = '#f6f6f4';
    q.fillRect(0, 0, 128, 64);
    q.fillStyle = '#17191c';
    for (let i = 0; i < 12; i++) {
      q.beginPath();
      q.arc((i % 4) * 32 + (i > 3 && i < 8 ? 16 : 0) + 8, 10 + ((i / 4) | 0) * 22, 6, 0, 7);
      q.fill();
    }
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: t, roughness: 0.5 }));
    m.castShadow = true;
    e.g.add(m);
    return { m, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
  }
  topAdim(b, dt, y0) {
    const P = this.o.oy;
    b.vy -= 9.8 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    const h = (y0 ?? this.o.dis.zemin(b.x, b.z)) + 0.11;
    if (b.y < h) {
      b.y = h;
      b.vy = b.vy < -1 ? -b.vy * 0.55 : 0;
      const s = Math.exp(-dt * 0.9);
      b.vx *= s;
      b.vz *= s;
    }
    if (!P.arac) {
      const a = b.x - P.x,
        c = b.z - P.z,
        u = Math.hypot(a, c);
      if (u < 0.55 && b.y < P.y + 1) {
        const v = Math.max(2.4, P.hizi * 1.5) + (P.vs > 0 ? 13 : 0);
        b.vx = (a / (u || 1)) * v;
        b.vz = (c / (u || 1)) * v;
        if (P.vs > 0) b.vy = 4.5;
        b.oy = 1.4;
        this.o.ses.vurus(0.4);
      }
    }
    b.oy = Math.max(0, (b.oy || 0) - dt);
    b.m.position.set(b.x, b.y, b.z);
    b.m.rotation.x += b.vz * dt * 8;
    b.m.rotation.z -= b.vx * dt * 8;
  }
  mac(e, kn, L, W, n, r1, r2, y0) {
    // basit maç: topa en yakın iki kişi koşar, diğerleri dizilişte
    const b = this.top(e),
      K = [];
    [b.x, b.z] = kn(0, 0);
    b.y = (y0 ?? this.o.dis.zemin(b.x, b.z)) + 0.2;
    for (const t of [0, 1])
      for (let i = 0; i < n; i++) {
        const s = t ? 1 : -1,
          u = i === 0 ? s * (L - 1) : s * (L * (0.65 - 0.55 * ((i - 1) / Math.max(1, n - 1)))),
          v = i === 0 ? 0 : (((i * 0.618) % 1) - 0.5) * W * 1.7,
          [x, z] = kn(u, v),
          k = this.insan(e, 'futbolcu', x, z, 0, 'dur', { y: y0 });
        const r = t ? r2 : r1;
        k.r1 = [...(i ? r[0] : [0.2, 0.75, 0.35]), 1];
        k.r2 = r[1];
        k.t = t;
        k.no = i;
        k.u = u;
        k.v = v;
        k.can = 100;
        K.push(k);
      }
    let bk = 0;
    e.gun = dt => {
      if (e.u > 170 && !y0) return;
      this.topAdim(b, dt, y0);
      const ic = (() => {
        const a = b.x - kn(0, 0)[0],
          c = b.z - kn(0, 0)[1],
          p = kn(1, 0),
          q = kn(0, 1),
          o = kn(0, 0);
        return [a * (p[0] - o[0]) + c * (p[1] - o[1]), a * (q[0] - o[0]) + c * (q[1] - o[1])];
      })();
      if (Math.abs(ic[0]) > L + 0.5 || Math.abs(ic[1]) > W + 0.5) {
        bk += dt;
        if (bk > 1.6) {
          bk = 0;
          const gol = Math.abs(ic[0]) > L && Math.abs(ic[1]) < 3.7;
          [b.x, b.z] = kn(gol ? 0 : S(ic[0], -L + 2, L - 2), gol ? 0 : S(ic[1], -W + 2, W - 2));
          b.vx = b.vz = b.vy = 0;
          if (gol && e.u < 40) {
            this.o.ui.balon(sec(K), 'GOOOL!');
          }
        }
      }
      for (const t of [0, 1]) {
        const T_ = K.filter(k => k.t === t && !k.is),
          g = kn(t ? -L : L, 0);
        T_.sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z));
        let kos = 0;
        for (const k of T_) {
          let hx,
            hz,
            v = 3.4;
          if (k.no === 0) {
            const o = kn(k.u, S(ic[1] * 0.4, -2.6, 2.6));
            hx = o[0];
            hz = o[1];
          } else if (kos < 1 + (t === (e.sah ?? 0) ? 0 : 1)) {
            kos++;
            hx = b.x;
            hz = b.z;
            v = 5.6;
          } else {
            const o = kn(S(k.u + ic[0] * 0.5, -L + 1, L - 1), S(k.v * 0.8 + ic[1] * 0.3, -W + 1, W - 1));
            hx = o[0];
            hz = o[1];
          }
          const dx = hx - k.x,
            dz = hz - k.z,
            d = Math.hypot(dx, dz);
          k.sr = (k.sr || 0) - dt;
          if (k.svt > 0) {
            k.svt -= dt;
            k.poz = 'sut';
            k.faz = 1 - k.svt / 0.5;
            k.gec = 30;
            continue;
          }
          k.gec = 12;
          if (d > 0.5) {
            const s = Math.min(v, d * 2.2) * (d < 2 ? 0.8 : 1);
            k.x += (dx / d) * s * dt;
            k.z += (dz / d) * s * dt;
            k.yon += Math.atan2(Math.sin(Math.atan2(dx, dz) - k.yon), Math.cos(Math.atan2(dx, dz) - k.yon)) * Math.min(1, dt * 8);
            k.faz += dt * adimHiz(s);
            k.poz = s > 2.4 ? 'kos' : 'yuru';
          } else {
            k.poz = 'dur';
            k.yon += Math.atan2(Math.sin(Math.atan2(b.x - k.x, b.z - k.z) - k.yon), Math.cos(Math.atan2(b.x - k.x, b.z - k.z) - k.yon)) * Math.min(1, dt * 5);
          }
          k.y = y0 ?? this.o.dis.zemin(k.x, k.z);
          const bd = Math.hypot(k.x - b.x, k.z - b.z);
          if (bd < 0.75 && b.y < k.y + 1.2 && k.sr <= 0 && !b.oy) {
            e.sah = t;
            const gd = Math.hypot(g[0] - k.x, g[1] - k.z);
            let tx,
              tz,
              gu,
              yk = 0.6;
            if (gd < Math.min(22, L * 0.75)) {
              tx = g[0] + (R() - 0.5) * 5;
              tz = g[1] + (R() - 0.5) * 5;
              gu = 15 + R() * 6;
              yk = 2 + R() * 2;
              k.svt = 0.5;
            } else if (R() < 0.42) {
              const m = sec(T_.filter(q => q !== k && q.no) || []) || k;
              tx = m.x + (g[0] - m.x) * 0.12;
              tz = m.z + (g[1] - m.z) * 0.12;
              gu = 6 + Math.hypot(tx - k.x, tz - k.z) * 0.62;
              yk = 1;
              k.svt = 0.35;
            } else {
              tx = g[0];
              tz = g[1];
              gu = 5.4;
              yk = 0;
            }
            const u = Math.hypot(tx - b.x, tz - b.z) || 1;
            b.vx = ((tx - b.x) / u) * gu;
            b.vz = ((tz - b.z) / u) * gu;
            b.vy = yk;
            k.sr = yk ? 0.7 : 0.22;
            if (yk && e.u < 60) this.o.ses.vurus(0.25);
          }
        }
      }
    };
    return b;
  }
  // --- stadyum
  stad_(e) {
    const [x, z, hx0, hz0, a, ad] = e.v,
      B = this.B,
      uz = hx0 >= hz0,
      HX = Math.max(hx0, hz0),
      HZ = Math.min(hx0, hz0),
      r = uz ? a : a + PI / 2,
      cx = Math.cos(r),
      cz = Math.sin(r),
      kn = (u, v) => [x + u * cx - v * cz, z + u * cz + v * cx],
      yr = (X, Z) => [(X - x) * cx + (Z - z) * cz, -(X - x) * cz + (Z - z) * cx];
    const kuc = HX < 85,
      L = kuc ? Math.min(46, HX * 0.72) : 52.5,
      W = kuc ? Math.min(30, HZ * 0.62) : 34,
      rk =
        FORMA[B.ad] && Math.abs(x) < 1200
          ? FORMA[B.ad]
          : [
              [0.12, 0.35, 0.62],
              [0.92, 0.92, 0.92]
            ];
    let y0 = -1e9;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) y0 = Math.max(y0, B.h(...kn((i / 4) * (L + 8), (j / 4) * (W + 7))));
    y0 += 0.12;
    e.y0 = y0;
    const n = 96,
      iu = L + (kuc ? 5 : 8),
      iv = W + (kuc ? 4 : 7.5),
      OU = Math.max(HX, iu + 14),
      OV = Math.max(HZ, iv + 12);
    const nk = (t, f) => {
      const c = Math.cos(t),
        s = Math.sin(t),
        p = 5 - f * 2.4,
        q = 1 / Math.pow(Math.pow(Math.abs(c), p) + Math.pow(Math.abs(s), p), 1 / p);
      return [c * q * (iu + (OU - iu) * f), s * q * (iv + (OV - iv) * f)];
    };
    const KAT = kuc
        ? [[0.0, 0.8, 1.1, 9]]
        : [
            [0, 0.42, 1.1, 11.5],
            [0.44, 0.9, 15, 33]
          ],
      CT = kuc ? 13 : 40;
    const tun = i => {
      const t = ((i + 0.5) / n) * PI * 2;
      return Math.abs(Math.cos(t)) > 0.9945;
    };
    const K = new Kurucu();
    // koltuk dokusu
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d'),
      hx = q => `rgb(${q.map(v => (Math.pow(v, 1 / 2.2) * 255) | 0).join()})`;
    g.fillStyle = '#7b7f82';
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        g.beginPath();
        g.roundRect(i * 64 + 7, j * 64 + 6, 50, 40, 9);
        g.fill();
        g.fillStyle = '#d6d6d6';
        g.fillRect(i * 64 + 7, j * 64 + 40, 50, 8);
        g.fillStyle = '#ffffff';
      }
    const kt = new T.CanvasTexture(c);
    kt.colorSpace = T.SRGBColorSpace;
    kt.wrapS = kt.wrapT = T.RepeatWrapping;
    kt.anisotropy = 8;
    void hx;
    const Q = new Kurucu();
    for (const [f0, f1, h0, h1] of KAT) {
      const sr = kuc ? 6 : 10;
      for (let i = 0; i < n; i++) {
        if (tun(i) && f0 === 0) continue;
        const t0 = (i / n) * PI * 2,
          t1 = ((i + 1) / n) * PI * 2,
          blok = ((i / 4) | 0) % 2;
        for (let j = 0; j < sr; j++) {
          const a0 = f0 + ((f1 - f0) * j) / sr,
            a1 = f0 + ((f1 - f0) * (j + 1)) / sr,
            e0 = y0 + h0 + (h1 - h0) * (j / sr) ** 1.12,
            e1 = y0 + h0 + (h1 - h0) * ((j + 1) / sr) ** 1.12,
            p = kn(...nk(t0, a0)),
            q = kn(...nk(t1, a0)),
            u = kn(...nk(t1, a1)),
            v = kn(...nk(t0, a1)),
            w = Math.hypot(q[0] - p[0], q[1] - p[1]),
            dr = Math.hypot(v[0] - p[0], v[1] - p[1], e1 - e0);
          Q.mal(i % 4 === 3 && j % 5 !== 9 ? rk[blok ? 0 : 1] : rk[blok ? 1 : 0], 0.6);
          const ux = Math.round(w / 1.05),
            uy = Math.max(1, Math.round(dr / 1.6));
          Q.dort([p[0], e0, p[1]], [v[0], e1, v[1]], [u[0], e1, u[1]], [q[0], e0, q[1]], [0, 0, 0, uy, ux, uy, ux, 0]);
        }
      }
    }
    const qm = new T.MeshStandardMaterial({ map: kt, vertexColors: true, roughness: 0.55, side: T.DoubleSide });
    const qs = new T.Mesh(Q.geo(), qm);
    qs.receiveShadow = true;
    e.g.add(qs);
    for (let i = 0; i < n; i++) {
      const t0 = (i / n) * PI * 2,
        t1 = ((i + 1) / n) * PI * 2,
        tu = tun(i),
        d = (f, y1, y2, m) => {
          const p = kn(...nk(t0, f)),
            q = kn(...nk(t1, f));
          K.mal(...m);
          K.dort([q[0], y1, q[1]], [p[0], y1, p[1]], [p[0], y2, p[1]], [q[0], y2, q[1]]);
          K.dort([p[0], y1, p[1]], [q[0], y1, q[1]], [q[0], y2, q[1]], [p[0], y2, p[1]]);
        };
      const yb = y0 - 4;
      if (!tu) d(0, y0, y0 + 1.15, [i % 3 ? '#e9ebec' : rk[0], 0.5]);
      if (!kuc) {
        d(0.43, y0 + (tu ? 5 : 11.4), y0 + 15.2, ['#d9dcde', 0.5]);
        K.mal('#ffffff', 0.4, 0, 2.4);
        d(0.432, y0 + 13, y0 + 13.6, [rk[1], 0.4, 0, 1.4]);
      }
      d(1, tu ? y0 + 5.5 : yb, y0 + CT * 0.82, [i % 2 ? '#c9cdd0' : '#aeb4b8', 0.35, 0.35]);
      if (i % 4 === 0) {
        const p = kn(...nk(t0, 1.012));
        K.mal('#eceeef', 0.4, 0.4).boru([p[0], yb, p[1]], [p[0], y0 + CT * 0.9, p[1]], 0.5, 0.4, 8);
      }
      if (!kuc) {
        const u0 = kn(...nk(t0, 1.0)),
          u1 = kn(...nk(t1, 1.0)),
          w0 = kn(...nk(t0, 0.2)),
          w1 = kn(...nk(t1, 0.2));
        K.mal('#e4e7e9', 0.5, 0.3);
        K.dort([u0[0], y0 + CT * 0.92, u0[1]], [u1[0], y0 + CT * 0.92, u1[1]], [w1[0], y0 + CT, w1[1]], [w0[0], y0 + CT, w0[1]]);
        K.dort([u1[0], y0 + CT * 0.915, u1[1]], [u0[0], y0 + CT * 0.915, u0[1]], [w0[0], y0 + CT - 0.2, w0[1]], [w1[0], y0 + CT - 0.2, w1[1]]);
        if (i % 2 === 0) {
          K.mal('#fffbe8', 0.3, 0, 7).kutu(w0[0], y0 + CT - 0.5, w0[1], 0.9, 0.35, 0.9);
        }
        if (i % 4 === 0) {
          K.mal('#8d9296', 0.4, 0.7).boru([u0[0], y0 + CT * 0.9, u0[1]], [w0[0], y0 + CT - 0.4, w0[1]], 0.22, 0.14, 6);
        }
      }
    }
    // tünel ve kapı duvarları
    e.d = [];
    const dv = (p, q, h1 = y0 + 5, h0 = y0 - 6) => e.d.push(...p, ...q, h1, h0, 0);
    for (let i = 0; i < n; i++)
      if (!tun(i)) {
        const t0 = (i / n) * PI * 2,
          t1 = ((i + 1) / n) * PI * 2;
        dv(kn(...nk(t0, 0)), kn(...nk(t1, 0)), y0 + 1.15);
        dv(kn(...nk(t0, 1)), kn(...nk(t1, 1)), y0 + 30);
        if (!kuc) dv(kn(...nk(t0, 0.42)), kn(...nk(t1, 0.42)), y0 + 16, y0 + 10);
      }
    const tw = [];
    for (let i = 0; i < n; i++) {
      const t0 = (i / n) * PI * 2;
      if (tun(i) !== tun((i + n - 1) % n)) {
        const p = kn(...nk(t0, 0)),
          q = kn(...nk(t0, 1));
        dv(p, q, y0 + 6);
        tw.push([p, q]);
        K.mal('#c9cdd0', 0.7);
        K.dort([p[0], y0 - 5, p[1]], [q[0], y0 - 5, q[1]], [q[0], y0 + 5.5, q[1]], [p[0], y0 + 2, p[1]]);
        K.dort([q[0], y0 - 5, q[1]], [p[0], y0 - 5, p[1]], [p[0], y0 + 2, p[1]], [q[0], y0 + 5.5, q[1]]);
      }
    }
    const dis = [B.h(...kn(OU + 3, 0)) + 0.05, B.h(...kn(-OU - 3, 0)) + 0.05];
    for (const s of [0, 1]) {
      const g2 = s ? -1 : 1,
        m = 12,
        w = 5.2;
      for (let i = 0; i < m; i++) {
        const u0 = iu - 0.5 + ((OU + 3 - iu) * i) / m,
          u1 = iu - 0.5 + ((OU + 3 - iu) * (i + 1)) / m,
          f = u => y0 + (dis[s] - y0) * S((u - iu) / (OU + 2 - iu), 0, 1) + 0.02,
          p = kn(g2 * u0, -w),
          q = kn(g2 * u0, w),
          a1 = kn(g2 * u1, w),
          b1 = kn(g2 * u1, -w);
        K.mal('#8d9194', 0.8);
        s
          ? K.dort([q[0], f(u0), q[1]], [p[0], f(u0), p[1]], [b1[0], f(u1), b1[1]], [a1[0], f(u1), a1[1]])
          : K.dort([p[0], f(u0), p[1]], [q[0], f(u0), q[1]], [a1[0], f(u1), a1[1]], [b1[0], f(u1), b1[1]]);
      }
    }
    e.zf = (X, Z, yR, h) => {
      const [u, v] = yr(X, Z),
        au = Math.abs(u),
        av = Math.abs(v);
      if (au > OU + 3 || av > OV + 2) return null;
      if (av < 5.4 && au > iu - 1) return y0 + (dis[u > 0 ? 0 : 1] - y0) * S((au - iu) / (OU + 2 - iu), 0, 1) + 0.02;
      const t = Math.atan2(v / iv, u / iu);
      let lo = 0,
        hi = 1;
      const [a0, b0] = nk(Math.atan2(v, u), 0),
        ro = Math.hypot(u, v);
      void t;
      void a0;
      void b0;
      const f = (() => {
        for (let i = 0; i < 7; i++) {
          const m = (lo + hi) / 2,
            q = nk(tt(u, v, m), m);
          Math.hypot(...q) < ro ? (lo = m) : (hi = m);
        }
        return (lo + hi) / 2;
      })();
      if (ro < Math.hypot(...nk(tt(u, v, 0), 0))) return y0;
      for (const [f0, f1, h0, h1] of KAT)
        if (f >= f0 && f <= f1) {
          const y = y0 + h0 + (h1 - h0) * ((f - f0) / (f1 - f0)) ** 1.12;
          if (yR > y - 1.6) return y;
        }
      return f > 0.985 ? null : Math.max(h, y0);
    };
    const tt = (u, v, f) => {
      const RU = iu + (OU - iu) * f,
        RV = iv + (OV - iv) * f;
      return Math.atan2(v / RV, u / RU);
    };
    // çim
    const cim = document.createElement('canvas');
    cim.width = 1024;
    cim.height = 700;
    const gc = cim.getContext('2d'),
      ol = 1024 / ((iu + 1) * 2),
      M = (u, v) => [512 + u * ol, 350 + v * ol];
    for (let i = 0; i < 22; i++) {
      gc.fillStyle = i % 2 ? '#3d7a34' : '#4a8c3e';
      gc.fillRect((i * 1024) / 22, 0, 1024 / 22 + 1, 700);
    }
    for (let i = 0; i < 16000; i++) {
      gc.fillStyle = `rgba(${R() < 0.5 ? '20,50,15' : '150,190,110'},.10)`;
      gc.fillRect(R() * 1024, R() * 700, 2, 2);
    }
    gc.strokeStyle = '#f6f8f2';
    gc.lineWidth = 1.7;
    const dk = (u, v, w, h) => {
        const [p, q] = M(u, v);
        gc.strokeRect(p, q, w * ol, h * ol);
      },
      da = (u, v, r2, a0 = 0, a1 = 7) => {
        const [p, q] = M(u, v);
        gc.beginPath();
        gc.arc(p, q, r2 * ol, a0, a1);
        gc.stroke();
      };
    dk(-L, -W, L * 2, W * 2);
    gc.beginPath();
    gc.moveTo(...M(0, -W));
    gc.lineTo(...M(0, W));
    gc.stroke();
    da(0, 0, 9.15);
    const s1 = L / 52.5;
    for (const s of [-1, 1]) {
      dk(s > 0 ? L - 16.5 * s1 : -L, -20.16 * s1, 16.5 * s1, 40.3 * s1);
      dk(s > 0 ? L - 5.5 * s1 : -L, -9.16 * s1, 5.5 * s1, 18.3 * s1);
      da(s * (L - 11 * s1), 0, 9.15 * s1, s > 0 ? 2.22 : -0.92, s > 0 ? 4.06 : 0.92);
    }
    const ct = new T.CanvasTexture(cim);
    ct.colorSpace = T.SRGBColorSpace;
    ct.anisotropy = 8;
    const gm = new T.Mesh(new T.PlaneGeometry((iu + 1) * 2, (iv + 1) * 2).rotateX(-PI / 2), new T.MeshStandardMaterial({ map: ct, roughness: 0.95 }));
    gm.position.set(x, y0 + 0.015, z);
    gm.rotation.y = -r;
    gm.receiveShadow = true;
    e.g.add(gm);
    for (const s of [-1, 1]) this.kale(K, ...kn(s * L, 0), y0, Math.atan2(-s * cx, -s * cz), 3.66, 2.44);
    if (!kuc)
      for (const s of [-1, 1]) {
        const p = kn(s * 14, -iv + 1.5);
        K.yer(p[0], y0, p[1], Math.atan2(-cz, cx));
        K.mal('#9fc0cf', 0.05, 0.3).kutu(0, 2, -0.4, 9, 0.1, 2.2);
        K.mal(rk[0], 0.6);
        for (let i = 0; i < 9; i++) {
          K.kutu(-4 + i, 0.5, 0, 0.6, 0.15, 0.5, 0.04);
          K.kutu(-4 + i, 0.95, -0.25, 0.6, 0.8, 0.12, 0.04);
        }
        K.donusum();
      }
    const mm = this.mesh(K);
    e.g.add(mm);
    const yz = this.yazi(ad || 'STADYUM', 34, 5, null, '#f4f1ea', true);
    const yp = kn(OU * 0.72, 0);
    void yp;
    for (const s of [-1, 1]) {
      const m = s > 0 ? yz : yz.clone(),
        p = kn(s * (OU + 1.2), 0);
      m.position.set(p[0], y0 + (kuc ? 8 : 24), p[1]);
      m.rotation.y = Math.atan2(s * cx, s * cz);
      if (kuc) m.scale.setScalar(0.5);
      e.g.add(m);
    }
    e.et = (X, Z) => {
      const [u, v] = yr(X, Z),
        P = this.o.oy;
      if (Math.abs(v) < 6 && Math.abs(u) > OU - 2 && Math.abs(u) < OU + 7) return { yazi: 'Stadyuma gir', f: () => this.stadGiris() };
      void P;
      return null;
    };
    e.kn = kn;
    e.iu = iu;
    e.L = L;
    e.W = W;
    this.antrenman(e, kn, L, W, y0, rk, kuc);
    e.gc = [x, z, y0, HX];
    e.ks = [];
  }
  stadGiris() {
    const e = this.l.filter(q => q.tur === 'stad').sort((a, b) => a.u - b.u)[0];
    if (!e) return;
    if (!e.ac) {
      this.guncelle(0.5, true);
    }
    const p = e.kn?.(e.L * 0.5, e.W - 2) || [e.x, e.z];
    const P = this.o.oy;
    P.koy(p[0], p[1], Math.atan2(e.x - p[0], e.z - p[1]), e.y0);
    this.o.dis._sn = 0;
  }
  antrenman(e, kn, L, W, y0, rk, kuc) {
    const fr = (k, tur) => {
        k.r1 = [...(tur ? [0.1, 0.55, 0.3] : rk[0]), 1];
        k.r2 = tur ? [0.9, 0.9, 0.9] : rk[1];
        return k;
      },
      F = (u, v, poz = 'dur', t = 0) => {
        const [x, z] = kn(u, v);
        return fr(this.insan(e, 'futbolcu', x, z, R() * 6, poz, { y: y0 }), t);
      },
      don = (k, x, z, dt, h = 7) => {
        const a = Math.atan2(x - k.x, z - k.z);
        k.yon += Math.atan2(Math.sin(a - k.yon), Math.cos(a - k.yon)) * Math.min(1, dt * h);
      },
      git = (k, x, z, v, dt) => {
        const dx = x - k.x,
          dz = z - k.z,
          d = Math.hypot(dx, dz);
        if (d < 0.25) {
          k.poz = 'dur';
          return true;
        }
        const s = Math.min(v, d / dt);
        k.x += (dx / d) * s * dt;
        k.z += (dz / d) * s * dt;
        don(k, x, z, dt);
        k.faz += dt * adimHiz(v);
        k.poz = v > 2.6 ? 'kos' : 'yuru';
        k.y = y0;
        return false;
      };
    // pas çemberi
    const n = 8,
      cu = -L * 0.45,
      cv = W * 0.2,
      A = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * PI * 2,
        k = F(cu + Math.cos(t) * 7, cv + Math.sin(t) * 7);
      A.push(k);
    }
    const O1 = [F(cu, cv + 1, 'kos', 1), F(cu + 1.5, cv - 1, 'kos', 1)],
      b1 = this.top(e);
    [b1.x, b1.z] = kn(cu + 6, cv);
    b1.y = y0 + 0.11;
    let sh = 0,
      bk = 0.8;
    // şut çalışması
    const S1 = Array.from({ length: 5 }, (_, i) => F(L * 0.3 - i * 1.4, -W * 0.1 - i * 0.8)),
      kl = F(L - 0.8, 0, 'gard', 1),
      b2 = this.top(e);
    let si = 0,
      sf = 0,
      st = 0;
    const bas = kn(L - 17, 0);
    [b2.x, b2.z] = bas;
    b2.y = y0 + 0.11;
    // koşu grubu, esneme, hoca
    const J = Array.from({ length: 6 }, (_, i) => {
        const k = F(-L + i * 1.6, -W - 1.5, 'kos');
        k.ks = i * 1.7;
        return k;
      }),
      G = [
        [0, 0],
        [2, 0.6],
        [4, 0],
        [1, 2.2],
        [3, 2.4]
      ].map(([u, v]) => F(-4 + u, W * 0.55 + v, 'esne'));
    for (const k of G) {
      const [x, z] = kn(0, W);
      don(k, x, z, 9);
    }
    const h = this.insan(e, 'erkek3', ...kn(-1, W * 0.55 + 6), Math.atan2(kn(-1, 0)[0] - kn(-1, 9)[0], kn(-1, 0)[1] - kn(-1, 9)[1]), 'konus', { y: y0 });
    h.soz = ['Pas ver, bekleme!', 'Tempo, tempo!', 'Kanatları kullanın!', 'Aferin çocuklar!', 'Şut öncesi başını kaldır!'];
    for (const k of [...A, ...S1]) k.soz = R() < 0.4 ? ['Buraya!', 'Güzel pas!', 'Boştayım!'] : null;
    const cev = 2 * (2 * L + 2 * W + 12);
    void kuc;
    e.gun = dt => {
      if (e.u > 420) return;
      bk -= dt;
      const kd = A[sh];
      this.topAdim(b1, dt, y0);
      const kd2 = Math.hypot(b1.x - kd.x, b1.z - kd.z);
      if (b1.oy > 0) {
      } else if (kd2 < 0.9) {
        if (bk < 0) {
          let j;
          do j = (R() * n) | 0;
          while (j === sh);
          const m = A[j];
          kd.poz = 'sut';
          kd.faz = 0;
          kd.svt = 0.45;
          const u = Math.hypot(m.x - b1.x, m.z - b1.z);
          b1.vx = ((m.x - b1.x) / u) * (6 + u * 0.55);
          b1.vz = ((m.z - b1.z) / u) * (6 + u * 0.55);
          b1.vy = 0.5;
          sh = j;
          bk = 0.7 + R() * 0.5;
          if (e.u < 60) this.o.ses.vurus(0.2);
        } else {
          b1.vx *= 0.8;
          b1.vz *= 0.8;
        }
      } else if (bk < -1.6) {
        git(kd, b1.x, b1.z, 4.5, dt);
      }
      for (const k of A) {
        if (k.is) continue;
        if (k.svt > 0) {
          k.svt -= dt;
          k.faz = 1 - k.svt / 0.45;
          k.poz = 'sut';
        } else if (k !== kd || kd2 < 0.9 || bk > -1.6) {
          k.poz = 'dur';
          don(k, b1.x, b1.z, dt, 5);
        }
      }
      for (const [i, k] of O1.entries()) if (!k.is) git(k, b1.x + (i ? 1.4 : -1), b1.z + (i ? -1 : 1), 3.6, dt);
      this.topAdim(b2, dt, y0);
      st += dt;
      const s = S1[si];
      if (!s.is) {
        if (sf === 0) {
          const p = kn(L - 24, -2);
          if (git(s, p[0], p[1], 3, dt) || st > 9) {
            sf = 1;
            st = 0;
            b2.vx = b2.vz = b2.vy = 0;
            [b2.x, b2.z] = bas;
            b2.y = y0 + 0.11;
          }
        } else if (sf === 1) {
          if (git(s, b2.x, b2.z, 5.4, dt) || Math.hypot(s.x - b2.x, s.z - b2.z) < 0.8) {
            sf = 2;
            st = 0;
            const q = kn(L, (R() - 0.5) * 6.4),
              u = Math.hypot(q[0] - b2.x, q[1] - b2.z),
              v = 19 + R() * 6;
            b2.vx = ((q[0] - b2.x) / u) * v;
            b2.vz = ((q[1] - b2.z) / u) * v;
            b2.vy = 1.5 + R() * 4.2;
            e.yo = R() < 0.5 ? 1 : -1;
            if (e.u < 80) this.o.ses.vurus(0.5);
          }
        } else {
          s.poz = st < 0.5 ? 'sut' : 'dur';
          s.faz = Math.min(1, st / 0.5);
          if (st > 2.6) {
            sf = 3;
            st = 0;
          }
        }
        if (sf === 3) {
          const p = kn(L * 0.3 - 6, -W * 0.1 - 4);
          if (git(s, p[0], p[1], 3.4, dt) || st > 7) {
            si = (si + 1) % S1.length;
            sf = 0;
            st = 0;
          }
        }
      }
      for (const [i, k] of S1.entries())
        if (k !== s && !k.is) {
          const q = (i - si + 5) % 5,
            p = kn(L * 0.3 - q * 1.4, -W * 0.1 - q * 0.8);
          if (git(k, p[0], p[1], 1.6, dt)) don(k, bas[0], bas[1], dt);
        }
      if (!kl.is) {
        if (sf === 2 && st < 0.9) {
          const p = kn(L - 0.8, e.yo * 2.4);
          kl.x += (p[0] - kl.x) * dt * 3;
          kl.z += (p[1] - kl.z) * dt * 3;
          kl.poz = 'zipla';
        } else {
          const p = kn(L - 0.8, 0);
          if (git(kl, p[0], p[1], 2, dt)) {
            kl.poz = 'gard';
            don(kl, bas[0], bas[1], dt);
          }
        }
      }
      for (const k of J) {
        if (k.is) continue;
        k.ks = (k.ks + dt * 3.3) % cev;
        let q = k.ks % (4 * L + 4 * W + 12),
          U1 = L + 1.5,
          V1 = W + 1.5,
          u,
          v;
        const a = 2 * U1,
          b = 2 * V1;
        q %= 2 * a + 2 * b;
        if (q < a) {
          u = -U1 + q;
          v = -V1;
        } else if (q < a + b) {
          u = U1;
          v = -V1 + q - a;
        } else if (q < 2 * a + b) {
          u = U1 - (q - a - b);
          v = V1;
        } else {
          u = -U1;
          v = V1 - (q - 2 * a - b);
        }
        const p = kn(u, v);
        don(k, p[0] + (p[0] - k.x) * 3, p[1] + (p[1] - k.z) * 3, dt, 5);
        k.x = p[0];
        k.z = p[1];
        k.y = y0;
        k.poz = 'kos';
        k.faz += dt * 6.3;
      }
    };
  }
  // --- şantiye
  enYakinSantiye(x, z) {
    let en = null,
      b = 1500;
    for (const e of this.l)
      if (e.tur === 'santiye') {
        const u = Math.hypot(e.x - x, e.z - z);
        if (u < b) {
          b = u;
          en = e;
        }
      }
    return en ? en.sd || this.sanYer(en) : null;
  }
  sanYer(e) {
    const [x0, z0, hx, hz, a] = e.v,
      c = Math.cos(a),
      s = Math.sin(a),
      d = this.o.dis,
      B = this.B;
    let W = Math.min(11, hx - 3.5),
      D2 = Math.min(8, hz - 3),
      x = x0,
      z = z0;
    const bos = (u, v, w, q) => {
      const X = x0 + u * c - v * s,
        Z = z0 + u * s + v * c;
      for (const [i, j] of [
        [0, 0],
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
        [0, 1.5]
      ]) {
        const p = X + i * w * c - j * q * s,
          r = Z + i * w * s + j * q * c;
        if (e.v[7]?.length > 5 && !this.icinde(e.v[7], p, r)) return false;
        const h = B.h(p, r);
        if (d.it(p, r, 3, h + 0.5, h + 3, {}).vur || B.yakin(p, r, 7, k => B.y.s[k] < 11)) return false;
      }
      return !d.it(X, Z, Math.min(w, q), B.h(X, Z) + 0.5, B.h(X, Z) + 3, {}).vur;
    };
    bul: for (const k of [1, 0.75, 0.55])
      for (let r = 0; r < Math.max(hx, hz); r += 5)
        for (let i = 0; i < (r ? 12 : 1); i++) {
          const u = Math.cos(i * 0.5236) * r,
            v = Math.sin(i * 0.5236) * r;
          if (Math.abs(u) > hx || Math.abs(v) > hz) continue;
          const w = Math.max(5, W * k),
            q = Math.max(4.4, D2 * k);
          if (bos(u, v, w, q)) {
            x = x0 + u * c - v * s;
            z = z0 + u * s + v * c;
            W = w;
            D2 = q;
            e.bosYer = true;
            break bul;
          }
        }
    e.x = x;
    e.z = z;
    const kn = (u, v) => [x + u * c - v * s, z + u * s + v * c];
    return { kn, W, D2, a, al: kn(W + 1.6, D2 * 0.5), bi: kn(-W * 0.4, D2 + 1.2), c, s };
  }
  santiye_(e) {
    const Y = (e.sd = this.sanYer(e)),
      { kn, W, D2, a } = Y,
      o = this.o,
      B = this.B;
    if (W < 4 || D2 < 4) return;
    let y0 = -1e9,
      mn = 1e9;
    for (const u of [-1, 0, 1])
      for (const v of [-1, 0, 1]) {
        const h = B.h(...kn(u * W, v * D2));
        y0 = Math.max(y0, h);
        mn = Math.min(mn, h);
      }
    y0 += 0.15;
    const dolu = !e.bosYer;
    if (dolu) return;
    const tn = (e.v[0] * 13.7 + e.v[1]) % 1,
      kat = 3 + Math.abs(Math.floor(e.v[0] * 7) % 5),
      kh = 3.1,
      ry = -a;
    const K = new Kurucu();
    if (!dolu) {
      K.yer(e.x, y0, e.z, ry);
      K.mal('#a9a59c', 0.95);
      K.kutu(0, (mn - y0) / 2 - 0.1, 0, W * 2, y0 - mn + 0.3, D2 * 2);
      const nx = Math.max(2, Math.round(W / 2.4)),
        nz = Math.max(2, Math.round(D2 / 2.4));
      for (let k = 0; k <= kat; k++) {
        const y = k * kh;
        if (k) K.mal('#b3afa6', 0.95).kutu(0, y, 0, W * 2 + 0.5, 0.28, D2 * 2 + 0.5);
        if (k < kat || true)
          for (let i = 0; i <= nx; i++)
            for (let j = 0; j <= nz; j++) {
              const X = -W + 0.3 + (i * (2 * W - 0.6)) / nx,
                Z = -D2 + 0.3 + (j * (2 * D2 - 0.6)) / nz;
              if (k < kat) K.mal('#aaa69d', 0.95).kutu(X, y + kh / 2, Z, 0.42, kh, 0.42);
              else {
                K.mal('#7a4a2c', 0.7, 0.6);
                for (const p of [-0.13, 0.13]) for (const q of [-0.13, 0.13]) K.boru([X + p, y, Z + q], [X + p, y + 1.1, Z + q], 0.012, 0.012, 4);
              }
            }
        if (k < kat - 1)
          for (let i = 0; i < nx; i++) {
            const X = -W + 0.3 + ((i + 0.5) * (2 * W - 0.6)) / nx,
              w = (2 * W - 0.6) / nx - 0.42,
              h = k === 0 ? kh - 0.3 : k === 1 ? kh * (0.3 + (0.6 * ((i * 7 + 3) % 5)) / 5) : i % 3 ? 0 : 1.1;
            if (h > 0.2)
              for (let q = 0; q < h / 0.2; q++)
                for (let r = 0; r < w / 0.4; r++) {
                  if ((i === 1 || i === 2) && k === 0 && q > 3 && q < 10 && r > (w / 0.4) * 0.3 && r < (w / 0.4) * 0.7) continue;
                  K.mal(['#b5613c', '#a9573a', '#bf6b45'][(q * 3 + r * 5) % 3], 0.9).kutu(
                    X - w / 2 + 0.2 + r * 0.4,
                    y + 0.24 + q * 0.2,
                    -D2 + 0.25,
                    0.385,
                    0.185,
                    0.19,
                    0,
                    49
                  );
                }
          }
      }
      const sx = W + 0.9;
      K.mal('#c9a227', 0.5, 0.5);
      for (let i = 0; i <= 5; i++)
        for (const q of [0, 1]) K.boru([-W + i * W * 0.4, 0, D2 + 0.5 + q * 0.9], [-W + i * W * 0.4, Math.min(kat, 4) * 2.1, D2 + 0.5 + q * 0.9], 0.03, 0.03, 6);
      for (let k = 1; k <= Math.min(kat, 4); k++) {
        K.mal('#c9a227', 0.5, 0.5);
        for (const q of [0, 1]) K.boru([-W, k * 2.05 - 0.1, D2 + 0.5 + q * 0.9], [W, k * 2.05 - 0.1, D2 + 0.5 + q * 0.9], 0.025, 0.025, 5);
        K.mal('#a07a4a', 0.9).kutu(0, k * 2.05 - 0.05, D2 + 0.95, W * 2, 0.05, 0.8);
      }
      K.mal('#2f6b3c', 0.95).kutu(-W * 0.5, Math.min(kat, 4) * 1.05, D2 + 1.45, W * 0.95, Math.min(kat, 4) * 2.1, 0.015);
      K.donusum();
      void sx;
      void tn;
      e.d = [];
      const g = (p, q) => e.d.push(...kn(...p), ...kn(...q), y0 + 2.6, y0 - 3, 0);
      g([-W, -D2 + 0.2], [W, -D2 + 0.2]);
      for (const i of [-1, 1])
        for (const j of [-1, 0, 1]) {
          const p = kn(i * (W - 0.3), j * (D2 - 0.3));
          (e.e ||= []).push([p[0], p[1], 0.35]);
        }
      e.zf = (X, Z, yR, h) => {
        const u = (X - e.x) * Y.c + (Z - e.z) * Y.s,
          v = -(X - e.x) * Y.s + (Z - e.z) * Y.c;
        return Math.abs(u) < W + 0.1 && Math.abs(v) < D2 + 0.1 ? Math.max(h, y0) : null;
      };
    }
    const yer = (u, v) => {
        const p = kn(u, v);
        return [p[0], o.dis.zemin(p[0], p[1]), p[1]];
      },
      P = (u, v, f, r = 0) => {
        const q = yer(u, v);
        K.yer(q[0], q[1], q[2], ry + r);
        f();
        K.donusum();
      };
    const al = Y.al,
      ay = o.dis.zemin(al[0], al[1]);
    K.yer(al[0], ay, al[1], ry);
    K.mal('#a07a4a', 0.9).kutu(0, 0.07, 0, 1.3, 0.14, 1.1);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 5; k++) K.mal(['#b5613c', '#a9573a'][(i + j + k) % 2], 0.9).kutu(-0.5 + i * 0.2, 0.24 + k * 0.2, -0.36 + j * 0.36, 0.19, 0.19, 0.34);
    K.donusum();
    (e.e ||= []).push([al[0], al[1], 0.8]);
    P(W + 2.6, -D2 * 0.5, () => {
      K.mal('#c9b27a', 0.98);
      K.torna(
        [
          [2.2, 0],
          [1.5, 0.5],
          [0.7, 1.1],
          [0, 1.35]
        ],
        18
      );
    });
    e.e.push([...kn(W + 2.6, -D2 * 0.5), 1.5]);
    P(-W - 2.8, -D2 * 0.4, () => {
      K.mal('#d8dcde', 0.5, 0.3).kutu(0, 1.3, 0, 2.4, 2.6, 5, 0.03);
      K.mal('#1c4f91', 0.5).kutu(0, 2.3, 0, 2.42, 0.3, 5.02);
      K.mal('#0d1418', 0.1, 0.3).kutu(1.21, 1.5, 1.2, 0.02, 0.9, 1.1);
      K.kutu(1.21, 1, -1, 0.02, 2, 0.9);
    });
    e.e.push([...kn(-W - 2.8, -D2 * 0.4), 1.6]);
    // kule vinç
    const vp = yer(-W - 1.6, D2 + 0.8),
      H = Math.max(24, kat * kh + 14);
    K.yer(vp[0], vp[1], vp[2]);
    K.mal('#b3afa6', 0.95).kutu(0, 0.3, 0, 3, 0.8, 3);
    K.mal('#e8b21c', 0.5, 0.4);
    for (const [p, q] of [
      [-0.7, -0.7],
      [0.7, -0.7],
      [0.7, 0.7],
      [-0.7, 0.7]
    ])
      K.boru([p, 0, q], [p, H, q], 0.09, 0.09, 5);
    for (let y = 0; y < H; y += 1.6)
      for (const [p, q, r, s] of [
        [-0.7, -0.7, 0.7, -0.7],
        [0.7, -0.7, 0.7, 0.7],
        [0.7, 0.7, -0.7, 0.7],
        [-0.7, 0.7, -0.7, -0.7]
      ]) {
        K.boru([p, y, q], [r, y + 1.6, s], 0.04, 0.04, 4);
        K.boru([p, y, q], [r, y, s], 0.04, 0.04, 4);
      }
    K.donusum();
    e.e.push([vp[0], vp[2], 1.5]);
    e.g.add(this.mesh(K));
    const V = new Kurucu(),
      kol = Math.min(30, W * 2 + 12);
    V.mal('#e8b21c', 0.5, 0.4);
    for (let i = -9; i < kol; i += 1.5) {
      V.boru([i, 0, -0.5], [i + 1.5, 0, -0.5], 0.06, 0.06, 4);
      V.boru([i, 0, 0.5], [i + 1.5, 0, 0.5], 0.06, 0.06, 4);
      V.boru([i, 1.1, 0], [i + 1.5, 1.1, 0], 0.06, 0.06, 4);
      V.boru([i, 0, -0.5], [i + 0.75, 1.1, 0], 0.035, 0.035, 4);
      V.boru([i + 0.75, 1.1, 0], [i + 1.5, 0, 0.5], 0.035, 0.035, 4);
    }
    V.kutu(0, 2.6, 0, 0.4, 4, 0.4);
    V.mal('#6b6f72', 0.4, 0.6);
    V.boru([0, 4.5, 0], [kol * 0.7, 1.1, 0], 0.03, 0.03, 4);
    V.boru([0, 4.5, 0], [-8, 1.1, 0], 0.03, 0.03, 4);
    V.mal('#9a968c', 0.95).kutu(-8, -0.6, 0, 2, 1.8, 1.2);
    V.mal('#dfe3e5', 0.3, 0.2).kutu(1.1, -0.8, 1, 1.4, 1.7, 1.3, 0.05);
    V.mal('#22262a', 0.5, 0.7).boru([kol * 0.6, 0, 0], [kol * 0.6, -9, 0], 0.025, 0.025, 4);
    V.mal('#b3afa6', 0.9).kutu(kol * 0.6, -9.6, 0, 2.4, 0.5, 1.2);
    const vm = this.mesh(V);
    vm.position.set(vp[0], vp[1] + H, vp[2]);
    e.g.add(vm);
    // ustalar
    const U1 = (u, v, tip, poz, ek, yn = 0, ow = {}) => {
        const p = yer(u, v),
          k = this.insan(e, tip, p[0], p[2], ry + yn, poz, { y: p[1], ek, ...ow });
        return k;
      },
      b = 'baret';
    const SZ = [
      'Harcı koyu yap, akıyor bu',
      'Tuğla gelsin ustam!',
      'Dikkat, vinç dönüyor!',
      'Çay molası ne zaman?',
      'Teraziyi ver bakayım',
      'Kalıbı yarın sökeriz',
      'Mazot bitti, haber ver',
      'Demir eksik geldi yine',
      'Eyvallah ustam'
    ];
    const d1 = U1(-W * 0.4, D2 + 2.1, 'usta1', 'mala', ['mala', b], PI);
    d1.soz = SZ;
    U1(W * 0.2, -D2 - 0.7, 'usta2', 'mala', ['mala', b, 'yelek'], 0).soz = SZ;
    U1(W + 1.2, -D2 * 0.5 + 1.4, 'usta2', 'kurek', ['kurek', b], PI * 0.7).soz = SZ;
    U1(W * 0.6, D2 + 2.4, 'usta1', 'cekic', ['cekic', b, 'yelek'], PI);
    const ky = U1(0, D2 + 3.6, 'usta2', 'kaynak', ['baretk'], 0.4);
    e.ky = ky;
    const ts = U1(W + 1, D2 * 0.6, 'usta1', 'tasi', ['tugla', b], 0);
    ts.yp = 'tasi';
    ts.rota = [
      [
        ...kn(-W * 0.3, D2 + 3),
        'dur',
        1.4,
        undefined,
        k => {
          k.ek = [b];
          k.yp = null;
        }
      ],
      [
        ...kn(W + 1.6, D2 * 0.5 + 1.2),
        'cekic',
        2,
        undefined,
        k => {
          k.ek = ['tugla', b];
          k.yp = 'tasi';
        }
      ]
    ];
    ts.soz = ['Ağır bunlar abi', 'Yol verin!'];
    for (let i = 0; i < 3; i++) {
      const t = (i / 3) * PI * 2,
        u = -W - 2.6 + Math.cos(t) * 0.95,
        v = D2 * 0.45 + 2 + Math.sin(t) * 0.95,
        p = yer(u, v),
        k = this.insan(e, i ? 'usta2' : 'usta1', p[0], p[2], Math.atan2(kn(-W - 2.6, D2 * 0.45 + 2)[0] - p[0], kn(-W - 2.6, D2 * 0.45 + 2)[1] - p[2]), 'cay', {
          y: p[1],
          ek: ['cay']
        });
      k.soz = ['Çaylar demli olmuş', 'Akşama maç var', 'Yevmiyeler ne zaman?'];
      const Z = new Kurucu();
      Z.mal('#8a5a34', 0.9).kutu(p[0], p[1] + 0.2, p[2], 0.4, 0.4, 0.4, 0.02);
      e.g.add(this.mesh(Z));
    }
    const fo = U1(W * 0.8, D2 + 5, 'erkek3', 'konus', ['baretk'], PI);
    fo.soz = ['Bu hafta kat atılacak', 'Projeye bakın önce', 'İş güvenliği önemli, baretler takılsın!'];
    this.arac(e, 'kamyon', ...kn(W * 0.2, D2 + 9), ry + PI / 2);
    const tb = this.yazi('ŞANTİYE SAHASI\nBARET TAKMAK ZORUNLUDUR', 3, 1.3, '#f5b81c', '#111', false),
      tp = yer(W * 0.9, D2 + 6.4);
    tb.position.set(tp[0], tp[1] + 1.7, tp[2]);
    tb.rotation.y = ry;
    e.g.add(tb);
    const kv = (this.kv ||= new T.PointLight(0xbfdcff, 0, 9, 1.6));
    e.gun = (dt, t) => {
      vm.rotation.y = Math.sin(t * 0.07 + e.x) * 2.2;
      if (e.u < 60 && this.o.ayar.kalite !== 'dusuk') {
        const q = Math.sin(t * 1.3) > -0.2;
        if (!kv.parent) this.o.sahne.add(kv);
        kv.position.set(ky.x + Math.sin(ky.yon) * 0.5, ky.y + 0.45, ky.z + Math.cos(ky.yon) * 0.5);
        kv.intensity = q ? 6 + R() * 26 : 0;
        if (q && R() < dt * 9 && e.u < 30) this.o.ses.darbe(0.09, 5200, 0.03, 'highpass');
        if (R() < dt * 0.9 && e.u < 45) this.o.ses.vurus(0.3);
      } else if (kv.parent && e.u < 100) kv.intensity = 0;
    };
  }
  // --- havalimanı apronu
  apron(B, ek) {
    const P = (B.y.m.pist || []).filter(p => p[0] === 'runway' && p[2].length >= 4);
    this.pist = P.map(p => {
      const q = p[2],
        n = q.length;
      return { a: [q[0], q[1]], b: [q[n - 2], q[n - 1]], w: p[1], L: Math.hypot(q[n - 2] - q[0], q[n - 1] - q[1]) };
    })
      .filter(p => p.L > 900)
      .sort((a, b) => b.L - a.L);
    if (!P.length) return;
    const T_ = YERLER.find(y => y.bolge === B.ad && y.grup === 'Havalimanları'),
      [tx, tz] = T_ ? this.o.yerXZ(T_) : [0, 0];
    let n = 0;
    const K = [];
    for (let r = 80; r < 1500 && n < 12; r += 34)
      for (let i = 0; i < 22 && n < 12; i++) {
        const a = (i / 22) * PI * 2 + r,
          x = tx + Math.cos(a) * r,
          z = tz + Math.sin(a) * r;
        let ok = true;
        for (let q = 0; q < 8 && ok; q++) if (B.tur(x + Math.cos(q * 0.785) * 24, z + Math.sin(q * 0.785) * 24) !== 8) ok = false;
        if (!ok || K.some(q => Math.hypot(q[0] - x, q[1] - z) < 62) || B.yakin(x, z, 24, e => B.y.s[e] <= 7)) continue;
        let pi = false;
        for (const p of this.pist) {
          const dx = p.b[0] - p.a[0],
            dz = p.b[1] - p.a[1],
            t = S(((x - p.a[0]) * dx + (z - p.a[1]) * dz) / (p.L * p.L), 0, 1);
          if (Math.hypot(x - p.a[0] - dx * t, z - p.a[1] - dz * t) < 90) pi = true;
        }
        if (pi) continue;
        K.push([x, z]);
        ek(n === 1 ? 'kucukucak' : 'ucak', x, z, 900, Math.atan2(tx - x, tz - z));
        n++;
      }
    for (const p of this.pist.slice(0, 2)) {
      const dx = (p.b[0] - p.a[0]) / p.L,
        dz = (p.b[1] - p.a[1]) / p.L;
      ek('kucukucak', p.a[0] + dx * 60, p.a[1] + dz * 60, 900, Math.atan2(dx, dz));
    }
  }
  ucak_(e) {
    const o = this.o,
      h = (e.h = new HavaArac('yolcu', o.filo, o.sahne, e.x, o.dis.zemin(e.x, e.z), e.z, e.v));
    o.hava.push(h);
    if (o.dis.it(e.x, e.z, 14, h.y + 1, h.y + 6, {}).vur) {
      h.sil();
      o.hava.pop();
      e.h = null;
    } else
      for (let i = 0; i < 3; i++) {
        const p = h.dunya(4 + i * 1.6, 9 + i * 2);
        this.insan(e, 'usta2', p[0], p[1], R() * 6, sec(['konus', 'dur', 'mala']), { ek: ['yelek', 'baretk'] }).soz = ['Bagajlar yüklendi', 'Körük hazır mı?'];
      }
  }
  kucukucak_(e) {
    const o = this.o,
      h = (e.h = new HavaArac('pervane', o.filo, o.sahne, e.x, o.dis.zemin(e.x, e.z), e.z, e.v));
    o.hava.push(h);
  }
  ucus(dt) {
    const p = this.pist?.[0];
    if (!p || this.o.icte) return;
    if (!this.jet) {
      const g = HavaArac.ucakGor(this.o.filo);
      g.rotation.order = 'YXZ';
      this.o.sahne.add(g);
      this.jet = { g, t: 0 };
    }
    const j = this.jet;
    j.t += dt;
    const T1 = 95,
      t = j.t % (T1 * 2),
      dx = (p.b[0] - p.a[0]) / p.L,
      dz = (p.b[1] - p.a[1]) / p.L,
      y0 = this.B.h(p.a[0], p.a[1]),
      inis = t < T1;
    let s, y, eg;
    if (inis) {
      const u = t / T1,
        s0 = -4200;
      s = u < 0.6 ? s0 + (350 - s0) * (u / 0.6) : 350 + (p.L * 0.62 - 350) * (1 - (1 - (u - 0.6) / 0.4) ** 2);
      y = u < 0.6 ? y0 + 230 * (1 - u / 0.6) : y0;
      eg = u < 0.6 ? -0.03 : 0;
    } else {
      const u = (t - T1) / T1;
      s = u < 0.4 ? p.L * 0.1 + p.L * 0.5 * (u / 0.4) ** 2 : p.L * 0.6 + (u - 0.4) * 7600;
      y = u < 0.4 ? y0 : y0 + (u - 0.4) ** 1.3 * 1100;
      eg = u < 0.36 ? 0 : -0.2;
    }
    j.g.position.set(p.a[0] + dx * s, Math.max(y, y0), p.a[1] + dz * s);
    j.g.rotation.set(eg, Math.atan2(dx, dz), 0);
    const P = this.o.oy;
    j.g.visible = Math.hypot(P.x - j.g.position.x, P.z - j.g.position.z) < 6000;
    if (j.g.visible && Math.hypot(P.x - j.g.position.x, P.z - j.g.position.z, P.y - y) < 420 && R() < dt * 6) this.o.ses.darbe(0.8, 380, 0.1, 'bandpass');
  }
  pistHaz(B, ek) {
    let e = -1,
      b = 0;
    for (let i = 0; i < B.E; i++)
      if (B.y.s[i] === 14 && B.uz[i] > b) {
        b = B.uz[i];
        e = i;
      }
    if (e < 0) return;
    const p = B.konum(e, B.uz[e] * 0.4, {});
    this.pb = p;
    ek('yaris', p.x, p.z, 420, p);
  }
  pistGiris() {
    const p = this.pb;
    if (p) this.o.oy.koy(p.x - p.dz * 7, p.z + p.dx * 7, Math.atan2(p.dx, p.dz));
  }
  yaris_(e) {
    const p = e.v,
      ry = Math.atan2(p.dx, p.dz),
      kn = (a, b) => [p.x - p.dz * a + p.dx * b, p.z + p.dx * a + p.dz * b];
    ['spor', 'spor', 'luks', 'spor'].forEach((t, i) => this.arac(e, t, ...kn(i % 2 ? 2 : -2, -6 - i * 7), ry));
    const y = this.o.dis.zemin(p.x, p.z),
      K = new Kurucu();
    K.yer(p.x, y, p.z, ry);
    for (let i = 0; i < 18; i++) for (let j = 0; j < 3; j++) K.mal((i + j) % 2 ? '#f4f4f2' : '#15171a', 0.7).kutu(-8.5 + i, 0.07, j * 0.8, 1, 0.02, 0.8, 0, 4);
    K.mal('#3a3f44', 0.4, 0.6);
    for (const s of [-9.6, 9.6]) K.kutu(s, 3.2, 0, 0.5, 6.4, 0.5);
    K.kutu(0, 6.2, 0, 19.6, 1.1, 0.6);
    e.g.add(this.mesh(K));
    for (const s of [1, -1]) {
      const m = this.yazi('İSTANBUL PARK  ·  START', 17, 1, '#c8262a', '#fff', true);
      m.position.set(p.x + p.dx * 0.32 * s, y + 6.2, p.z + p.dz * 0.32 * s);
      m.rotation.y = ry + (s > 0 ? 0 : PI);
      e.g.add(m);
    }
    let t = 0,
      ac = false,
      uz = false;
    this.eniyi ??= 0;
    e.gun = dt => {
      const P = this.o.oy;
      if (!P.arac || P.arac.hava || this.o.eko.is) {
        if (ac) {
          ac = false;
          this.o.ui.gorev('', '');
        }
        return;
      }
      const u = Math.hypot(P.x - p.x, P.z - p.z);
      if (u > 120) uz = true;
      if (u < 11 && P.hizi > 4 && (!ac || uz)) {
        if (ac && t > 25) {
          const yn = !this.eniyi || t < this.eniyi;
          if (yn) this.eniyi = t;
          this.o.ui.bildir(`Tur zamanı ${sure(t)}${yn ? ' — en iyi tur!' : ''}`, 'iyi');
          this.o.eko.ekle(yn ? 5000 : 1500, 'Pist ödülü');
        }
        ac = true;
        uz = false;
        t = 0;
      }
      if (ac) {
        t += dt;
        this.o.ui.gorev('İstanbul Park', `Tur: ${sure(t)}${this.eniyi ? ` · En iyi ${sure(this.eniyi)}` : ''}`);
      }
    };
  }
  // --- raylı sistem: yakındaki yüzey hattında giden tren
  trenHaz() {
    const o = this.o,
      B = this.B,
      P = o.oy,
      r = this.tr;
    if (r) {
      let b = 1e9;
      for (const q of r.y) b = Math.min(b, Math.hypot(q[0] - P.x, q[1] - P.z));
      if (b > 700) {
        o.sahne.remove(r.g);
        this.tr = null;
      }
      return;
    }
    const k = B.yakin(P.x, P.z, 330, e => B.y.s[e] === 13 && B.uz[e] > 15);
    if (!k) return;
    const izle = (e, ters) => {
      const L = [];
      let u = 0,
        g = new Set([k.e]);
      while (u < 1900) {
        const p = B.nokta(e);
        for (let i = 0; i < p.n; i++) {
          const j = ters ? p.n - 1 - i : i;
          L.push([p.X[j], p.Z[j], p.yuk ? p.Y[j] : B.h(p.X[j], p.Z[j])]);
        }
        u += p.L;
        const v = ters ? B.y.na[e] : B.y.nb[e],
          a = L[L.length - 2],
          b = L[L.length - 1],
          dx = b[0] - a[0],
          dz = b[1] - a[1],
          l = Math.hypot(dx, dz) || 1;
        let en = null,
          bs = 0.6;
        for (let q = B.dg[v]; q < B.dg[v + 1]; q++) {
          const w = B.dk[q],
            f = w >> 1,
            t = w & 1;
          if (B.y.s[f] !== 13 || g.has(f)) continue;
          const z = B.nokta(f),
            i0 = t ? z.n - 1 : 0,
            i1 = t ? z.n - 2 : 1,
            ex = z.X[i1] - z.X[i0],
            ez = z.Z[i1] - z.Z[i0],
            co = (ex * dx + ez * dz) / (Math.hypot(ex, ez) * l || 1);
          if (co > bs) {
            bs = co;
            en = [f, t];
          }
        }
        if (!en) break;
        g.add(en[0]);
        [e, ters] = en;
      }
      return L;
    };
    const Y = [...izle(k.e, 1).slice(1).reverse(), ...izle(k.e, 0)].filter((q, i, a) => !i || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 0.3);
    if (Y.length < 3) return;
    const St = [0];
    for (let i = 1; i < Y.length; i++) St.push(St[i - 1] + Math.hypot(Y[i][0] - Y[i - 1][0], Y[i][1] - Y[i - 1][1]));
    if (St[St.length - 1] < 220) return;
    const tram = B.ad === 'tarihi' || (B.ad === 'kadikoy' && B.y.w[k.e] < 16),
      g = new T.Group(),
      V = [],
      n = tram ? 4 : 5,
      vl = tram ? 8.4 : 21;
    for (let i = 0; i < n; i++) {
      const m = this.vagon(tram, i === 0, i === n - 1, vl);
      g.add(m);
      V.push(m);
    }
    o.sahne.add(g);
    this.tr = { g, V, y: Y, s: St, L: St[St.length - 1], t: St[St.length - 1] * R() * 0.6, vl, v: tram ? 8 : 19, dur: 0 };
  }
  vagon(tram, on, ar, L) {
    const K = new Kurucu(),
      r = tram ? '#c8262a' : '#e9ecee',
      w = tram ? 2.5 : 3;
    K.mal('#1c1f22', 0.7).kutu(0, 0.45, 0, w * 0.8, 0.5, L * 0.9);
    K.mal(r, 0.3, 0.2).kutu(0, 1.25, 0, w, 1.2, L - 0.25, 0.08);
    K.mal('#0d1418', 0.06, 0.4).kutu(0, 2.3, 0, w - 0.04, 1.05, L - 0.3, 0.05);
    K.mal(tram ? '#f2f2f0' : '#e9ecee', 0.35, 0.3).kutu(0, 3.1, 0, w, 0.65, L - 0.25, 0.14);
    K.mal(tram ? '#f2f2f0' : '#1c6fa8', 0.35).kutu(0, 1.0, 0, w + 0.02, 0.22, L - 0.4);
    K.mal('#cfd4d6', 0.35, 0.4);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) K.kutu((s * w) / 2, 1.9, -L / 2 + (L * (i + 0.5)) / 4, 0.03, 2.2, 1.35);
    K.mal('#ffeccb', 0.5, 0, 3.4).kutu(0, 2.65, 0, w * 0.9, 0.06, L - 1);
    K.mal('#3a3f44', 0.5, 0.6).kutu(0, 3.6, 0, w * 0.5, 0.3, L * 0.35, 0.05);
    for (const [t, s] of [
      [on, 1],
      [ar, -1]
    ])
      if (t) {
        K.mal('#0d1418', 0.05, 0.4).kutu(0, 2.2, s * (L / 2 - 0.1), w * 0.86, 1.2, 0.12, 0.03);
        K.mal('#fff3d8', 0.3, 0, 5);
        for (const a of [-1, 1]) K.kutu(a * w * 0.33, 1.05, s * (L / 2 - 0.08), 0.35, 0.16, 0.1);
      }
    K.mal('#2b2e31', 0.5, 0.8);
    for (const z of [-L * 0.32, L * 0.32]) for (const s of [-1, 1]) K.boru([s * 0.72, 0.42, z - 0.06], [s * 0.78, 0.42, z + 0.0], 0.4, 0.4, 12);
    return this.mesh(K);
  }
  tren(dt) {
    const r = this.tr;
    if (!r) return;
    if (r.dur > 0) r.dur -= dt;
    else {
      r.h = (r.h || 0) + (r.v - (r.h || 0)) * dt * 0.4;
      r.t += r.h * dt;
    }
    const top = r.vl * r.V.length;
    if (r.t > r.L + top) {
      r.t = 0;
      r.dur = 6 + R() * 14;
      r.h = r.v;
    }
    const P = this.o.oy;
    let b = 1e9;
    r.V.forEach((m, i) => {
      const c = r.t - i * r.vl - r.vl / 2,
        p = this.ny(r, c + r.vl * 0.32),
        q = this.ny(r, c - r.vl * 0.32);
      m.visible = !!(p && q);
      if (!m.visible) return;
      const x = (p[0] + q[0]) / 2,
        z = (p[1] + q[1]) / 2,
        y = (p[2] + q[2]) / 2 + 0.12,
        dx = p[0] - q[0],
        dz = p[1] - q[1],
        l = Math.hypot(dx, dz) || 1;
      m.position.set(x, y, z);
      m.rotation.order = 'YXZ';
      m.rotation.set(-Math.atan2(p[2] - q[2], l), Math.atan2(dx, dz), 0);
      const a = P.x - x,
        e = P.z - z,
        f = (a * dx + e * dz) / l,
        g = (a * dz - e * dx) / l;
      b = Math.min(b, Math.hypot(a, e));
      if (Math.abs(g) < 1.75 && Math.abs(f) < r.vl / 2 + 0.3 && Math.abs(P.y - y) < 2.5 && this.o.basladi && !this.o.icte) {
        const s = Math.sign(g) || 1;
        if (P.arac && !P.arac.hava && P.F) {
          P.F.p[0] += (dz / l) * s * 0.35;
          P.F.p[2] -= (dx / l) * s * 0.35;
          P.F.v[0] = (dx / l) * r.h * 0.6 + (dz / l) * s * 5;
          P.F.v[2] = (dz / l) * r.h * 0.6 - (dx / l) * s * 5;
          if (!r.vk) {
            r.vk = 1;
            P.arac.hasar = Math.min(100, P.arac.hasar + 45);
            P.hasarAl(28, 'tren');
            this.o.ses.carpma(1);
            setTimeout(() => (r.vk = 0), 1500);
          }
        } else if (!P.arac) {
          P.x += (dz / l) * s * 0.5;
          P.z -= (dx / l) * s * 0.5;
          if (!r.vk && r.h > 2) {
            r.vk = 1;
            P.hasarAl(60, 'tren');
            setTimeout(() => (r.vk = 0), 1500);
          }
        }
      }
    });
    if (b < 120 && R() < dt * 7) this.o.ses.darbe(0.35, 300, 0.16 * (1 - b / 130) * Math.min(1, r.h / 6));
  }
  ny(r, s) {
    if (s < 0 || s > r.L) return null;
    const S1 = r.s;
    let a = 0,
      b = S1.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      S1[m] <= s ? (a = m) : (b = m);
    }
    const t = (s - S1[a]) / (S1[b] - S1[a] || 1),
      p = r.y[a],
      q = r.y[b];
    return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  }
  isikYolla(p, K) {
    for (const e of this.l)
      if (e.ac && e.gc && e.u < 500) {
        const [x, z, y, h] = e.gc;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * PI * 2;
          p.isikEkle(x + Math.cos(a) * h * 0.5, y + 30, z + Math.sin(a) * h * 0.5, 95, 1, 0.98, 0.92, 26);
        }
      } else if (e.ac && e.tur === 'benzin' && e.u < 90) p.isikEkle(e.x, this.B.h(e.x, e.z) + 4.4, e.z, 13, 1, 0.96, 0.88, 16);
    void K;
  }
}
const sure = t => `${(t / 60) | 0}:${String((t % 60).toFixed(2)).padStart(5, '0')}`;
function tank(K) {
  K.mal('#4b5236', 0.85);
  K.kutu(0, 0.95, 0, 2.6, 0.7, 6.4, 0.12);
  K.kutu(0, 1.35, -0.4, 2.9, 0.35, 5.6, 0.1);
  K.mal('#2a2c26', 0.9);
  for (const s of [-1, 1]) {
    K.kutu(s * 1.45, 0.55, 0, 0.6, 1.0, 6.6, 0.25);
    K.mal('#3b402c', 0.8);
    for (let i = 0; i < 7; i++) K.boru([s * 1.72, 0.5, -2.6 + i * 0.87], [s * 1.8, 0.5, -2.6 + i * 0.87], 0.36, 0.36, 14);
    K.mal('#4b5236', 0.85).kutu(s * 1.5, 1.2, 0, 0.75, 0.08, 6.5);
    K.mal('#2a2c26', 0.9);
  }
  K.mal('#525a3c', 0.85);
  K.kutu(0, 1.95, 0.1, 2.3, 0.75, 3.1, 0.22);
  K.boru([0, 1.95, 1.5], [0, 2.05, 6.2], 0.11, 0.08, 12);
  K.boru([0, 1.98, 3.2], [0, 2.0, 3.9], 0.15, 0.15, 12);
  K.mal('#2a2c26', 0.7).boru([0.5, 2.3, -0.1], [0.5, 2.5, -0.1], 0.35, 0.33, 14);
  K.donusum();
}
