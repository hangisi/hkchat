// Yayalar: kaldırım, köşe dönüşü, yaya geçidi, dükkâna girip çıkma, durakta bekleme, sohbet, kaçma/kavga
import { TIPLER, KADIN } from './insan.js';
import { tohum } from './veri.js';
const S = (x, a, b) => (x < a ? a : x > b ? b : x),
  SIVIL = ['erkek1', 'erkek2', 'erkek3', 'dede', 'kadin1', 'kadin2', 'kadin3', 'teyze', 'erkek1', 'erkek2', 'kadin1', 'kadin3'];
const RK = [
  [1, 1, 1],
  [1, 1, 1],
  [0.82, 0.86, 1],
  [1, 0.86, 0.8],
  [0.8, 0.95, 0.84],
  [0.72, 0.72, 0.76],
  [1, 0.96, 0.82],
  [0.86, 0.78, 0.72],
  [0.75, 0.82, 0.95]
];
export const SOZ = {
  selam: ['Selamünaleyküm', 'Hayırlı işler', 'Kolay gelsin abi', "N'aber, nasılsın?", 'Hoş geldin', 'İyi günler', 'Buyur abi?'],
  sohbet: [
    'Metro açıldı da rahatladık valla',
    'Çay içelim mi bir yerde?',
    'Akşam maç var, unutma',
    'Kiralar uçtu gitti abi',
    'Pazar bugün çok kalabalık',
    "Aydos'a mangala gidelim hafta sonu",
    'Trafik yine felç',
    'Hava da bir garip bugün',
    'Bizim oğlan üniversiteyi kazandı',
    'Simit bile kaç para oldu ya',
    'Ekmek almayı unutma',
    "Sahile inelim mi, Pendik'e?",
    'Otobüs yine gecikti',
    'Usta geldi mi, musluk akıtıyor',
    'Allah bereket versin',
    'Yarın sabah erkenden çıkarız',
    'Belediye yolu yeni yaptı',
    'Bir çay koy da gelelim'
  ],
  kiz: ['Hop, önüne baksana!', 'Yavaş ol birader!', 'Ne yapıyorsun ya?', 'Dikkat etsene kardeşim!', 'Oha, ezecektin!'],
  kac: ['Polis çağırın!', 'İmdat!', 'Kaçın!', 'Ne oluyor ya!', 'Yardım edin!'],
  kavga: ['Gel lan buraya!', 'Sen kimsin ya!', 'Görürsün şimdi!', 'Bana mı vurdun sen!'],
  durak: ['15 dakikadır bekliyorum', 'Bu otobüs nerede kaldı?', 'Metroya mı yürüsek?', "Akbil'de para var mı?"]
};
const sec = a => a[Math.floor(Math.random() * a.length)];
export { sec };
export class Yayalar {
  constructor(d, insan, trafik, ayar) {
    this.d = d;
    this.i = insan;
    this.tr = trafik;
    this.a = ayar;
    this.l = [];
    this.balon = null;
    this.t = 0;
    this.yogun = 1;
    this.olay = null;
  }
  temizle() {
    for (const k of this.l) this.i.sil(k);
    this.l.length = 0;
    this._ilk = false;
  }
  yaya(e) {
    const y = this.d.B.y,
      s = y.s[e];
    return (s >= 2 && s <= 7 && !(y.f[e] & 16)) || s === 9 || s === 11;
  }
  off(e, sag) {
    const y = this.d.B.y,
      w = y.w[e] / 10,
      k = (sag ? y.kr[e] : y.kl[e]) / 10;
    return k > 0.5 ? w + k * 0.5 : y.s[e] >= 9 ? w * 0.45 : Math.max(0.5, w - 0.45);
  }
  // düğümden dışarı bakan uç için köşe noktası (taraf: sag=1)
  uc(e, ters, sag, o = {}) {
    const B = this.d.B,
      q = B.uc(e, ters),
      L = B.uz[e],
      s = Math.min(L * 0.45, (sag ? q.tR : q.tL) + 0.6),
      off = this.off(e, sag !== ters);
    B.konum(e, ters ? L - s : s, o);
    const dx = ters ? -o.dx : o.dx,
      dz = ters ? -o.dz : o.dz,
      w = sag ? off : -off;
    o.x -= dz * w;
    o.z += dx * w;
    o.s = s;
    return o;
  }
  kisi(x, z) {
    const t = sec(SIVIL),
      k = this.i.ekle(t, { x, z, y: this.d.zemin(x, z), olcek: (KADIN.has(t) ? 0.95 : 1) * (0.96 + Math.random() * 0.08) });
    const c = sec(RK);
    k.r1 = [c[0], c[1], c[2], 0];
    k.v0 = t === 'dede' || t === 'teyze' ? 0.85 : 1.15 + Math.random() * 0.4;
    k.can = 100;
    k.is = 'yuru';
    k.ses = Math.random();
    this.l.push(k);
    return k;
  }
  dogur(x, z, ilk) {
    const B = this.d.B,
      R = this.a.yayaR || 95,
      a = Math.random() * 6.28,
      r = ilk ? 5 + Math.random() * R : R * (0.6 + Math.random() * 0.4),
      X = x + Math.sin(a) * r,
      Z = z + Math.cos(a) * r,
      q = Math.random(),
      K = this.d.karoAl(X, Z);
    if (K && q < 0.22 && K.dukkan?.length) {
      let en = null,
        b = 900;
      for (let i = 0; i < 24; i++) {
        const d = sec(K.dukkan),
          u = (d.x - X) ** 2 + (d.z - Z) ** 2;
        if (u < b) {
          b = u;
          en = d;
        }
      }
      if (en && (ilk || Math.hypot(en.x - x, en.z - z) > 30)) {
        const g = 1 + ((Math.random() * 2) | 0);
        const px = en.x + en.nx * 1.3 + en.dx * (Math.random() - 0.5) * 2,
          pz = en.z + en.nz * 1.3 + en.dz * (Math.random() - 0.5) * 2;
        if (this.dolu(px, pz, 1.2)) return;
        const k = this.kisi(px, pz);
        if (g === 1) {
          k.is = 'bekle';
          k.poz = sec(['dur', 'telefon', 'mesaj', 'dur']);
          k.ek = k.poz === 'dur' ? null : ['telefon'];
          k.sure = 20 + Math.random() * 40;
          k.yon = Math.atan2(en.nx, en.nz) + Math.random() - 0.5;
        } else {
          const m = this.kisi(px + en.dx * 0.95, pz + en.dz * 0.95);
          for (const [u, w] of [
            [k, m],
            [m, k]
          ]) {
            u.is = 'sohbet';
            u.poz = 'konus';
            u.es = w;
            u.sure = 30 + Math.random() * 60;
            u.yon = Math.atan2(w.x - u.x, w.z - u.z);
          }
        }
        return;
      }
    }
    if (K && q < 0.3 && K.esya?.durak.length) {
      const t = sec(K.esya.durak);
      if (Math.hypot(t.x - x, t.z - z) < R) {
        const u = (Math.random() - 0.5) * 3,
          c = Math.cos(t.ry),
          s = Math.sin(t.ry),
          o = Math.random() < 0.4;
        const px = t.x + c * u + s * (o ? -0.42 : 0.1),
          pz = t.z - s * u + c * (o ? -0.42 : 0.1);
        if (this.dolu(px, pz, 0.6)) return;
        const k = this.kisi(px, pz);
        k.y = t.y;
        k.is = 'durak';
        k.poz = o ? 'otur' : sec(['dur', 'mesaj', 'dur']);
        if (k.poz === 'mesaj') k.ek = ['telefon'];
        k.yon = t.ry;
        k.sure = 60;
        k.oturY = o ? 0.0 : 0;
        return;
      }
    }
    const p = B.yakin(X, Z, 30, e => this.yaya(e) && B.uz[e] > 6);
    if (!p) return;
    if (!ilk && Math.hypot(p.x - x, p.z - z) < 32) return;
    const sag = Math.random() < 0.5 ? 1 : 0,
      ters = Math.random() < 0.5 ? 1 : 0,
      off = this.off(p.e, sag) * (sag ? 1 : -1),
      px = p.x - p.dz * off,
      pz = p.z + p.dx * off;
    if (this.dolu(px, pz, 1)) return;
    const k = this.kisi(px, pz);
    k.e = p.e;
    k.sag = sag;
    k.ters = ters;
    k.s = p.s;
    k.yol = [];
    this.kenar(k);
    if (Math.random() < 0.16) k.ek = ['canta'];
  }
  dolu(x, z, r) {
    for (const k of this.l) if (Math.abs(k.x - x) < r && Math.abs(k.z - z) < r) return true;
    return false;
  }
  // kenar boyunca yürünecek noktalar; ters=1: b'den a'ya
  kenar(k) {
    const B = this.d.B,
      p = B.nokta(k.e),
      off = (this.off(k.e, k.sag) + (tohum(k.f * 1000, k.e) - 0.5) * 0.7) * (k.sag ? 1 : -1),
      Y = k.yol,
      uc = B.uc(k.e, k.ters ? 0 : 1),
      L = p.L,
      es = Math.min(L * 0.45, (k.sag === (k.ters ? 1 : 0) ? uc.tR : uc.tL) + 0.6),
      son = k.ters ? es : L - es;
    const o = {};
    for (let s = k.s + (k.ters ? -8 : 8); k.ters ? s > son : s < son; s += k.ters ? -8 : 8) {
      B.konum(k.e, s, o);
      Y.push([o.x - o.dz * off, o.z + o.dx * off]);
    }
    B.konum(k.e, son, o);
    Y.push([o.x - o.dz * off, o.z + o.dx * off, 1]);
    k.off = off;
  }
  kose(k) {
    // kavşağa geldi
    const B = this.d.B,
      v = k.ters ? B.y.na[k.e] : B.y.nb[k.e],
      D = B.dugum(v),
      L = D.L.filter(q => this.yaya(q.e)),
      ut = k.ters ? 0 : 1,
      i = L.findIndex(q => q.e === k.e && q.ters === ut),
      git = (e, ters, sag, yol) => {
        k.e = e;
        k.sag = sag !== ters ? 1 : 0;
        k.ters = ters;
        k.s = ters ? B.uz[e] - 0.7 : 0.7;
        const o = this.uc(e, ters, sag);
        k.yol = yol || [];
        k.yol.push([o.x, o.z]);
        k.s = ters ? B.uz[e] - o.s : o.s;
        this.kenar(k);
      };
    if (i < 0 || L.length < 2) {
      k.ters = k.ters ? 0 : 1;
      const e = k.e,
        B2 = B.uz[e];
      k.s = k.ters ? B2 - 0.5 : 0.5;
      k.yol = [];
      this.kenar(k);
      return;
    }
    const n = L.length,
      a = L[i],
      sag = k.sag !== ut ? 1 : 0;
    if (Math.random() < 0.3) {
      const o = this.uc(a.e, a.ters, sag ? 0 : 1);
      k.gec = [a.e, a.ters, v];
      k.is = 'gecit';
      k.hed = [o.x, o.z];
      k.bek = 0;
      k.sonra = () => {
        const j = sag ? (i - 1 + n) % n : (i + 1) % n,
          b = L[j];
        git(b.e, b.ters, sag ? 1 : 0);
      };
      return;
    }
    const j = sag ? (i + 1) % n : (i - 1 + n) % n,
      b = L[j];
    git(b.e, b.ters, sag ? 0 : 1);
  }
  guncelle(dt, od, ko) {
    // od: oyuncu {x,y,z,arac,hiz}
    this.t += dt;
    const x = od.x,
      z = od.z,
      R = this.a.yayaR || 95,
      hed = Math.round((this.a.yaya || 44) * this.yogun);
    if (!this._ilk && this.d.hazir(x, z)) {
      for (let i = 0; i < hed * 4 && this.l.length < hed; i++) this.dogur(x, z, true);
      this._ilk = true;
    } else if (this.l.length < hed && Math.random() < dt * 20) this.dogur(x, z);
    const E = this.tr.engeller;
    E.length = 0;
    if (!od.arac) E.push({ x, y: od.y, z, oyuncu: true });
    for (let n = this.l.length; n--;) {
      const k = this.l[n],
        d = Math.hypot(k.x - x, k.z - z);
      if (d > R * 1.4 && !k.kalici) {
        this.i.sil(k);
        this.l.splice(n, 1);
        continue;
      }
      this.bir(k, dt, od, d);
      if (!k.gizli && this.yolda(k)) E.push(k);
    }
  }
  yolda(k) {
    return (k.is === 'gecit' && k.geciyor) || k.is === 'kac' || k.is === 'yat' || k.is === 'kavga';
  }
  don(k, a, dt, h = 7) {
    let d = a - k.yon;
    d -= Math.round(d / 6.2832) * 6.2832;
    k.yon += d * Math.min(1, dt * h);
  }
  git(k, tx, tz, v, dt) {
    const dx = tx - k.x,
      dz = tz - k.z,
      d = Math.hypot(dx, dz) || 1;
    let ax = dx / d,
      az = dz / d;
    for (const m of this.l)
      if (m !== k && !m.gizli) {
        const a = k.x - m.x,
          b = k.z - m.z,
          q = a * a + b * b;
        if (q < 0.9 && q > 1e-4) {
          const u = Math.sqrt(q),
            w = (0.95 - u) * 1.1;
          ax += (a / u) * w - (b / u) * w * 0.6;
          az += (b / u) * w + (a / u) * w * 0.6;
        }
      }
    const P = this.od;
    if (P && !P.arac) {
      const a = k.x - P.x,
        b = k.z - P.z,
        q = Math.hypot(a, b);
      if (q < 0.8 && q > 0.01) {
        ax += a / q;
        az += b / q;
      }
    }
    const l = Math.hypot(ax, az) || 1;
    v = Math.min(v, d / dt);
    k.x += (ax / l) * v * dt;
    k.z += (az / l) * v * dt;
    this.don(k, Math.atan2(ax, az), dt);
    k.hiz = v;
    k.faz += dt * (v > 2.6 ? 2.1 + v * 1.25 : (v * 3.9) / k.olcek);
    k.poz = v > 2.6 ? 'kos' : v > 0.1 ? 'yuru' : 'dur';
    const h = this.d.zemin(k.x, k.z, k.y + 0.9);
    k.y += (h - k.y) * Math.min(1, dt * 12);
    return d;
  }
  bir(k, dt, od, d) {
    this.od = od;
    const D = this.d;
    if (k.svur > 0) k.svur -= dt;
    if (k.itv) {
      k.x += k.itx * k.itv * dt;
      k.z += k.itz * k.itv * dt;
      const o = D.it(k.x, k.z, 0.35, k.y, k.y + 1.7, {});
      k.x = o.x;
      k.z = o.z;
      k.itv = Math.max(0, k.itv - dt * 9);
    }
    // araba üstüne geliyorsa kaç
    if (k.is !== 'yat' && k.is !== 'dur_' && !k.gizli && d < 30)
      for (const t of this.tr.f.l) {
        const hz = Math.abs(t.hiz);
        if (hz < 1.2) continue;
        const [l, f] = t.yerel(k.x, k.z),
          hw = t.m.W / 2,
          hl = t.m.L / 2;
        if (Math.abs(l) < hw + 0.28 && Math.abs(f) < hl + 0.3 && Math.abs(t.y - k.y) < 2) {
          const g = Math.hypot(t.vx || Math.sin(t.yon) * t.hiz, t.vz || Math.cos(t.yon) * t.hiz) || hz;
          if (hz > 2.6) {
            this.vur(k, g * 9, Math.sin(t.yon) * Math.sign(t.hiz), Math.cos(t.yon) * Math.sign(t.hiz), Math.min(9, g * 0.7), t.mod === 'oyuncu');
            if (t.mod === 'oyuncu') this.olay?.('carpti', k, g);
          } else {
            k.x += Math.cos(t.yon) * Math.sign(l) * dt * 2;
            k.z -= Math.sin(t.yon) * Math.sign(l) * dt * 2;
          }
        } else if (t.mod === 'oyuncu' && f * Math.sign(t.hiz) > 0 && Math.abs(f) < hl + hz * 1.1 && Math.abs(l) < hw + 1 && k.is !== 'kac') {
          k.kx = Math.cos(t.yon) * (Math.sign(l) || 1);
          k.kz = -Math.sin(t.yon) * (Math.sign(l) || 1);
          k.is2 = k.is;
          k.is = 'sicra';
          k.sure2 = 0.7;
          if (Math.random() < 0.5) this.soyle(k, sec(SOZ.kiz));
        }
      }
    switch (k.is) {
      case 'yuru': {
        const h = k.yol[0];
        if (!h) {
          this.kose(k);
          break;
        }
        const u = this.git(k, h[0], h[1], k.v0, dt);
        if (u < 0.5) {
          k.yol.shift();
          if (h[2]) this.kose(k);
          else if (Math.random() < 0.05 && !k.ek) this.dukkanaGir(k);
        }
        if (Math.random() < dt * 0.004) {
          k.is = 'bekle';
          k.sure = 5 + Math.random() * 9;
          k.poz = 'mesaj';
          k.ek = ['telefon'];
          k.donus = 'yuru';
        }
        if (d < 9 && Math.random() < dt * 0.012) this.soyle(k, sec(SOZ.sohbet));
        break;
      }
      case 'bekle':
        k.hiz = 0;
        k.sure -= dt;
        if (k.sure < 0) {
          k.ek = null;
          if (k.donus) {
            k.is = k.donus;
            k.donus = null;
          } else this.yolaDon(k);
        }
        break;
      case 'sohbet':
        k.hiz = 0;
        k.sure -= dt;
        k.poz = Math.sin(this.t * 0.7 + k.f) > 0 ? 'konus' : 'dur';
        if (k.es) this.don(k, Math.atan2(k.es.x - k.x, k.es.z - k.z), dt, 3);
        if (d < 14 && k.poz === 'konus' && Math.random() < dt * 0.22) this.soyle(k, sec(SOZ.sohbet));
        if (k.sure < 0) this.yolaDon(k);
        break;
      case 'durak':
        k.sure -= dt;
        if (d < 9 && Math.random() < dt * 0.05) this.soyle(k, sec(SOZ.durak));
        for (const t of this.tr.l)
          if (t.tip === 'otobus' && t.dur > 0 && Math.hypot(t.x - k.x, t.z - k.z) < 11) {
            k.is = 'bin';
            k.arac = t;
          }
        if (k.sure < -60) this.yolaDon(k);
        break;
      case 'bin': {
        const t = k.arac;
        if (!t || t.silindi || !(t.dur > 0)) {
          this.yolaDon(k);
          break;
        }
        const [a, b] = t.dunya(-t.m.W / 2 - 0.3, t.m.L * 0.3);
        if (this.git(k, a, b, 1.6, dt) < 0.6) k.sil_ = 1;
        break;
      }
      case 'gecit': {
        k.bek += dt;
        const [e, ut, v] = k.gec,
          h = k.hed;
        if (!k.geciyor) {
          k.poz = 'dur';
          k.hiz = 0;
          this.don(k, Math.atan2(h[0] - k.x, h[1] - k.z), dt, 4);
          let ok = D.B.isikli[v] ? this.tr.isik(v, e, ut) === 0 : true;
          if (ok && !D.B.isikli[v])
            for (const t of this.tr.f.l)
              if (Math.abs(t.hiz) > 1.5 && Math.hypot(t.x - k.x, t.z - k.z) < 6 + Math.abs(t.hiz) * 2.4) {
                const f = t.yerel(k.x, k.z)[1];
                if (f > -1) {
                  ok = false;
                  break;
                }
              }
          if ((ok && k.bek > 0.6) || k.bek > 30) k.geciyor = true;
        } else if (this.git(k, h[0], h[1], k.v0 * 1.25, dt) < 0.5) {
          k.geciyor = false;
          k.is = 'yuru';
          k.sonra();
        }
        break;
      }
      case 'dukkan': {
        const q = k.dk;
        if (k.ic > 0) {
          k.ic -= dt;
          if (k.ic <= 0) {
            k.gizli = false;
            k.ek = Math.random() < 0.7 ? ['canta'] : null;
            this.yolaDon(k);
          }
          break;
        }
        if (this.git(k, q.x + q.nx * 0.25, q.z + q.nz * 0.25, k.v0, dt) < 0.45) {
          k.gizli = true;
          k.ic = 8 + Math.random() * 20;
        }
        break;
      }
      case 'sicra':
        k.sure2 -= dt;
        k.x += k.kx * dt * 3.4;
        k.z += k.kz * dt * 3.4;
        {
          const o = D.it(k.x, k.z, 0.32, k.y, k.y + 1.7, {});
          k.x = o.x;
          k.z = o.z;
        }
        k.poz = 'zipla';
        if (k.sure2 < 0) {
          k.is = k.is2 === 'sicra' ? 'yuru' : k.is2;
          if (!k.yol) this.yolaDon(k);
        }
        break;
      case 'kac': {
        k.sure -= dt;
        const a = k.x - od.x,
          b = k.z - od.z,
          u = Math.hypot(a, b) || 1;
        this.git(k, k.x + (a / u) * 6 + Math.sin(k.f * 9) * 3, k.z + (b / u) * 6 + Math.cos(k.f * 9) * 3, 4.6, dt);
        const o = D.it(k.x, k.z, 0.35, k.y, k.y + 1.7, {});
        k.x = o.x;
        k.z = o.z;
        if (k.sure < 0 && u > 25) this.yolaDon(k);
        break;
      }
      case 'kavga': {
        const a = od.x - k.x,
          b = od.z - k.z,
          u = Math.hypot(a, b);
        k.sure -= dt;
        k.gec = 26;
        if (k.vs > 0) {
          k.vs -= dt;
          k.faz = 1 - k.vs / 0.42;
          if (!k.vd && k.faz > 0.5) {
            k.vd = 1;
            if (u < 1.35 && !od.arac) this.olay?.('vurdu', k);
          }
          if (k.vs <= 0) k.poz = 'gard';
        } else if (u > 1.1) this.git(k, od.x, od.z, u > 3 ? 4.2 : 1.8, dt);
        else {
          this.don(k, Math.atan2(a, b), dt, 10);
          k.poz = 'gard';
          k.hiz = 0;
          if (Math.random() < dt * 1.7) {
            k.poz = sec(['yumrukR', 'yumrukL', 'yumrukR', 'tekme']);
            k.faz = 0;
            k.vs = 0.42;
            k.vd = 0;
          }
        }
        const o = D.it(k.x, k.z, 0.35, k.y, k.y + 1.7, {});
        k.x = o.x;
        k.z = o.z;
        if (u > 28 || k.sure < 0 || od.arac) {
          k.gec = 12;
          this.yolaDon(k);
        }
        break;
      }
      case 'sersem':
        k.sure -= dt;
        k.faz = 1 - k.sure / 0.45;
        k.poz = 'sersem';
        if (k.sure < 0) {
          k.is = k.ofke ? 'kavga' : 'kac';
          k.sure = k.ofke ? 40 : 14;
        }
        break;
      case 'yat':
        k.poz = 'yat';
        k.hiz = 0;
        k.sure -= dt;
        k.y += (D.zemin(k.x, k.z, k.y + 0.9) - k.y) * Math.min(1, dt * 9);
        if (k.sure < 0) {
          k.can = 60;
          k.is = 'kac';
          k.sure = 16;
          k.gec = 12;
        }
        break;
      case 'ozel':
        k.ai?.(k, dt, od, d);
        break;
    }
    if (k.sil_) {
      this.i.sil(k);
      const i = this.l.indexOf(k);
      if (i >= 0) this.l.splice(i, 1);
    }
  }
  dukkanaGir(k) {
    const K = this.d.karoAl(k.x, k.z);
    if (!K?.dukkan) return;
    let en = null,
      b = 110;
    for (const d of K.dukkan) {
      const u = (d.x - k.x) ** 2 + (d.z - k.z) ** 2;
      if (u < b) {
        b = u;
        en = d;
      }
    }
    if (en && en.x) {
      k.is = 'dukkan';
      k.dk = en;
      k.ic = 0;
    }
  }
  yolaDon(k) {
    const B = this.d.B,
      p = B.yakin(k.x, k.z, 50, e => this.yaya(e) && B.uz[e] > 5);
    k.gizli = false;
    k.arac = null;
    if (!p) {
      k.sil_ = 1;
      return;
    }
    k.e = p.e;
    k.sag = p.yan > 0 ? 1 : 0;
    k.ters = Math.random() < 0.5 ? 1 : 0;
    k.s = p.s;
    k.yol = [];
    this.kenar(k);
    k.is = 'yuru';
  }
  soyle(k, s) {
    this.balon?.(k, s);
  }
  // hasar ver: darbe, yön, itme hızı
  vur(k, h, nx, nz, it, oyuncu) {
    if (k.svur > 0) return;
    k.svur = 0.35;
    k.can -= h;
    k.itx = nx;
    k.itz = nz;
    k.itv = it;
    k.ek = k.ek?.filter(e => !['telefon', 'canta'].includes(e));
    k.gizli = false;
    if (k.can <= 0 || it > 4.5) {
      k.is = 'yat';
      k.sure = 9 + Math.random() * 8;
      k.gec = 14;
    } else {
      k.is = k.gorevli ? k.is : 'sersem';
      k.sure = 0.45;
      k.gec = 20;
      if (k.ofke === undefined || k.ofke === null) k.ofke = !KADIN.has(k.tip) && k.tip !== 'dede' && Math.random() < 0.6;
      this.soyle(k, sec(k.ofke ? SOZ.kavga : SOZ.kac));
    }
    if (oyuncu) this.panik(k.x, k.z, k);
  }
  panik(x, z, hr) {
    for (const m of this.l)
      if (m !== hr && !m.gorevli && !['yat', 'kavga', 'kac', 'ozel', 'sersem'].includes(m.is) && Math.hypot(m.x - x, m.z - z) < 13 && Math.random() < 0.75) {
        m.is = 'kac';
        m.sure = 7 + Math.random() * 8;
        if (Math.random() < 0.3) this.soyle(m, sec(SOZ.kac));
      }
  }
}
