// Trafik: gerçek yol ağında şeritli sürüş, ışıklar, kavşak önceliği, park etmiş araçlar, otobüs durakları
import { Tasit } from './filo.js';
import { tohum } from './veri.js';
import { serbestAdim, oturt, aracCarp } from './fizik.js';
import { U } from './malzeme.js';
const S = (x, a, b) => (x < a ? a : x > b ? b : x);
const HIZ = [27, 22, 15, 13, 12, 8.5, 5, 9, 5]; // sınıfa göre m/sn
const AGIR = [
    ['sedan', 22],
    ['hatchback', 24],
    ['suv', 13],
    ['klasik', 9],
    ['panelvan', 9],
    ['taksi', 6],
    ['kamyonet', 4],
    ['motosiklet', 5],
    ['luks', 3],
    ['spor', 1.4],
    ['dolmus', 4],
    ['servis', 2]
  ],
  TOP = AGIR.reduce((a, b) => a + b[1], 0);
const sec = r => {
  let q = r * TOP;
  for (const [t, w] of AGIR) if ((q -= w) < 0) return t;
  return 'sedan';
};
export class Trafik {
  constructor(d, filo, ayar) {
    this.d = d;
    this.f = filo;
    this.a = ayar;
    this.t = 0;
    this.l = [];
    this.park = new Map();
    this.tut = new Map();
    this.korna = null;
    this.on = null;
    this._g = 0;
    this.engeller = [];
    this.o = {};
    this.yogun = 1;
  }
  temizle() {
    for (const a of [...this.f.l]) if (a.mod !== 'oyuncu' && a.mod !== 'garaj') this.f.sil(a);
    this.l.length = 0;
    this.park.clear();
    this.tut.clear();
  }
  // --- ışıklar: 2 fazlı, 40 sn çevrim, düğüme göre kaydırılmış
  isik(v, e, ters) {
    const B = this.d.B,
      D = B.dugum(v),
      L = D.L;
    if (!L.length) return 2;
    const q = L.find(k => k.e === e && k.ters === ters) || L[0],
      a = L[0],
      g = Math.abs(q.dx * a.dx + q.dz * a.dz) > 0.7 ? 0 : 1,
      t = (this.t + v * 7.3) % 44,
      u = (t + (g ? 22 : 0)) % 44;
    return u < 17 ? 2 : u < 20 ? 1 : u > 42.6 ? 3 : 0;
  }
  seritler(e) {
    const w = this.d.B.y.w[e] / 10,
      tek = this.d.B.y.f[e] & 1;
    return tek ? Math.max(1, Math.floor((w * 2) / 3)) : Math.max(1, Math.floor(w / 3));
  }
  kayma(e, i, W = 1.8) {
    const w = this.d.B.y.w[e] / 10,
      n = this.seritler(e);
    if (this.d.B.y.f[e] & 1) return n === 1 ? Math.max(0, Math.min(w - W / 2 - 0.3, w * 0.3)) * (w > 2.6 ? 1 : 0) : -w + ((S(i, 0, n - 1) + 0.5) * 2 * w) / n;
    return n === 1 ? Math.max(W / 2 + 0.15, Math.min(w - W / 2 - 0.12, Math.max(w / 2, W / 2 + 0.3))) : ((S(i, 0, n - 1) + 0.5) * w) / n;
  }
  kes(e, ters) {
    const B = this.d.B,
      v = ters ? B.y.nb[e] : B.y.na[e],
      D = B.dugum(v),
      L = B.uz[e];
    if (D.n <= 2) return Math.min(1.6, L * 0.2);
    return Math.min(L * 0.4, Math.max(2.2, B.uc(e, ters).cz + 0.4));
  }
  // hareket yönünde s metredeki şerit noktası
  nokta(e, ters, s, off, o) {
    const B = this.d.B,
      L = B.uz[e];
    B.konum(e, ters ? L - s : s, o);
    if (ters) {
      o.dx = -o.dx;
      o.dz = -o.dz;
    }
    o.x -= o.dz * off;
    o.z += o.dx * off;
    return o;
  }
  suru(e) {
    const y = this.d.B.y;
    return y.s[e] <= 8;
  }
  sonraki(t) {
    // kavşakta yön seç
    const B = this.d.B,
      y = B.y,
      v = t.ters ? y.na[t.e] : y.nb[t.e],
      D = B.dugum(v),
      P = this.nokta(t.e, t.ters, B.uz[t.e] - 0.1, 0, {});
    let c = null,
      tw = 0;
    const ag = t.m.kutle > 5000;
    for (const q of D.L) {
      const e = q.e;
      if (!this.suru(e) || (e === t.e && q.ters !== t.ters)) continue;
      if (y.f[e] & 1 && q.ters) continue;
      if (e === t.e) continue;
      const co = q.dx * P.dx + q.dz * P.dz;
      if (co < -0.75) continue;
      const s = y.s[e];
      let w = (co > 0.8 ? 5 : co > 0.2 ? 2 : 1.3) * [6, 6, 5, 5, 4, 2, 0.7, 2, 0.25][s];
      if (ag && s > 4) w *= 0.02;
      if (ag && y.w[e] < 26) w *= 0.1;
      if (s === y.s[t.e] && y.ad[e] === y.ad[t.e]) w *= 2.2;
      tw += w;
      if (Math.random() * tw < w) c = q;
    }
    if (!c) for (const q of D.L) if (this.suru(q.e) && !(y.f[q.e] & 1 && q.ters)) c = q;
    return c ? { e: c.e, ters: c.ters, v } : null;
  }
  hazirla(t) {
    const n = (t.son = this.sonraki(t)),
      B = this.d.B;
    const L = B.uz[t.e];
    t.bit = L - this.kes(t.e, t.ters ? 0 : 1);
    if (!n) return;
    n.bas = this.kes(n.e, n.ters);
    const cn = this.seritler(n.e);
    n.ser = Math.min(cn - 1, t.ser);
    const a = this.nokta(t.e, t.ters, t.bit, this.kayma(t.e, t.ser, t.m.W), {}),
      b = this.nokta(n.e, n.ters, n.bas, this.kayma(n.e, n.ser, t.m.W), {}),
      D = a.dx * b.dz - a.dz * b.dx;
    let cx = (a.x + b.x) / 2,
      cz = (a.z + b.z) / 2;
    if (Math.abs(D) > 0.12) {
      const k = ((b.x - a.x) * b.dz - (b.z - a.z) * b.dx) / D;
      if (k > 0 && k < 60) {
        cx = a.x + a.dx * k;
        cz = a.z + a.dz * k;
      }
    }
    n.B = [a.x, a.z, cx, cz, b.x, b.z];
    n.L = (Math.hypot(b.x - a.x, b.z - a.z) + Math.hypot(cx - a.x, cz - a.z) + Math.hypot(b.x - cx, b.z - cz)) / 2 || 0.1;
    n.don = Math.abs(D);
    n.yon = D > 0.35 ? 2 : D < -0.35 ? 1 : 0;
  }
  koy(tip, e, ters, s, o = {}) {
    const t = this.f.ekle(new Tasit(tip, o));
    t.mod = 'trafik';
    t.e = e;
    t.ters = ters;
    t.s = s;
    t.eg_ = null;
    t.kv = 0;
    t.ser = Math.floor(Math.random() * this.seritler(e));
    if (t.m.kutle > 2500) t.ser = this.seritler(e) - 1;
    t.hh = 0.85 + Math.random() * 0.3;
    t.bek = 0;
    t.surucu = true;
    t.tn = (Math.random() * 1000) | 0;
    this.hazirla(t);
    const p = this.nokta(e, ters, s, this.kayma(e, t.ser, t.m.W), {});
    t.x = p.x;
    t.z = p.z;
    t.y = p.y + 0.05;
    t.yon = Math.atan2(p.dx, p.dz);
    oturt(t, this.d);
    this.l.push(t);
    return t;
  }
  dogur(x, z, hx, hz, uzak) {
    // oyuncunun çevresinde halka içinde araç oluştur
    const B = this.d.B,
      R = this.a.trafikR || 260,
      a = Math.random() * 6.283,
      r = uzak ? 25 + Math.random() * R * 0.9 : R * (0.62 + Math.random() * 0.36),
      X = x + Math.sin(a) * r,
      Z = z + Math.cos(a) * r,
      k = B.yakin(X, Z, 45, e => this.suru(e) && B.uz[e] > 14 && (B.y.s[e] < 8 || Math.random() < 0.1));
    if (!k) return;
    const d = Math.hypot(k.x - x, k.z - z);
    if (!uzak && d < 110) return;
    const s = B.y.s[k.e];
    if (s >= 5 && Math.random() < 0.35) return;
    const ters = B.y.f[k.e] & 1 ? 0 : Math.random() < 0.5 ? 1 : 0;
    const ss = ters ? B.uz[k.e] - k.s : k.s;
    for (const t of this.f.l) if (Math.hypot(t.x - k.x, t.z - k.z) < 11) return;
    let tip = sec(Math.random());
    const q = Math.random();
    if (s <= 4 && s > 0 && q < 0.07) tip = 'otobus';
    else if (s <= 3 && q < 0.11) tip = 'kamyon';
    else if (q > 0.985) tip = 'polis';
    else if (q > 0.975) tip = 'ambulans';
    else if (q > 0.97 && s < 5) tip = 'itfaiye';
    if (s > 5 && (tip === 'kamyonet' || tip === 'dolmus')) tip = 'hatchback';
    const t = this.koy(tip, k.e, ters, S(ss, 3, B.uz[k.e] - 3));
    t.hiz = HIZ[s] * 0.6;
    if ((tip === 'ambulans' || tip === 'itfaiye') && Math.random() < 0.6) {
      t.durum[3] = 1;
      t.hh = 1.5;
    }
    return t;
  }
  // karo gelince park etmiş araçlar
  karo(k) {
    const p = k.esya?.park;
    if (!p) return;
    const L = [];
    const yog = this.a.parkYogun ?? 0.62;
    for (let i = 0; i < p.length; i += 6) {
      if (p[i + 5] > yog) continue;
      L.push([p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], p[i + 5], null]);
    }
    this.park.set(k, L);
  }
  karoGit(k) {
    const L = this.park.get(k);
    if (L) for (const p of L) if (p[6] && p[6].mod === 'park') this.f.sil(p[6]);
    this.park.delete(k);
  }
  parklar(x, z) {
    const R = this.a.parkR || 120;
    let n = 0;
    for (const L of this.park.values())
      for (const p of L) {
        const d = Math.abs(p[0] - x) + Math.abs(p[2] - z);
        if (!p[6] && d < R * 1.2 && !p[7] && n < 6 && this.f.l.length < (this.a.enCokArac || 260)) {
          let tip = sec(p[4]);
          if (tip === 'dolmus' || tip === 'taksi' || tip === 'servis') tip = 'hatchback';
          const t = (p[6] = this.f.ekle(new Tasit(tip, { r: tohum(p[0] * 7, p[2] * 3), p: tohum(p[2] * 5, p[0]) })));
          t.x = p[0];
          t.y = p[1];
          t.z = p[2];
          t.yon = p[3];
          t.mod = 'park';
          t.yakit = 8 + p[5] * 60;
          oturt(t, this.d);
          n++;
        } else if (p[6] && d > R * 1.7) {
          if (p[6].mod === 'park') {
            this.f.sil(p[6]);
            p[6] = null;
          } else {
            p[6] = null;
            p[7] = 1;
          }
        }
      }
  }
  cal(t) {
    t.mod = 'oyuncu';
    const i = this.l.indexOf(t);
    if (i >= 0) this.l.splice(i, 1);
    for (const [v, k] of this.tut) if (k.t === t) this.tut.delete(v);
  }
  // yola geri dön
  bagla(t) {
    const B = this.d.B,
      k = B.yakin(t.x, t.z, 40, e => this.suru(e) && B.uz[e] > 8);
    if (!k) return false;
    const ile = Math.sin(t.yon) * k.dx + Math.cos(t.yon) * k.dz;
    t.e = k.e;
    t.ters = B.y.f[k.e] & 1 ? 0 : ile < 0 ? 1 : 0;
    t.s = S(t.ters ? B.uz[k.e] - k.s : k.s, 0.5, B.uz[k.e] - 0.5);
    t.ser = S(t.ser || 0, 0, this.seritler(k.e) - 1);
    t.kv = 0;
    t.mod = 'trafik';
    this.hazirla(t);
    const p = this.nokta(t.e, t.ters, t.s, this.kayma(t.e, t.ser, t.m.W), {});
    t.kx = t.x - p.x;
    t.kz = t.z - p.z;
    t.ky = t.yon;
    t.kg = 1;
    if (!this.l.includes(t)) this.l.push(t);
    return true;
  }
  guncelle(dt, od, kam) {
    // od: oyuncu odağı {x,z,y,arac}
    this.t += dt;
    const d = this.d,
      B = d.B,
      x = od.x,
      z = od.z,
      R = this.a.trafikR || 260;
    const hedef = Math.round((this.a.trafik || 40) * this.yogun * (this.saatY || 1));
    if (!this._ilk) {
      for (let i = 0; i < hedef * 6 && this.l.length < hedef; i++) this.dogur(x, z, 0, 0, true);
      this._ilk = this.l.length > 0;
    } else if (this.l.length < hedef && Math.random() < dt * 14) this.dogur(x, z);
    this._g -= dt;
    if (this._g < 0) {
      this._g = 0.25;
      this.parklar(x, z);
    }
    for (let i = this.l.length; i--;) {
      const t = this.l[i],
        dd = Math.hypot(t.x - x, t.z - z);
      t.u = dd;
      if (dd > R * 1.25 + (t.takip ? 200 : 0) || (t.sikis > 14 && dd > 45)) {
        this.l.splice(i, 1);
        this.f.sil(t);
      }
    }
    const A = this.f.l;
    for (const t of A)
      if (t.serbest > 0 && t.mod !== 'oyuncu') {
        serbestAdim(t, dt, d);
        if (t.serbest <= 0) {
          t.hiz = 0;
          t.vx = t.vz = 0;
          if (t.mod === 'trafik') {
            t.kaza = t.hasar > 60 ? 1e9 : 3 + Math.random() * 3;
            t.durum[2] = 3;
          }
        }
      }
    for (const [v, k] of this.tut) if (k.t.silindi || this.t - k.z > 5) this.tut.delete(v);
    for (const t of this.l) this.arac(t, dt, od, A);
  }
  arac(t, dt, od, A) {
    if (t.serbest > 0) return;
    if (t.kaza > 0) {
      t.kaza -= dt;
      t.hiz = 0;
      if (t.kaza <= 0) {
        t.durum[2] = 0;
        if (!this.bagla(t)) t.sikis = 99;
      }
      return;
    }
    const B = this.d.B,
      y = B.y,
      o = this.o;
    t.durum[0] = U.uGece.value > 0.25 || U.uYagmur.value > 0.3 ? 1 : 0;
    // hedef hız
    let v0 = HIZ[y.s[t.e]] * t.hh * (t.m.kutle > 5000 ? 0.8 : 1) * (1 - 0.25 * Math.max(U.uIslak.value, U.uKar.value));
    const kal = t.kv ? 0 : t.bit - t.s,
      n = t.son;
    if (n && n.don > 0.3) v0 = Math.min(v0, Math.sqrt(4.2 ** 2 + 2 * 2.2 * Math.max(0, kal - 1)));
    if (t.kv && n) v0 = Math.min(v0, n.don > 0.3 ? 4.6 : v0);
    if (!n && !t.kv) v0 = Math.min(v0, Math.max(0, kal) * 0.8);
    let ar = 1e9,
      vo = 0;
    const on = t.m.L / 2; // engeller
    if (!t.kv && n && kal < 45) {
      const v = n.v;
      if (B.isikli[v] && !t.durum[3]) {
        const c = this.isik(v, t.e, t.ters ? 0 : 1);
        if (c === 0 || c === 3 || (c === 1 && kal > t.hiz * 1.4)) {
          ar = Math.max(0.05, kal - on - 0.6);
        }
      } else if (B.dugum(v).n > 2 && kal < 14) {
        const k = this.tut.get(v);
        if (k && k.t !== t && (k.t.e !== t.e || k.t.ters !== t.ters) && t.bek < 5) ar = Math.max(0.05, kal - on - 0.3);
        else if (kal < on + 3 && !k) this.tut.set(v, { t, z: this.t });
      }
    }
    const s = Math.sin(t.yon),
      c = Math.cos(t.yon),
      G = Math.max(14, t.hiz * 2.6 + 8) + on;
    let ob = null;
    const bak = (X, Z, L, W, hv, y0, kim) => {
      const a = X - t.x,
        b = Z - t.z,
        f = a * s + b * c;
      if (f < 0 || f > G + L) return;
      const l = Math.abs(a * c - b * s);
      if (l > (t.m.W + W) / 2 + 0.22 || Math.abs(y0 - t.y) > 3) return;
      const q = f - on - L;
      if (q < ar) {
        ar = Math.max(0.05, q);
        vo = hv;
        ob = kim;
      }
    };
    for (const b of A) {
      if (b === t || b.gizli) continue;
      const a = b.x - t.x,
        e = b.z - t.z;
      if (a * a + e * e > (G + 8) ** 2) continue;
      const dy = Math.cos(b.yon - t.yon),
        L = (Math.abs(dy) * b.m.L) / 2 + ((1 - Math.abs(dy)) * b.m.W) / 2,
        W = Math.abs(dy) * b.m.W + (1 - Math.abs(dy)) * b.m.L;
      if (b.mod === 'park' && !(b.serbest > 0) && t.kv === 0 && Math.abs(dy) > 0.8 && Math.abs(a * c - e * s) > 0.95) continue;
      if (b.mod === 'trafik' && t.bek > 6 && b.no > t.no) continue;
      bak(b.x, b.z, L, W, Math.max(0, b.hiz * dy), b.y, b);
    }
    for (const p of this.engeller) bak(p.x, p.z, 0.3, 0.7, 0, p.y, p);
    if (t.tip === 'otobus' && !t.kv && y.s[t.e] < 7) {
      if (t.dur > 0) {
        t.dur -= dt;
        ar = Math.min(ar, 0.05);
        vo = 0;
        t.durum[2] = 2;
        if (t.dur <= 0) t.durum[2] = 0;
      } else if ((t.dk = (t.dk || 0) - dt) < 0) {
        t.dk = 0.3;
        const k = this.d.karoAl(t.x, t.z),
          D = k?.esya?.durak;
        if (D)
          for (const q of D) {
            const a = q.x - t.x,
              b = q.z - t.z,
              f = a * s + b * c,
              l = a * c - b * s;
            if (l < 0 && l > -9 && f > -3 && f < 4 && t.sdu !== q) {
              t.sdu = q;
              t.dur = 5 + Math.random() * 4;
            }
          }
      }
    }
    // IDM
    const a0 = t.m.kutle > 5000 ? 1.1 : t.m.moto ? 2.6 : 1.9,
      bf = 2.6;
    let iv = 1 - (t.hiz / Math.max(0.1, v0)) ** 4;
    if (ar < 1e8) {
      const sx = 1.8 + Math.max(0, t.hiz * 1.15 + (t.hiz * (t.hiz - vo)) / (2 * Math.sqrt(a0 * bf)));
      iv -= (sx / Math.max(0.3, ar)) ** 2;
    }
    iv = S(iv * a0, -8.5, a0);
    t.hiz = Math.max(0, t.hiz + iv * dt);
    if (ar < 0.9 && t.hiz < 0.6) t.hiz = 0;
    t.durum[1] = iv < -0.6 || t.hiz < 0.3 ? 1 : 0;
    if (t.hiz < 0.25) {
      t.bek += dt;
      t.sikis = (t.sikis || 0) + dt;
      if (ob && (ob.oyuncu || ob.mod === 'oyuncu') && t.bek > 2.5 && (t.kt = (t.kt || 0) - dt) < 0) {
        t.kt = 2 + Math.random() * 3;
        this.korna?.(t);
      }
    } else {
      t.bek = Math.max(0, t.bek - dt * 2);
      t.sikis = 0;
    }
    if (!t.dur && !(t.durum[2] === 3)) t.durum[2] = n && kal < 32 && !t.kv ? n.yon : t.kv ? n.yon : 0;
    // ilerle
    let ds = t.hiz * dt;
    if (!t.kv) {
      t.s += ds;
      if (t.s >= t.bit && n) {
        t.kv = 1;
        t.ks = t.s - t.bit;
      }
    } else t.ks += ds;
    let X, Z, yn;
    if (t.kv) {
      const L = n.L,
        u = Math.min(1, t.ks / L),
        Q = n.B,
        v = 1 - u;
      X = v * v * Q[0] + 2 * v * u * Q[2] + u * u * Q[4];
      Z = v * v * Q[1] + 2 * v * u * Q[3] + u * u * Q[5];
      const dx = v * (Q[2] - Q[0]) + u * (Q[4] - Q[2]),
        dz = v * (Q[3] - Q[1]) + u * (Q[5] - Q[3]);
      yn = Math.hypot(dx, dz) > 0.05 ? Math.atan2(dx, dz) : t.yon;
      if (t.ks >= L) {
        const k = this.tut.get(n.v);
        if (k?.t === t) this.tut.delete(n.v);
        t.e = n.e;
        t.ters = n.ters;
        t.s = n.bas + t.ks - L;
        t.ser = n.ser;
        t.kv = 0;
        this.hazirla(t);
      }
    }
    if (!t.kv) {
      const p = this.nokta(t.e, t.ters, t.s, this.kayma(t.e, t.ser, t.m.W), o);
      X = p.x;
      Z = p.z;
      yn = Math.atan2(p.dx, p.dz);
      o.h = p.y;
    }
    if (t.kg > 0) {
      t.kg = Math.max(0, t.kg - ds / 9 - dt * 0.02);
      const q = t.kg * t.kg * (3 - 2 * t.kg);
      X += t.kx * q;
      Z += t.kz * q;
    }
    let dy = yn - t.yon;
    dy -= Math.round(dy / 6.2832) * 6.2832;
    const dk = S(dy * Math.min(1, dt * (3 + t.hiz)), -dt * 2.2, dt * 2.2);
    t.yon += dk;
    t.dir = S((t.dir || 0) + (S(((dk / Math.max(dt, 0.001)) * t.m.L * 0.6) / Math.max(2, t.hiz), -0.5, 0.5) - (t.dir || 0)) * Math.min(1, dt * 6), -0.55, 0.55);
    t.x = X;
    t.z = Z;
    if (t.u < 130) oturt(t, this.d, Math.min(1, dt * 14));
    else {
      t.y = t.kv ? t.y : o.h + 0.05;
    }
    t.sus[4] = Math.sin(this.t * 2.1 + t.tn) * 0.006 * Math.min(1, t.hiz / 5);
    if (t.m.moto) t.yat = S((-dk / Math.max(dt, 0.001)) * t.hiz * 0.09, -0.5, 0.5);
  }
  carpis(F) {
    let g = 0;
    for (const b of this.f.l)
      if (b !== F.t && !b.gizli) {
        const k = aracCarp(F, b);
        if (k > g) {
          g = k;
          this.son = b;
        }
      }
    return g;
  }
}
export { HIZ };
