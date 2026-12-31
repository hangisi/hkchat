// Oyuncu: yaya hareketi, kavga, araca binme/inme, kameralar (takip, kaput, iç, sinematik 85mm)
import * as T from '../vendor/three/three.module.js';
import { AracFizik } from './fizik.js';
import { adimHiz } from './insan.js';
const S = (x, a, b) => (x < a ? a : x > b ? b : x),
  D = 6.28318530718,
  aci = a => a - Math.round(a / D) * D;
export class Oyuncu {
  constructor(o) {
    this.o = o;
    this.k = null;
    this.x = this.y = this.z = 0;
    this.vy = 0;
    this.vx = this.vz = 0;
    this.yon = 0;
    this.ky = 0;
    this.ke = 0.12;
    this.kd = 3.6;
    this.arac = null;
    this.F = null;
    this.kam = 0;
    this.can = 100;
    this.yer = true;
    this.sal = 0;
    this.faz = 0;
    this.poz = 'dur';
    this.vs = 0;
    this.gec = null;
    this.kp = new T.Vector3();
    this.kh = new T.Vector3();
    this.kfov = 62;
    this.sars = 0;
    this.bos = 9;
    this.nefes = 100;
    this.oturma = null;
    this.tel = false;
    this._o = {};
  }
  kur() {
    this.k = this.o.insan.ekle('oyuncu', { x: this.x, y: this.y, z: this.z, gec: 14 });
    this.k.oyuncu = true;
  }
  koy(x, z, yon = 0, y) {
    this.x = x;
    this.z = z;
    this.y = y ?? this.o.d.zemin(x, z);
    this.yon = yon;
    this.ky = yon;
    this.ke = 0.12;
    this.vy = 0;
    this.yer = true;
    this.sert = true;
    this.oturma = null;
    if (this.arac) this.birak();
  }
  birak() {
    if (!this.arac) return;
    const a = this.arac;
    if (!a.hava) {
      a.mod = 'garaj';
      a.hiz = 0;
      a.durum[0] = 0;
      a.vx = a.vz = 0;
      a.serbest = 0;
    }
    this.arac = null;
    this.F = null;
    this.k.gizli = false;
    this.k.yer = true;
    this.k.eg = 0;
  }
  get yonu() {
    return this.arac ? this.arac.yon : this.yon;
  }
  get hizi() {
    return this.arac ? Math.abs(this.arac.hiz) : Math.hypot(this.vx, this.vz);
  }
  odak() {
    return { x: this.x, y: this.y, z: this.z, arac: this.arac, hiz: this.hizi, oyuncu: true };
  }
  // en yakın binilebilir araç
  yakinArac(R = 3.2) {
    let en = null,
      b = R;
    for (const t of [...this.o.filo.l, ...this.o.hava]) {
      if (t.gizli || t.silindi) continue;
      const [l, f] = t.yerel(this.x, this.z),
        hw = (t.m.W || 2) / 2,
        hl = ((t.m.L || 5) / 2) * (t.hava && !t.heli && t.tip === 'yolcu' ? 0.8 : 1),
        d = Math.hypot(Math.max(0, Math.abs(l) - hw), Math.max(0, Math.abs(f) - hl));
      if (d < b && Math.abs(t.y - this.y) < 3) {
        b = d;
        en = t;
      }
    }
    return en;
  }
  bin(t) {
    if (this.gec || this.arac) return;
    const sr = t.surucu && t.mod === 'trafik';
    if (sr && Math.abs(t.hiz) > 5) {
      this.o.ui.bildir('Araç çok hızlı, durmasını bekle');
      return;
    }
    this.o.trafik.cal(t);
    t.hiz = 0;
    t.serbest = 0;
    t.kaza = 0;
    if (t.durum) {
      t.durum[2] = 0;
      t.durum[3] = 0;
    }
    if (sr) this.o.surucuIndir(t);
    t.surucu = false;
    const s = t.hava ? t.m.W / 2 + 0.5 : t.m.W / 2 + 0.35;
    const f = t.hava ? t.m.goz?.[2] || 1 : t.m.otur[2];
    const [l] = t.yerel(this.x, this.z);
    const y = t.m.moto ? Math.sign(l) || 1 : t.hava ? Math.sign(l) || 1 : 1;
    const [kx, kz] = t.dunya(s * y, f);
    this.gec = { t, a: 0, tur: 'bin', kx, kz, yan: y, x: this.x, z: this.z, y: this.y };
    this.o.ses?.kapi();
    t.kapali = true;
    if (!t.hava) {
      this.o.polis?.calinti?.(t, sr);
    }
  }
  in() {
    const t = this.arac;
    if (!t || this.gec) return;
    if (Math.abs(t.hiz) > (t.hava ? 6 : 9) || (t.hava && t.y - this.o.d.zemin(t.x, t.z, t.y + 1) > 3)) {
      this.o.ui.bildir(t.hava ? 'Önce yere in' : 'Önce yavaşla');
      return;
    }
    const s = (t.m.W || 2) / 2 + 0.55,
      f = t.hava ? t.m.goz?.[2] || 1 : t.m.otur[2];
    let en = null;
    for (const y of t.tip === 'otobus' ? [-1, 1] : [1, -1])
      for (const g of [f, f - 1.4, 0, -(t.m.L / 2 + 0.6), t.m.L / 2 + 0.7]) {
        const u = Math.abs(g) > t.m.L / 2 ? 0 : s * y,
          [x, z] = t.dunya(u, g),
          o = this.o.d.it(x, z, 0.3, t.y + 0.2, t.y + 1.7, {});
        if (!o.vur || Math.hypot(o.x - x, o.z - z) < 0.25) {
          en = [o.x, o.z];
          break;
        }
        if (en) break;
      }
    en ||= t.dunya(s, f);
    this.birak();
    t.gecZ = 0;
    const [bx, bz] = t.dunya(t.hava ? 0 : t.m.otur[0], f);
    this.gec = { t, a: 0, tur: 'in', kx: en[0], kz: en[1], x: bx, z: bz, y: t.y };
    this.x = en[0];
    this.z = en[1];
    this.y = this.o.d.zemin(this.x, this.z, t.y + 1.2);
    this.yon = t.yon;
    this.o.ses?.kapi();
    this.vx = this.vz = this.vy = 0;
    if (!t.hava) ((t.mod = t.sahip ? 'garaj' : 'park'), (t.durum[0] = t.durum[2] = 0));
  }
  aracaOtur(t) {
    this.arac = t;
    if (!t.hava) {
      t.mod = 'oyuncu';
      this.F = new AracFizik(t, this.o.d, this.o.filo);
      this.F.otomatik = this.o.ayar.otomatik !== false;
    }
    this.ky = t.yon;
    this.ke = 0.16;
    this.bos = 9;
    this.o.ui.aracBilgi?.(t);
  }
  vur(tur) {
    if (this.arac || this.gec || this.vs > 0 || this.oturma) return;
    this.vs = 0.42;
    this.vd = false;
    this.dov = 4;
    const y = (this.vy0 = tur || ((this.sira = ((this.sira || 0) + 1) % 3), ['yumrukR', 'yumrukL', 'yumrukR'][this.sira]));
    this.poz = y;
  }
  hasarAl(h, n) {
    this.can = Math.max(0, this.can - h);
    this.kizil = Math.min(1, (this.kizil || 0) + h / 30);
    this.sonH = 0;
    this.o.ses?.vurus(0.6);
    if (this.can <= 0) this.o.oldu?.(n);
  }
  guncelle(dt, g, fr) {
    const o = this.o,
      d = o.d,
      k = this.k;
    this.kizil = Math.max(0, (this.kizil || 0) - dt * 0.6);
    this.sonH = (this.sonH || 0) + dt;
    if (this.sonH > 8 && this.can < 100) this.can = Math.min(100, this.can + dt * 2);
    this.sars = Math.max(0, this.sars - dt * 2.4);
    const dok = fr[0] || fr[1];
    this.bos = dok ? 0 : this.bos + dt;
    const hs = 0.0023;
    this.ky = aci(this.ky - fr[0] * hs);
    this.ke = S(this.ke + fr[1] * hs, -0.75, 1.25);
    if (fr[2]) this.kd = S(this.kd * (1 + fr[2] * 0.1), 1.6, 9);
    if (this.gec) {
      const q = this.gec,
        t = q.t;
      q.a += dt / 0.85;
      const u = Math.min(1, q.a),
        b = u * u * (3 - 2 * u);
      k.yer = true;
      k.gizli = false;
      if (q.tur === 'bin') {
        const tx = t.hava ? 0 : t.m.otur[0],
          f = t.hava ? t.m.goz[2] : t.m.otur[2];
        const [sx, sz] = t.dunya(tx, f);
        const w = Math.min(1, u / 0.4),
          e = Math.max(0, (u - 0.4) / 0.6);
        this.x = q.x + (q.kx - q.x) * w;
        this.z = q.z + (q.kz - q.z) * w;
        k.x = this.x + (sx - this.x) * e;
        k.z = this.z + (sz - this.z) * e;
        k.y = q.y + ((t.hava ? t.y + 0.6 : t.y + t.m.otur[1] - 0.82) - q.y) * e * 0.6;
        k.yon = t.yon - (1 - e) * 0.9;
        k.poz = u < 0.4 ? 'yuru' : 'sur';
        k.faz += dt * 7;
        k.yer = e < 0.3;
        if (u >= 1) {
          this.gec = null;
          this.aracaOtur(t);
        }
      } else {
        k.x = q.x + (q.kx - q.x) * b;
        k.z = q.z + (q.kz - q.z) * b;
        k.y = q.y + (this.y - q.y) * b;
        k.yon = t.yon + b * 1.2;
        k.poz = u < 0.45 ? 'otur' : 'yuru';
        k.faz += dt * 6;
        if (u >= 1) {
          this.gec = null;
          k.gec = 14;
        }
      }
      this.kamera(dt);
      return;
    }
    if (this.arac) this.sur(dt, g);
    else if (this.oturma) {
      const q = this.oturma;
      k.x = this.x = q.x;
      k.z = this.z = q.z;
      k.y = q.y ?? this.y;
      k.yon = q.yon;
      k.poz = q.poz || 'otur';
      this.vx = this.vz = 0;
      if (Math.abs(g.x) + Math.abs(g.y) > 0.5 && !q.kilit) {
        this.oturma = null;
        q.kalk?.();
      }
    } else this.yuru(dt, g);
    this.kamera(dt);
  }
  yuru(dt, g) {
    const o = this.o,
      d = o.d,
      k = this.k;
    let mx = g.x,
      my = g.y;
    const l = Math.hypot(mx, my);
    if (l > 1) {
      mx /= l;
      my /= l;
    }
    const ko = g.kos && this.nefes > 1 && l > 0.3;
    this.nefes = S(this.nefes + dt * (ko ? -5 : 14), 0, 100);
    const su = o.suda?.(this.x, this.z),
      vm = su ? 1.3 : ko ? 6.1 : l > 0.75 || !o.girdi.dok ? 2.05 : 1.5;
    const s = Math.sin(this.ky),
      c = Math.cos(this.ky),
      hx = (s * my + c * mx) * vm,
      hz = (c * my - s * mx) * vm,
      q = Math.min(1, dt * (this.yer ? 11 : 2));
    if (this.vs > 0 && this.vs > 0.15) {
      this.vx *= 0.85;
      this.vz *= 0.85;
    } else {
      this.vx += (hx - this.vx) * q;
      this.vz += (hz - this.vz) * q;
    }
    if (g.zip && this.yer && !this.zk && !su) {
      this.vy = 4.4;
      this.yer = false;
    }
    this.zk = g.zip;
    this.x += this.vx * dt;
    this.z += this.vz * dt;
    const O = d.it(this.x, this.z, 0.32, this.y + 0.1, this.y + 1.75, this._o);
    this.x = O.x;
    this.z = O.z;
    for (const t of o.filo.l) {
      if (Math.abs(t.x - this.x) > 9 || Math.abs(t.z - this.z) > 9 || t.gizli) continue;
      const [a, b] = t.yerel(this.x, this.z),
        w = t.m.W / 2 + 0.28,
        L = t.m.L / 2 + 0.28;
      if (Math.abs(a) < w && Math.abs(b) < L && this.y < t.y + t.m.H - 0.1 && this.y > t.y - 1) {
        const u = w - Math.abs(a),
          v = L - Math.abs(b),
          hz2 = Math.abs(t.hiz);
        const [px, pz] = u < v ? t.dunya(Math.sign(a) * w, b) : t.dunya(a, Math.sign(b) * L);
        this.x = px;
        this.z = pz;
        if (hz2 > 3 && !this.sv) {
          this.sv = 1;
          setTimeout(() => (this.sv = 0), 900);
          this.hasarAl(hz2 * hz2 * 0.55, 'araba');
          this.sars = 0.7;
          this.vx += Math.sin(t.yon) * t.hiz * 0.7;
          this.vz += Math.cos(t.yon) * t.hiz * 0.7;
        }
      }
    }
    for (const e of o.engeller?.() || []) {
      const a = this.x - e[0],
        b = this.z - e[1],
        u = Math.hypot(a, b),
        R = e[2] + 0.3;
      if (u < R && u > 0.001) {
        this.x = e[0] + (a / u) * R;
        this.z = e[1] + (b / u) * R;
      }
    }
    const E = d.esya?.engel || [];
    for (let i = 0; i < E.length; i += 4) {
      const a = this.x - E[i],
        b = this.z - E[i + 1],
        R = E[i + 2] + 0.28;
      if (a * a + b * b < R * R) {
        const u = Math.hypot(a, b) || 1;
        this.x = E[i] + (a / u) * R;
        this.z = E[i + 1] + (b / u) * R;
      }
    }
    const kt = d.karoAl?.(this.x, this.z);
    if (kt?.agac) {
      const A = kt.agac;
      for (let i = 0; i < A.length; i += 6) {
        const a = this.x - A[i],
          b = this.z - A[i + 2];
        if (Math.abs(a) < 0.6 && Math.abs(b) < 0.6) {
          const u = Math.hypot(a, b) || 1;
          if (u < 0.45) {
            this.x = A[i] + (a / u) * 0.45;
            this.z = A[i + 2] + (b / u) * 0.45;
          }
        }
      }
    }
    let y = d.zemin(this.x, this.z, this.y + 0.6);
    if (su) y = Math.max(y, su - 1.15);
    if (this.yer) {
      if (y < this.y - 0.7) this.yer = false;
      else {
        this.y += (y - this.y) * Math.min(1, dt * 16);
        this.vy = 0;
      }
    }
    if (!this.yer) {
      this.vy -= 12.5 * dt;
      this.y += this.vy * dt;
      if (this.y <= y) {
        if (this.vy < -11) this.hasarAl((-this.vy - 10) * 9, 'düşme');
        this.y = y;
        this.vy = 0;
        this.yer = true;
      }
    }
    const v = Math.hypot(this.vx, this.vz);
    if (v > 0.25 && !(this.vs > 0)) {
      this.yon = aci(this.yon + aci(Math.atan2(this.vx, this.vz) - this.yon) * Math.min(1, dt * 11));
    }
    this.faz += dt * adimHiz(v);
    k.hiz = v;
    this.dov = Math.max(0, (this.dov || 0) - dt);
    if (this.vs > 0) {
      this.vs -= dt;
      this.faz = 1 - this.vs / 0.42;
      if (!this.vd && this.faz > 0.45) {
        this.vd = true;
        this.isabet();
      }
      k.gec = 30;
      k.faz = this.faz;
      k.poz = this.poz;
      if (this.vs <= 0) {
        this.poz = 'dur';
        k.gec = 14;
        this.faz = 0;
      }
    } else {
      k.gec = 14;
      k.faz = this.faz;
      k.poz = !this.yer ? 'zipla' : this.tel ? (v > 0.3 ? 'yuru' : 'mesaj') : v > 2.9 ? 'kos' : v > 0.22 ? 'yuru' : this.dov > 0 ? 'gard' : 'dur';
      if (k.poz === 'dur') this.faz = 0;
    }
    k.ek = this.tel ? ['telefon'] : this.canta ? ['canta'] : null;
    k.x = this.x;
    k.y = this.y;
    k.z = this.z;
    k.yon = this.yon;
    k.yer = this.yer;
    k.eg = 0;
    const ad = Math.floor(this.faz / Math.PI);
    if (this.yer && v > 0.5 && ad !== this.ad) {
      this.ad = ad;
      o.ses?.adim(v, d.B.tur(this.x, this.z));
    }
  }
  isabet() {
    const o = this.o,
      s = Math.sin(this.yon),
      c = Math.cos(this.yon);
    let en = null,
      b = 1.55;
    for (const k of o.kisiler()) {
      if (k === this.k || k.gizli || k.is === 'yat') continue;
      const a = k.x - this.x,
        e = k.z - this.z,
        u = Math.hypot(a, e);
      if (u < b && (a * s + e * c) / (u || 1) > 0.35 && Math.abs(k.y - this.y) < 1.2) {
        b = u;
        en = k;
      }
    }
    if (en) {
      const h = this.poz === 'tekme' ? 34 : 22;
      o.ses?.vurus(1);
      this.sars = 0.25;
      o.vurdum(en, h, s, c, this.poz === 'tekme' ? 3.4 : 1.8);
    } else o.ses?.savur();
  }
  sur(dt, g) {
    const o = this.o,
      t = this.arac,
      k = this.k;
    if (t.hava) {
      t.adim(dt, g, o.d);
      if (t.carp > 9) {
        this.sars = 1;
        this.hasarAl(t.carp * 3, 'kaza');
        o.ses?.carpma(1);
      }
    } else {
      const F = this.F;
      if (this.elVites) F.vites = this.elVites;
      F.adim(dt, { gaz: g.gaz, fren: g.fren, dir: g.dir, el: g.el });
      const c = o.trafik.carpis(F);
      if (c > 0.6) {
        this.sars = Math.max(this.sars, Math.min(1, c / 9));
        o.ses?.carpma(Math.min(1, c / 10));
        if (c > 7) this.hasarAl((c - 7) * 2.2, 'kaza');
        if (c > 2) o.kaza?.(c, o.trafik.son);
      }
      if (F.carp > 1.6 && F.carpT !== 'araç') {
        this.sars = Math.max(this.sars, Math.min(1, F.carp / 9));
        o.ses?.carpma(Math.min(1, F.carp / 10));
        if (F.carp > 8) this.hasarAl((F.carp - 8) * 2.4, 'kaza');
      }
      if (t.yat && Math.abs(t.yat) > 1.3 && Math.abs(t.hiz) < 1) {
        this.ters = (this.ters || 0) + dt;
        if (this.ters > 2) {
          F.duzelt();
          this.ters = 0;
        }
      } else this.ters = 0;
    }
    this.x = t.x;
    this.y = t.y;
    this.z = t.z;
    this.vx = t.vx;
    this.vz = t.vz;
    const m = t.m,
      ot = m.otur || [m.goz[0], m.goz[1] - 0.72, m.goz[2] - 0.1];
    const Q = (this._q ||= new T.Quaternion()),
      e = (this._e ||= new T.Euler(0, 0, 0, 'YXZ')),
      v = (this._v ||= new T.Vector3());
    Q.setFromEuler(e.set(t.eg, t.yon, t.yat));
    v.set(ot[0], ot[1], ot[2]).applyQuaternion(Q);
    k.x = t.x + v.x;
    k.y = t.y + v.y - 0.93 + (t.sus?.[4] || 0);
    k.z = t.z + v.z;
    k.yon = t.yon;
    k.eg = t.eg;
    k.yer = false;
    k.poz = m.moto ? 'moto' : 'sur';
    k.faz = (t.dir || 0) * 1.6;
    k.ek = m.moto ? ['kask'] : null;
    k.gizli = this.kam === 2 || (t.hava && t.tip !== 'heli' && t.tip !== 'polisheli') || (!t.hava && ['otobus', 'kamyon'].includes(t.tip) && false);
  }
  kamera(dt) {
    const o = this.o,
      K = o.kam,
      t = this.arac,
      d = o.d;
    let fov = o.ayar.fov || 62,
      hx,
      hy,
      hz,
      px,
      py,
      pz;
    const kp = this.kp,
      kh = this.kh;
    this.dofO = 0;
    if (t && this.kam) {
      const m = t.m,
        g = m.goz,
        Q = this._q,
        v = this._v;
      if (this.kam === 2) v.set(g[0], g[1], g[2]);
      else if (this.kam === 1) {
        const h = t.hava ? g[1] + 0.1 : m.moto ? g[1] : Math.max(1.05, m.H * 0.72);
        v.set(0, h, t.hava ? m.L * 0.5 : m.moto ? 0.3 : m.L * 0.5 - (m.kutle > 2500 ? 0.1 : 1.0));
      }
      if (this.kam < 3) {
        v.applyQuaternion(Q);
        K.position.set(t.x + v.x, t.y + v.y + (t.sus?.[4] || 0), t.z + v.z);
        if (this.bos > 1.6) {
          this.ky = aci(this.ky + aci(t.yon - this.ky) * Math.min(1, dt * 5));
          this.ke += (0.03 - this.ke) * Math.min(1, dt * 4);
        }
        const y = aci(this.ky - t.yon),
          e = (this._e2 ||= new T.Euler(0, 0, 0, 'YXZ')),
          q2 = (this._q2 ||= new T.Quaternion());
        e.set(-this.ke + 0.02, Math.PI + y, 0);
        K.quaternion.copy(Q).multiply(q2.setFromEuler(e));
        K.near = 0.06;
        this.fovA(K, fov + 6, dt);
        this.salla(K);
        this.sert = true;
        return;
      }
    }
    if (t) {
      const m = t.m,
        L = m.L || 6,
        u = Math.max(5.2, L * 1.12 + 1.6) * (this.kd / 3.6) + Math.min(2.2, Math.abs(t.hiz) * 0.045) + (t.hava ? 4 : 0),
        sin = this.kam === 3;
      if (this.bos > 1.4 && Math.abs(t.hiz) > 1.5) {
        const hd = t.hiz < -1.5 && !t.hava ? t.yon + Math.PI : t.yon;
        this.ky = aci(this.ky + aci(hd - this.ky) * Math.min(1, dt * (1.4 + Math.abs(t.hiz) * 0.12)));
        this.ke += (0.17 - this.ke) * Math.min(1, dt * 1.6);
      }
      hx = t.x;
      hy = t.y + Math.min(2.6, m.H * 0.72) + 0.35;
      hz = t.z;
      const uu = sin ? u * 2.1 : u,
        c = Math.cos(this.ke);
      px = hx - Math.sin(this.ky) * uu * c;
      pz = hz - Math.cos(this.ky) * uu * c;
      py = hy + Math.sin(this.ke) * uu + (sin ? -0.3 : 0.5);
      if (sin) {
        fov = 24;
        this.dofO = 1;
      }
    } else {
      const ic = o.icte;
      const nis = o.girdi.nis,
        u = (ic ? Math.min(this.kd, 2.7) : this.kd) * (nis ? 0.55 : 1),
        s = Math.sin(this.ky),
        c = Math.cos(this.ky),
        e = Math.cos(this.ke);
      if (this.kam === 2) {
        K.near = 0.05;
        K.position.set(this.x + s * 0.12, this.y + 1.66, this.z + c * 0.12);
        const E = (this._e2 ||= new T.Euler(0, 0, 0, 'YXZ'));
        K.quaternion.setFromEuler(E.set(-this.ke, this.ky + Math.PI, 0));
        if (!this.gec) this.k.gizli = true;
        this.fovA(K, fov + 8, dt);
        this.salla(K);
        this.sert = true;
        return;
      }
      this.k.gizli = false;
      hx = this.x - c * 0.32 * (nis ? 1.4 : 1);
      hy = this.y + 1.55;
      hz = this.z + s * 0.32 * (nis ? 1.4 : 1);
      px = hx - s * u * e;
      pz = hz - c * u * e;
      py = hy + Math.sin(this.ke) * u + 0.1;
      if (this.kam === 3) {
        fov = 24;
        const w = u * 1.9;
        px = hx - s * w * e;
        pz = hz - c * w * e;
        py = hy + Math.sin(this.ke) * w;
        this.dofO = 1;
      }
    }
    K.near = 0.12;
    const g = Math.min(1, dt * (t ? 18 : 22));
    if (this.sert) {
      kh.set(hx, hy, hz);
      this.kc = 1;
      this.sert = false;
    }
    kh.x = hx;
    kh.z = hz;
    kh.y += (hy - kh.y) * g;
    if (Math.abs(kh.y - hy) > 3) kh.y = hy;
    py += kh.y - hy;
    let en = d.isin ? d.isin(kh.x, kh.y, kh.z, px, py, pz) : 1;
    if (o.icte && py > o.ic.tavan - 0.2) py = o.ic.tavan - 0.2;
    const uz = Math.hypot(px - kh.x, py - kh.y, pz - kh.z);
    if (!o.icte) en = Math.min(en, this.aracIsin(kh.x, kh.y, kh.z, px, py, pz, t));
    en = Math.max(0.12, Math.min(1, en - 0.28 / uz));
    if (!o.icte && !t) {
      const Q = d.karoAl?.(px, pz)?.dukkan;
      if (Q)
        for (const q of Q) {
          const ex = px - q.x,
            ez = pz - q.z;
          if (ex > 9 || ex < -9 || ez > 9 || ez < -9) continue;
          const n1 = ex * q.nx + ez * q.nz,
            y1 = Math.abs(ex * q.dx + ez * q.dz);
          if (n1 > 2.1 || n1 < -0.5 || y1 > q.g / 2 + 0.4 || py < q.y + 1.9) continue;
          const n0 = (kh.x - q.x) * q.nx + (kh.z - q.z) * q.nz;
          if (n0 > 2.3) en = Math.min(en, (n0 - 2.1) / (n0 - n1));
          else py = Math.min(py, q.y + 1.6);
        }
    }
    this.kc = en < this.kc ? en : this.kc + (en - this.kc) * Math.min(1, dt * 3.5);
    px = kh.x + (px - kh.x) * this.kc;
    py = kh.y + (py - kh.y) * this.kc;
    pz = kh.z + (pz - kh.z) * this.kc;
    const zy = d.zemin(px, pz, kh.y + 1) + 0.35;
    if (py < zy) py = zy;
    K.position.set(px, py, pz);
    K.lookAt(kh);
    if (o.icte && !t) this.k.gizli = this.kc * uz < 0.55;
    this.odakU = uz * this.kc;
    this.fovA(K, fov + (t && !this.dofO ? Math.min(12, Math.abs(t.hiz) * 0.22) : 0), dt);
    this.salla(K);
  }
  // kameranın önüne giren araçlar: gövde kutusuyla ışın kesişimi
  aracIsin(x, y, z, x2, y2, z2, ben) {
    let en = 1;
    for (const a of this.o.filo.l) {
      if (a === ben || a.gizli) continue;
      const m = a.m,
        dx = a.x - x,
        dz = a.z - z;
      if (dx * dx + dz * dz > 170) continue;
      const s = Math.sin(a.yon),
        c = Math.cos(a.yon),
        f0 = -(dx * s + dz * c),
        g0 = -(dx * c - dz * s),
        X = x2 - x,
        Z = z2 - z,
        f1 = X * s + Z * c,
        g1 = X * c - Z * s,
        h0 = y - a.y,
        h1 = y2 - y;
      let t0 = 0,
        t1 = 1;
      for (const [p, d, lo, hi] of [
        [f0, f1, -m.L / 2 - 0.15, m.L / 2 + 0.15],
        [g0, g1, -m.W / 2 - 0.15, m.W / 2 + 0.15],
        [h0, h1, 0, m.H + 0.1]
      ]) {
        if (Math.abs(d) < 1e-6) {
          if (p < lo || p > hi) t0 = 2;
          continue;
        }
        const u = (lo - p) / d,
          v = (hi - p) / d;
        t0 = Math.max(t0, Math.min(u, v));
        t1 = Math.min(t1, Math.max(u, v));
      }
      if (t0 <= t1 && t0 > 0.02 && t0 < en) en = t0;
    }
    return en;
  }
  fovA(K, f, dt) {
    this.kfov += (f - this.kfov) * Math.min(1, dt * 5);
    if (Math.abs(K.fov - this.kfov) > 0.02 || K.near !== this._n) {
      K.fov = this.kfov;
      this._n = K.near;
      K.updateProjectionMatrix();
    }
  }
  salla(K) {
    if (this.sars > 0.01) {
      const t = performance.now() * 0.03,
        s = this.sars * 0.09;
      K.position.x += Math.sin(t * 1.7) * s;
      K.position.y += Math.sin(t * 2.3) * s;
      K.rotateZ(Math.sin(t * 1.9) * s * 0.3);
    }
  }
}
