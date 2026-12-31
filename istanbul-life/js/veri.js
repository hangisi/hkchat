// Bölge verisi: arazi yüksekliği, arazi türü, yol ağı ve sorgular. Hem ana iş parçacığı hem kurucu işçi kullanır.
import { ilb, farkAc } from './ilb.js';
export const KARO = 512;
export const mod = (a, n) => ((a % n) + n) % n;
export function tohum(a, b = 0, c = 0) {
  let h = (Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647 ^ 0x5bd1e995)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function rasgele(s) {
  let a = (s * 4294967296) >>> 0 || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const TUR = {
  KENT: 0,
  CIM: 1 + 1,
  ORMAN: 3,
  SAHA: 4,
  MEZAR: 5,
  ASKERI: 6,
  SANAYI: 7,
  ASFALT: 8,
  MEYDAN: 9,
  OKUL: 10,
  TARLA: 11,
  TOPRAK: 12,
  KUM: 13,
  SU: 14,
  CALI: 15
};

export class Bolge {
  static async yukle(ad, ilerle = () => {}, kok = new URL('../data/', import.meta.url).href) {
    const b = new Bolge();
    b.ad = ad;
    b.kok = kok + ad + '/';
    const A = ilb(b.kok + 'arazi.ilb').then(q => (ilerle('Arazi yüklendi'), q)),
      Y = ilb(b.kok + 'yol.ilb').then(q => (ilerle('Yollar yüklendi'), q)),
      J = fetch(b.kok + 'yerler.json').then(r => r.json());
    b.arazi(await A);
    b.yollar(await Y);
    b.yer = await J;
    return b;
  }
  arazi(a) {
    const m = (this.m = a.m);
    Object.assign(this, { x0: m.x0, z0: m.z0, w: m.w, hh: m.hh, nx: m.nx, nz: m.nz, cell: m.cell, gw: m.gw, gh: m.gh, rw: m.rw, rh: m.rh, rc: m.rc });
    const I = farkAc(a.h, m.gw, m.gh),
      H = (this.H = new Float32Array(I.length));
    for (let i = 0; i < I.length; i++) H[i] = I[i] * m.olcek;
    this.t = a.t;
  }
  // arazi yüksekliği (üçgen ızgara, çizimle birebir aynı)
  h(x, z) {
    let f = (x - this.x0) / this.cell,
      g = (z - this.z0) / this.cell;
    const W = this.gw;
    f = f < 0 ? 0 : f > W - 1.001 ? W - 1.001 : f;
    g = g < 0 ? 0 : g > this.gh - 1.001 ? this.gh - 1.001 : g;
    const i = f | 0,
      j = g | 0,
      k = j * W + i,
      H = this.H;
    f -= i;
    g -= j;
    return f + g <= 1 ? H[k] + (H[k + 1] - H[k]) * f + (H[k + W] - H[k]) * g : H[k + W + 1] + (H[k + W] - H[k + W + 1]) * (1 - f) + (H[k + 1] - H[k + W + 1]) * (1 - g);
  }
  tur(x, z) {
    const i = ((x - this.x0) / this.rc) | 0,
      j = ((z - this.z0) / this.rc) | 0;
    return i < 0 || j < 0 || i >= this.rw || j >= this.rh ? 0 : this.t[j * this.rw + i];
  }
  icinde(x, z, p = 0) {
    return x > this.x0 + p && z > this.z0 + p && x < this.x0 + this.w - p && z < this.z0 + this.hh - p;
  }
  karo(x, z) {
    return Math.floor((z - this.z0) / KARO) * this.nx + Math.floor((x - this.x0) / KARO);
  }
  yollar(y) {
    this.y = y;
    const E = (this.E = y.s.length),
      bo = (this.bo = new Uint32Array(E + 1)),
      eo = (this.eo = new Int32Array(E).fill(-1));
    let q = 0,
      h = 0;
    for (let e = 0; e < E; e++) {
      bo[e] = q;
      q += y.n[e] - 1;
      if (y.f[e] & 16) {
        eo[e] = h;
        h += y.n[e];
      }
    }
    bo[E] = q;
    // düğüm komşulukları
    const N = (this.N = y.nx.length),
      d = (this.dg = new Uint32Array(N + 1));
    for (let e = 0; e < E; e++) {
      d[y.na[e] + 1]++;
      d[y.nb[e] + 1]++;
    }
    for (let i = 0; i < N; i++) d[i + 1] += d[i];
    const k = (this.dk = new Uint32Array(d[N])),
      s = d.slice(0, N);
    for (let e = 0; e < E; e++) {
      k[s[y.na[e]]++] = e << 1;
      k[s[y.nb[e]]++] = (e << 1) | 1;
    }
    // karo -> kenarlar (orta noktaya göre) ve ızgara indeksleri
    this.uz = new Float32Array(E);
    const T = this.nx * this.nz,
      kk = Array.from({ length: T }, () => []);
    const G = (this.G = 64),
      gx = (this.gx = Math.ceil(this.w / G)),
      gz = (this.gz = Math.ceil(this.hh / G)),
      ig = (this.ig = new Map());
    for (let e = 0; e < E; e++) {
      let x = y.bx[e],
        z = y.bz[e],
        L = 0;
      const n = y.n[e],
        o = bo[e],
        hx = x,
        hz = z;
      let mx = x,
        mz = z,
        s0 = -1;
      const koy = (a, b) => {
        const c = Math.floor((b / 10 - this.z0) / G) * gx + Math.floor((a / 10 - this.x0) / G);
        if (c !== s0) {
          s0 = c;
          let l = ig.get(c);
          if (!l) ig.set(c, (l = []));
          if (l[l.length - 1] !== e) l.push(e);
        }
      };
      koy(x, z);
      for (let i = 0; i < n - 1; i++) {
        const a = y.dx[o + i],
          b = y.dz[o + i],
          l = Math.hypot(a, b);
        const p = Math.ceil(l / 320);
        for (let r = 1; r <= p; r++) koy(x + (a * r) / p, z + (b * r) / p);
        x += a;
        z += b;
        L += l;
        if (i === (n - 1) >> 1 || n === 2) {
          mx = x - a / 2;
          mz = z - b / 2;
        }
      }
      this.uz[e] = L / 10;
      const t = this.karo(mx / 10, mz / 10);
      if (t >= 0 && t < T) kk[t].push(e);
    }
    this.ke = kk;
    this.isikli = new Uint8Array(N);
    for (const i of y.isik) this.isikli[i] = 1;
  }
  // kenarın noktaları: {x,z,y,s(boyunca m)}; y yükseltilmişse köprü kotu, değilse arazi
  nokta(e) {
    const c = (this._pc ||= new Map());
    let r = c.get(e);
    if (r) return r;
    const y = this.y,
      n = y.n[e],
      o = this.bo[e],
      X = new Float32Array(n),
      Z = new Float32Array(n),
      Y = new Float32Array(n),
      S = new Float32Array(n),
      eo = this.eo[e];
    let x = y.bx[e],
      z = y.bz[e];
    for (let i = 0; i < n; i++) {
      X[i] = x / 10;
      Z[i] = z / 10;
      if (i) S[i] = S[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1]);
      Y[i] = eo >= 0 ? y.eh[eo + i] * 0.05 : this.h(X[i], Z[i]);
      if (i < n - 1) {
        x += y.dx[o + i];
        z += y.dz[o + i];
      }
    }
    if (c.size > 6000) c.clear();
    c.set(e, (r = { X, Z, Y, S, n, L: S[n - 1], yuk: eo >= 0, acik: eo >= 0 ? y.ea.subarray(eo, eo + n) : null }));
    return r;
  }
  // kenar üzerinde s metredeki konum ve yön
  konum(e, s, o = {}) {
    const p = this.nokta(e);
    s = s < 0 ? 0 : s > p.L ? p.L : s;
    let i = 0;
    while (i < p.n - 2 && p.S[i + 1] < s) i++;
    const l = p.S[i + 1] - p.S[i] || 1,
      t = (s - p.S[i]) / l;
    o.x = p.X[i] + (p.X[i + 1] - p.X[i]) * t;
    o.z = p.Z[i] + (p.Z[i + 1] - p.Z[i]) * t;
    o.dx = (p.X[i + 1] - p.X[i]) / l;
    o.dz = (p.Z[i + 1] - p.Z[i]) / l;
    o.y = p.yuk ? p.Y[i] + (p.Y[i + 1] - p.Y[i]) * t : this.h(o.x, o.z);
    return o;
  }
  // (x,z) çevresindeki en yakın kenar; suz(e) ile süzülür
  yakin(x, z, R = 60, suz = null) {
    const G = this.G,
      i0 = Math.floor((x - R - this.x0) / G),
      i1 = Math.floor((x + R - this.x0) / G),
      j0 = Math.floor((z - R - this.z0) / G),
      j1 = Math.floor((z + R - this.z0) / G);
    let b = R * R,
      en = null;
    const gor = new Set();
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++)
        for (const e of this.ig.get(j * this.gx + i) || []) {
          if (gor.has(e)) continue;
          gor.add(e);
          if (suz && !suz(e)) continue;
          const p = this.nokta(e);
          for (let k = 0; k < p.n - 1; k++) {
            const ax = p.X[k],
              az = p.Z[k],
              dx = p.X[k + 1] - ax,
              dz = p.Z[k + 1] - az,
              l = dx * dx + dz * dz || 1;
            let t = ((x - ax) * dx + (z - az) * dz) / l;
            t = t < 0 ? 0 : t > 1 ? 1 : t;
            const ex = ax + dx * t - x,
              ez = az + dz * t - z,
              d = ex * ex + ez * ez;
            if (d < b) {
              b = d;
              const y0 = p.Y[k] + (p.Y[k + 1] - p.Y[k]) * t;
              en = {
                e,
                s: p.S[k] + Math.sqrt(l) * t,
                x: ax + dx * t,
                z: az + dz * t,
                y: y0,
                dx: dx / Math.sqrt(l),
                dz: dz / Math.sqrt(l),
                yan: ((x - ax) * -dz + (z - az) * dx) / Math.sqrt(l)
              };
            }
          }
        }
    if (en) en.d = Math.sqrt(b);
    return en;
  }
  // bulunulan yerdeki zemin yüksekliği: arazi + üstünde durulabilecek köprü/yol katmanları. yR: ayak yüksekliği
  zemin(x, z, yR = 1e9, tol = 1.1) {
    let y = this.h(x, z),
      kat = -1,
      c = Math.floor((z - this.z0) / this.G) * this.gx + Math.floor((x - this.x0) / this.G);
    const Y = this.y;
    for (let q = -1; q < 9; q++) {
      const l = q < 0 ? this._yg?.get(c) : null;
      if (q >= 0) break;
      if (l)
        for (const e of l) {
          const w = Y.w[e] / 10 + Math.max(Y.kl[e], Y.kr[e]) / 10 + 0.25,
            p = this.nokta(e);
          for (let k = 0; k < p.n - 1; k++) {
            const ax = p.X[k],
              az = p.Z[k],
              dx = p.X[k + 1] - ax,
              dz = p.Z[k + 1] - az,
              L = dx * dx + dz * dz || 1;
            let t = ((x - ax) * dx + (z - az) * dz) / L;
            if (t < -0.02 || t > 1.02) continue;
            t = Math.min(1, Math.max(0, t));
            const ex = ax + dx * t - x,
              ez = az + dz * t - z;
            if (ex * ex + ez * ez > w * w) continue;
            const h = p.Y[k] + (p.Y[k + 1] - p.Y[k]) * t;
            if (h > y && h <= yR + tol) {
              y = h;
              kat = e;
            }
          }
        }
    }
    this.sonKat = kat;
    return y;
  }
  yukselt() {
    // yükseltilmiş kenarlar için ayrı ızgara (tolerans payıyla komşu hücrelere de yazılır)
    const g = (this._yg = new Map()),
      Y = this.y;
    for (let e = 0; e < this.E; e++)
      if (Y.f[e] & 16) {
        const p = this.nokta(e),
          w = Y.w[e] / 10 + 3;
        const S = new Set();
        for (let k = 0; k < p.n - 1; k++) {
          const L = Math.hypot(p.X[k + 1] - p.X[k], p.Z[k + 1] - p.Z[k]),
            m = Math.ceil(L / 12) || 1;
          for (let r = 0; r <= m; r++) {
            const x = p.X[k] + ((p.X[k + 1] - p.X[k]) * r) / m,
              z = p.Z[k] + ((p.Z[k + 1] - p.Z[k]) * r) / m;
            for (const [a, b] of [
              [-w, -w],
              [w, -w],
              [-w, w],
              [w, w],
              [0, 0]
            ])
              S.add(Math.floor((z + b - this.z0) / this.G) * this.gx + Math.floor((x + a - this.x0) / this.G));
          }
        }
        for (const c of S) {
          let l = g.get(c);
          if (!l) g.set(c, (l = []));
          l.push(e);
        }
      }
  }
  yolAdi(e) {
    return this.y.m.adlar[this.y.ad[e]] || '';
  }
  // düğümdeki köşe çözümü: her kenar ucu için kaldırım kırpma (sağ/sol) ve çizgi kırpma
  dugum(v) {
    const c = (this._dc ||= new Map());
    let r = c.get(v);
    if (r) return r;
    const y = this.y,
      L = [];
    for (let q = this.dg[v]; q < this.dg[v + 1]; q++) {
      const k = this.dk[q],
        e = k >> 1,
        ters = k & 1;
      if (y.s[e] >= 11 && y.s[e] !== 14) continue;
      const p = this.nokta(e);
      let i = 1;
      const o = ters ? p.n - 1 : 0,
        g = j => (ters ? p.n - 1 - j : j);
      while (i < p.n - 1 && Math.hypot(p.X[g(i)] - p.X[o], p.Z[g(i)] - p.Z[o]) < 4) i++;
      const dx = p.X[g(i)] - p.X[o],
        dz = p.Z[g(i)] - p.Z[o],
        l = Math.hypot(dx, dz) || 1;
      L.push({
        e,
        ters,
        th: Math.atan2(dz, dx),
        dx: dx / l,
        dz: dz / l,
        w: y.w[e] / 10,
        sag: (ters ? y.kl[e] : y.kr[e]) / 10,
        sol: (ters ? y.kr[e] : y.kl[e]) / 10,
        uz: p.L,
        tR: 0,
        tL: 0,
        cz: 0,
        yuk: p.yuk
      });
    }
    L.sort((a, b) => a.th - b.th);
    const n = L.length,
      K = [];
    if (n > 1)
      for (let i = 0; i < n; i++) {
        const a = L[i],
          b = L[(i + 1) % n];
        let f = b.th - a.th;
        if (f <= 0) f += Math.PI * 2;
        if (n === 2 && Math.abs(f - Math.PI) < 0.02) f = Math.PI;
        const ka = { a, b, f, tip: 0 };
        if (f < 2.9 && f > 0.12) {
          const s = Math.sin(f),
            co = Math.cos(f),
            la = a.uz * 0.46,
            lb = b.uz * 0.46;
          let ta = (b.w + a.w * co) / s,
            tb = (a.w + b.w * co) / s;
          const gen = Math.min(3.2, 0.45 * Math.min(a.w, b.w) + 0.8);
          if (ta < la && tb < lb && ta > -2 && tb > -2) {
            const g = Math.min(gen, la - ta, lb - tb);
            a.tR = Math.max(0, ta + g);
            b.tL = Math.max(0, tb + g);
            ka.tip = 1;
            ka.ta = ta;
            ka.tb = tb;
            ka.g = g;
          } else {
            a.tR = Math.min(la, Math.max(0, ta));
            b.tL = Math.min(lb, Math.max(0, tb));
            ka.tip = 2;
          }
          if (n > 2) {
            a.cz = Math.max(a.cz, Math.min(la, Math.max(0, ta) + 0.4));
            b.cz = Math.max(b.cz, Math.min(lb, Math.max(0, tb) + 0.4));
          }
        } else if (f <= 0.12) {
          a.tR = Math.min(a.uz * 0.46, 14);
          b.tL = Math.min(b.uz * 0.46, 14);
          ka.tip = 2;
          if (n > 2) {
            a.cz = Math.max(a.cz, Math.min(a.uz * 0.46, 10));
            b.cz = Math.max(b.cz, Math.min(b.uz * 0.46, 10));
          }
        }
        K.push(ka);
      }
    if (c.size > 8000) c.clear();
    c.set(v, (r = { L, K, n }));
    return r;
  }
  uc(e, ters) {
    const d = this.dugum(ters ? this.y.nb[e] : this.y.na[e]);
    return d.L.find(q => q.e === e && q.ters === ters) || { tR: 0, tL: 0, cz: 0 };
  }
}
