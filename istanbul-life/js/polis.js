// Polis: aranma seviyesi, görüş hattı, kovalayan ekipler (devriye, Yunus, PÖH, jandarma), saklanınca vazgeçme, gözaltı
import { Tasit } from './filo.js';
import { AracFizik, aracCarp } from './fizik.js';
const S = (x, a, b) => (x < a ? a : x > b ? b : x),
  D = 6.28318530718,
  aci = a => a - Math.round(a / D) * D;
export const SUC = {
  darp: [0.8, 'Darp'],
  carpma: [1, 'Yayaya çarpma'],
  calinti: [0.7, 'Araç gaspı'],
  kaza: [0.25, 'Maddi hasarlı kaza'],
  polis: [1.6, 'Görevli memura mukavemet'],
  askeri: [2, 'Askerî yasak bölge ihlali'],
  soygun: [2, 'Hırsızlık']
};
export class Polis {
  constructor(o) {
    this.o = o;
    this.s = 0;
    this.gor = 0;
    this.sak = 0;
    this.l = [];
    this.m = [];
    this.tut = 0;
    this.t = 0;
    this.son = null;
    this.dg = 0;
  }
  get seviye() {
    return Math.min(5, Math.ceil(this.s - 0.001));
  }
  temizle() {
    for (const e of this.l) {
      this.o.filo.sil(e.t);
    }
    for (const k of this.m) this.o.yaya.i.sil(k);
    this.l = [];
    this.m = [];
    this.s = 0;
    this.tut = 0;
    this.heli?.sil();
    this.heli = null;
  }
  suc(ad, x, z) {
    const [p, y] = SUC[ad];
    const o = this.o;
    let tanik = this.s > 0;
    for (const k of o.yaya.l)
      if (!k.gizli && Math.hypot(k.x - x, k.z - z) < 24) {
        tanik = true;
        break;
      }
    if (!tanik) return;
    const e = this.seviye;
    this.s = Math.min(5, this.s + p);
    this.sak = 0;
    this.son = { x, z };
    if (this.seviye > e) {
      o.ui.bildir(`${y} — polis seni arıyor`, 'uyari');
      o.ses?.telsiz();
    }
  }
  calinti(t, sr) {
    if (sr) this.suc('calinti', t.x, t.z);
    if (['polis', 'yunus', 'ozelharekat', 'jandarma', 'askerikamyon'].includes(t.tip)) this.suc('polis', t.x, t.z);
  }
  gorus(x, y, z, P, R) {
    const d = Math.hypot(P.x - x, P.z - z);
    if (d > R) return false;
    if (d < 4) return true;
    return this.o.d.isin(x, y + 1.5, z, P.x, P.y + 1.2, P.z) > 0.985;
  }
  ekip(P) {
    // yakındaki yolda ekip oluştur
    const o = this.o,
      B = o.d.B,
      a = Math.random() * D,
      r = 95 + Math.random() * 70,
      k = B.yakin(P.x + Math.sin(a) * r, P.z + Math.cos(a) * r, 60, e => B.y.s[e] <= 7);
    if (!k || Math.hypot(k.x - P.x, k.z - P.z) < 60) return;
    const n = this.l.length,
      s = this.seviye,
      tip = n % 3 === 1 && s >= 2 ? 'yunus' : s >= 4 && n % 3 === 2 ? 'ozelharekat' : B.tur(P.x, P.z) === 6 || o.kirsal?.(P.x, P.z) ? 'jandarma' : 'polis';
    const t = o.filo.ekle(new Tasit(tip));
    t.x = k.x;
    t.z = k.z;
    t.y = o.d.zemin(k.x, k.z) + 0.1;
    t.yon = Math.atan2((P.x - k.x) * k.dx + (P.z - k.z) * k.dz > 0 ? k.dx : -k.dx, (P.x - k.x) * k.dx + (P.z - k.z) * k.dz > 0 ? k.dz : -k.dz);
    t.mod = 'takip';
    t.durum[3] = 1;
    t.surucu = true;
    const F = new AracFizik(t, o.d, o.filo);
    this.l.push({ t, F, yol: null, yz: 0, tk: 0, g: { gaz: 0, fren: 0, dir: 0, el: 0 }, ger: 0 });
  }
  // yol ağında A* (yakın mesafe)
  yolBul(x, z, X, Z) {
    const B = this.o.d.B,
      a = B.yakin(x, z, 70, e => B.y.s[e] <= 8),
      b = B.yakin(X, Z, 90, e => B.y.s[e] <= 9);
    if (!a || !b) return null;
    return rota(B, a, b, 5000, true);
  }
  guncelle(dt, P) {
    const o = this.o;
    this.t += dt;
    if (this.s > 0) {
      const gz = Math.hypot(P.x - (this.son?.x ?? P.x), P.z - (this.son?.z ?? P.z));
      let g = false;
      for (const e of this.l) if (this.gorus(e.t.x, e.t.y, e.t.z, P, 75)) g = true;
      for (const k of this.m) if (this.gorus(k.x, k.y, k.z, P, 45)) g = true;
      if (this.heli && Math.hypot(this.heli.x - P.x, this.heli.z - P.z) < 130 && !o.icte) g = true;
      if (o.icte) g = false;
      for (const t of o.filo.l) if (!g && t.tip === 'polis' && t.mod === 'trafik' && t.u < 60 && this.gorus(t.x, t.y, t.z, P, 60)) g = true;
      this.goruldu = g;
      if (g) {
        this.sak = 0;
        this.son = { x: P.x, z: P.z, y: P.y };
      } else this.sak += dt * (o.icte || gz > 120 ? 1.5 : 1);
      const sure = 9 + this.seviye * 5;
      if (this.sak > sure) {
        this.s = Math.max(0, Math.ceil(this.s) - 1);
        this.sak = sure * 0.45;
        if (this.s <= 0) {
          o.ui.bildir('İzini kaybettirdin, polis vazgeçti', 'iyi');
          this.sak = 0;
          for (const e of this.l) this.birak(e);
          this.l = [];
          for (const k of this.m) {
            k.ai = null;
            k.gorevli = false;
            o.yaya.yolaDon(k);
            if (!o.yaya.l.includes(k)) o.yaya.l.push(k);
          }
          this.m = [];
          if (this.heli) this.heli.gider = 12;
        }
      }
      const hed = [0, 1, 2, 4, 5, 6][this.seviye] || 0;
      this.dg -= dt;
      if (this.l.length < hed && this.dg < 0 && !o.icte) {
        this.dg = 2.5;
        this.ekip(this.son || P);
      }
      if (this.seviye >= 4 && !this.heli && !o.icte) this.heli = o.polisHeli?.(P.x + 160, P.z + 120);
    }
    const H = this.son || P;
    for (const e of [...this.l]) this.takip(e, dt, P, H);
    for (const k of [...this.m]) this.memur(k, dt, P);
    if (this.heli) {
      const h = this.heli,
        a = this.t * 0.25,
        tx = H.x + Math.sin(a) * 38,
        tz = H.z + Math.cos(a) * 38;
      if (h.gider !== undefined && (h.gider -= dt) < 0) {
        h.sil();
        this.heli = null;
      } else {
        const kx = h.gider ? h.x + 40 : tx,
          kz = h.gider ? h.z + 40 : tz;
        h.rot = 1;
        h.x += S(kx - h.x, -22, 22) * dt * 0.6;
        h.z += S(kz - h.z, -22, 22) * dt * 0.6;
        const y = o.d.B.h(h.x, h.z) + 62;
        h.y += (y - h.y) * Math.min(1, dt * 0.6);
        h.yon = aci(h.yon + aci(Math.atan2(P.x - h.x, P.z - h.z) - h.yon) * Math.min(1, dt));
        h.eg = 0.08;
        h.pervane(dt);
        h.koy();
      }
    }
    // gözaltı
    let ya = 0;
    if (this.s > 0 && !o.icte) {
      for (const k of this.m) if (k.is === 'ozel' && Math.hypot(k.x - P.x, k.z - P.z) < 1.5 && Math.abs(k.y - P.y) < 1.5) ya++;
    }
    if (ya && (!P.arac || Math.abs(P.arac.hiz) < 1.5) && P.hiz < 3) {
      this.tut += dt * (0.5 + 0.3 * ya);
      if (this.tut > 2.4) {
        this.tut = 0;
        o.tutuklandi();
      }
    } else this.tut = Math.max(0, this.tut - dt * 0.8);
  }
  birak(e) {
    e.t.durum[3] = 0;
    e.t.mod = 'park';
    if (!this.o.trafik.bagla(e.t)) this.o.filo.sil(e.t);
  }
  takip(e, dt, P, H) {
    const o = this.o,
      { t, F, g } = e,
      d = Math.hypot(t.x - P.x, t.z - P.z),
      hd = Math.hypot(t.x - H.x, t.z - H.z);
    if (d > 330 || (e.tk > 9 && d > 60)) {
      o.filo.sil(t);
      this.l.splice(this.l.indexOf(e), 1);
      return;
    }
    if (e.durdu) {
      t.hiz *= 0.8;
      if ((P.arac && P.hiz > 6) || d > 30) {
        let geri = 0;
        for (const k of this.m) if (k.ekip === e) geri++;
        if (geri === 0) e.durdu = false;
      }
      g.gaz = 0;
      g.fren = 1;
      g.el = 1;
      F.adim(dt, g);
      return;
    }
    e.yz -= dt;
    const gorur = hd < 40 && o.d.isin(t.x, t.y + 1, t.z, H.x, (H.y ?? P.y) + 1, H.z) > 0.97;
    let tx = H.x,
      tz = H.z,
      son = hd;
    if (!gorur) {
      if (e.yz < 0 || !e.yol) {
        e.yz = 2.2 + Math.random();
        e.yol = this.yolBul(t.x, t.z, H.x, H.z);
        e.i = 0;
      }
      const Y = e.yol;
      if (Y) {
        while (e.i < Y.length - 1 && Math.hypot(Y[e.i][0] - t.x, Y[e.i][1] - t.z) < 7 + Math.abs(t.hiz) * 0.5) e.i++;
        tx = Y[e.i][0];
        tz = Y[e.i][1];
      }
    }
    const [l, f] = t.yerel(tx, tz),
      a = Math.atan2(l, f);
    let v = gorur ? (P.arac ? Math.max(9, P.hiz + 6) : 13) : 21;
    v = Math.min(v, 21 / (1 + Math.abs(a) * 1.7));
    if (!P.arac && hd < 16) v = Math.min(v, hd * 0.7);
    if (e.ger > 0) {
      e.ger -= dt;
      g.gaz = 0;
      g.fren = 0.8;
      g.el = 0;
      g.dir = -Math.sign(l) * 0.8;
    } else {
      g.dir = S(a * 1.9, -1, 1);
      g.el = Math.abs(a) > 1.3 && t.hiz > 8 ? 1 : 0;
      g.gaz = t.hiz < v ? S((v - t.hiz) * 0.3, 0.15, 1) : 0;
      g.fren = t.hiz > v + 2 ? S((t.hiz - v) * 0.15, 0, 1) : 0;
      if (Math.abs(t.hiz) < 0.8 && hd > 9) {
        e.tk += dt;
        if (e.tk > 1.4 && e.tk % 2.8 < dt * 2) e.ger = 1.2;
      } else e.tk = Math.max(0, e.tk - dt);
    }
    F.adim(dt, g);
    for (const b of o.filo.l) if (b !== t && b !== P.arac && !b.gizli) aracCarp(F, b);
    if (P.arac && !P.arac.hava && P.F) {
      const c = aracCarp(P.F, t);
      if (c > 1) {
        o.ses?.carpma(Math.min(1, c / 10));
        F.v[0] = t.vx;
        F.v[2] = t.vz;
        F.p[0] = t.x;
        F.p[2] = t.z;
        t.serbest = 0;
      }
    }
    if (d < 13 && Math.abs(t.hiz) < 4 && P.hiz < 4 && !o.icte && this.m.length < 7) {
      e.durdu = true;
      const n = t.tip === 'yunus' ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const [x, z] = t.dunya((i ? -1 : 1) * (t.m.W / 2 + 0.5), 0.3),
          tp = t.tip === 'ozelharekat' ? 'ozelharekat' : t.tip === 'jandarma' ? 'jandarma' : 'polis',
          k = o.insan.ekle(tp, { x, z, y: t.y, yon: t.yon });
        k.ek = tp === 'ozelharekat' ? ['celik', 'bere'] : t.tip === 'yunus' ? ['kask'] : ['sapka'];
        k.can = tp === 'ozelharekat' ? 200 : 120;
        k.ofke = true;
        k.gorevli = true;
        k.is = 'ozel';
        k.ekip = e;
        this.m.push(k);
        if (!i) o.yaya.soyle(k, 'Dur! Polis!');
      }
    }
  }
  memur(k, dt, P) {
    const o = this.o,
      d = Math.hypot(k.x - P.x, k.z - P.z),
      Y = o.yaya;
    if (d > 90 || k.silB) {
      o.insan.sil(k);
      this.m.splice(this.m.indexOf(k), 1);
      return;
    }
    if (k.svur > 0) k.svur -= dt;
    if (k.itv) {
      k.x += k.itx * k.itv * dt;
      k.z += k.itz * k.itv * dt;
      k.itv = Math.max(0, k.itv - dt * 9);
    }
    if (k.is === 'yat') {
      k.poz = 'yat';
      k.sure -= dt;
      if (k.sure < 0) {
        k.is = 'ozel';
        k.can = 70;
      }
      return;
    }
    if (k.is === 'sersem') {
      k.sure -= dt;
      k.poz = 'sersem';
      k.faz = 1 - k.sure / 0.45;
      if (k.sure < 0) k.is = 'ozel';
      return;
    }
    k.gec = 14;
    const E = k.ekip;
    if (P.arac && P.hiz > 6 && E && !E.t.silindi && d > 8) {
      const [x, z] = E.t.dunya(E.t.m.W / 2 + 0.4, 0.2);
      if (Y.git(k, x, z, 5, dt) < 0.8 || Math.hypot(k.x - E.t.x, k.z - E.t.z) > 45) k.silB = true;
    } else if (o.icte) {
      Y.git(k, k.x, k.z, 0, dt);
      k.poz = 'dur';
    } else {
      const u = P.arac ? P.arac.m.W / 2 + 0.7 : 0.85;
      if (d > u) Y.git(k, P.x, P.z, d > 4 ? 5.4 : 2.6, dt);
      else {
        Y.don(k, Math.atan2(P.x - k.x, P.z - k.z), dt, 9);
        k.poz = 'gard';
        k.hiz = 0;
      }
    }
    const q = o.d.it(k.x, k.z, 0.33, k.y + 0.1, k.y + 1.7, {});
    k.x = q.x;
    k.z = q.z;
  }
}
// yol ağında en kısa yol: noktalar dizisi [[x,z],...]; hiz=true süreye göre
export function rota(B, a, b, mx = 60000, hz = false, tekSaygi = false) {
  const y = B.y,
    H = [],
    G = new Map(),
    K = new Map(),
    hed = b,
    V = [30, 24, 16, 14, 12, 8, 4, 8, 4, 1.4, 3, 1.4],
    h = v => Math.hypot(y.nx[v] / 10 - hed.x, y.nz[v] / 10 - hed.z) / (hz ? 26 : 1);
  const ko = (v, g, k) => {
      if (G.has(v) && G.get(v) <= g) return;
      G.set(v, g);
      K.set(v, k);
      const f = g + h(v);
      let i = H.length;
      H.push([f, v, g]);
      while (i) {
        const p = (i - 1) >> 1;
        if (H[p][0] <= f) break;
        H[i] = H[p];
        i = p;
      }
      H[i] = [f, v, g];
    },
    al = () => {
      const t = H[0],
        s = H.pop();
      if (H.length) {
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= H.length) break;
          if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++;
          if (H[c][0] >= s[0]) break;
          H[i] = H[c];
          i = c;
        }
        H[i] = s;
      }
      return t;
    };
  const w = (e, L) => (hz ? L / (V[y.s[e]] || 8) : L);
  if (a.e === b.e) return [[b.x, b.z]];
  if (!(tekSaygi && y.f[a.e] & 1)) ko(y.na[a.e], w(a.e, a.s), [a.e, 1, -1]);
  ko(y.nb[a.e], w(a.e, B.uz[a.e] - a.s), [a.e, 0, -1]);
  let n = 0,
    son = -1;
  const A = y.na[b.e],
    C = y.nb[b.e];
  while (H.length && n++ < mx) {
    const [, v, g] = al();
    if (g > G.get(v)) continue;
    if (v === A || v === C) {
      son = v;
      break;
    }
    for (let q = B.dg[v]; q < B.dg[v + 1]; q++) {
      const k = B.dk[q],
        e = k >> 1,
        t = k & 1;
      if (y.s[e] > 9 || (tekSaygi && y.f[e] & 1 && t)) continue;
      ko(t ? y.na[e] : y.nb[e], g + w(e, B.uz[e]), [e, t, v]);
    }
  }
  if (son < 0) return null;
  const R = [];
  let v = son;
  const kn = [];
  while (v >= 0) {
    const k = K.get(v);
    kn.push(k);
    v = k[2];
  }
  kn.reverse();
  kn.forEach(([e, t, p], i) => {
    const P = B.nokta(e);
    if (i === 0) {
      for (let j = t ? P.n - 1 : 0; t ? j >= 0 : j < P.n; j += t ? -1 : 1) if (t ? P.S[j] < a.s : P.S[j] > a.s) R.push([P.X[j], P.Z[j]]);
    } else for (let j = t ? P.n - 2 : 1; t ? j >= 0 : j < P.n; j += t ? -1 : 1) R.push([P.X[j], P.Z[j]]);
  });
  {
    const P = B.nokta(b.e);
    if (son === A) {
      for (let j = 1; j < P.n; j++) if (P.S[j] < b.s) R.push([P.X[j], P.Z[j]]);
    } else for (let j = P.n - 2; j >= 0; j--) if (P.S[j] > b.s) R.push([P.X[j], P.Z[j]]);
  }
  R.push([b.x, b.z]);
  return R;
}
