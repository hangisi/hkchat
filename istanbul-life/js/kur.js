// Kurucu işçi: 512 m karoların geometrisini (arazi, yol, kaldırım, bina, çatı, ağaç, sokak eşyası) ana akışı bekletmeden üretir.
import { atlasSaha, ozelBina } from './atlas_saha.js';
import { Bolge, KARO, tohum, rasgele, TUR, mod } from './veri.js';
import { ilb } from './ilb.js';
import { Kurucu } from './geo.js';
import { dukkanAdi, TABELA } from './adlar.js';

let B;
const paket = new Map();
const F = a => new Float32Array(a);
class Ag {
  constructor(k) {
    this.k = k;
    this.p = [];
    this.n = [];
    this.u = [];
    this.i = [];
    this.a = [];
    this.b = [];
  }
  get s() {
    return this.p.length / 3;
  }
  v(x, y, z, nx, ny, nz, u, w, A, D) {
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    this.u.push(u, w);
    this.a.push(...A);
    if (D) this.b.push(...D);
    return this.p.length / 3 - 1;
  }
  cik() {
    const n = this.p.length / 3;
    if (!n) return null;
    return {
      p: F(this.p),
      n: F(this.n),
      u: F(this.u),
      a: F(this.a),
      b: this.b.length ? F(this.b) : null,
      i: n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i)
    };
  }
}

// ---------- paket (2048 m bina kümesi) ----------
async function pakAl(p) {
  if (paket.has(p)) return paket.get(p);
  const s = (async () => {
    let a;
    try {
      a = await ilb(B.kok + `bina/${p}.ilb`);
    } catch {
      return null;
    }
    const n = a.n.length,
      o = {
        n,
        bas: new Uint32Array(n + 1),
        X: new Float32Array(a.x.length),
        Z: new Float32Array(a.x.length),
        k: a.k,
        t: a.t,
        kat: a.kat,
        h: a.h,
        ad: a.ad,
        adl: a.m.ad,
        cx: new Float32Array(n),
        cz: new Float32Array(n),
        al: new Float32Array(n),
        dk: new Map()
      };
    let x = 0,
      z = 0,
      q = 0;
    for (let b = 0; b < n; b++) {
      o.bas[b] = q;
      let A = 0,
        cx = 0,
        cz = 0;
      const s0 = q;
      for (let i = 0; i < a.n[b]; i++, q++) {
        x += a.x[q];
        z += a.z[q];
        o.X[q] = a.m.ox + x * 0.05;
        o.Z[q] = a.m.oz + z * 0.05;
      }
      for (let i = s0; i < q; i++) {
        const j = i + 1 < q ? i + 1 : s0,
          c = (o.X[i] - o.X[s0]) * (o.Z[j] - o.Z[s0]) - (o.X[j] - o.X[s0]) * (o.Z[i] - o.Z[s0]);
        A += c;
        cx += (o.X[i] + o.X[j] - 2 * o.X[s0]) * c;
        cz += (o.Z[i] + o.Z[j] - 2 * o.Z[s0]) * c;
      }
      o.cx[b] = A ? o.X[s0] + cx / (3 * A) : o.X[s0];
      o.cz[b] = A ? o.Z[s0] + cz / (3 * A) : o.Z[s0];
      o.al[b] = Math.abs(A) / 2;
    }
    o.bas[n] = q;
    // Atlaspark, Plato ve belediye ayrıntılı örgüyle ayrıca kurulur (atlaspark.js, merkez.js); buradan yalnız uzak siluet çizilir
    o.ozel = new Set();
    if (/anadolu/.test(B.kok))
      for (let b = 0; b < n; b++)
        if (ozelBina(a.ad[b] ? a.m.ad[a.ad[b]] : '', o.cx[b], o.cz[b])) {
          o.t[b] = 19;
          o.ozel.add(b);
        }
    for (let i = 0; i < a.db.length; i++) {
      const k = a.db[i];
      let l = o.dk.get(k);
      if (!l) o.dk.set(k, (l = []));
      l.push([a.de[i], a.ds[i], a.dt[i], a.m.ad[a.da[i]]]);
    }
    return o;
  })();
  paket.set(p, s);
  if (paket.size > 14) paket.delete(paket.keys().next().value);
  return s;
}
const pakNo = (x, z) => Math.floor((z - B.z0) / 2048) * 10 + Math.floor((x - B.x0) / 2048);

// ---------- yol ----------
// a = [yarı genişlik, çizgili boy, tür, tohum]; türler: 0 asfalt 1 kaldırım 2 bordür 3 yaya geçidi 4 ray 5 beton 6 taş yol 7 merdiven 8 toprak 9 yarış pisti 10 apron/pist 11 dur çizgisi 12 korkuluk 13 mıcır
const LIFT = 0.05,
  KY = 0.15;
function kenarSerit(A, e, ox, oz, duvar, dekal) {
  const y = B.y,
    p = B.nokta(e),
    s = y.s[e],
    w = y.w[e] / 10,
    f = y.f[e],
    tek = f & 1,
    ua = B.uc(e, 0),
    ub = B.uc(e, 1),
    sd = (e * 0.61803) % 1;
  const ray = s === 13,
    yaya = s === 11 || s === 9 || s === 12,
    tur = ray ? 4 : s === 14 ? 9 : s === 9 || s === 11 ? 6 : s === 12 ? 7 : s === 10 ? 8 : 0;
  // çizgi bilgisi: seed tam kısmı = sınıf + 16*tek yön
  const cb = s + (tek ? 16 : 0),
    za = ua.cz,
    zb = ub.cz,
    L = p.L;
  const ist = [0];
  for (let i = 1; i < p.n; i++) {
    const l = p.S[i] - p.S[i - 1],
      m = p.yuk ? 1 : Math.max(1, Math.ceil(l / 5));
    for (let r = 1; r <= m; r++) ist.push(p.S[i - 1] + (l * r) / m);
  }
  const K = {},
    cift = []; // birleşim normalleri
  const kos = t => {
    B.konum(e, t, K);
    const i0 = Math.max(0, t - 0.6),
      i1 = Math.min(L, t + 0.6),
      a = B.konum(e, i0, {}),
      b = B.konum(e, i1, {});
    let dx = b.x - a.x,
      dz = b.z - a.z;
    const l = Math.hypot(dx, dz) || 1;
    return { x: K.x, y: K.y, z: K.z, dx: dx / l, dz: dz / l };
  };
  const yh = (x, z, y0) => (p.yuk ? y0 : B.h(x, z));
  const lift = ray ? 0.12 : yaya ? 0.035 : s === 10 ? 0.03 : s === 8 ? 0.042 : LIFT + (s < 5 ? (5 - s) * 0.003 : 0),
    bol = w > 3 && !p.yuk ? [-1, 0, 1] : [-1, 1];
  let on = -1;
  for (const t of ist) {
    const q = kos(t),
      nx = -q.dz,
      nz = q.dx,
      k = A.s;
    for (const b of bol) {
      const x = q.x + nx * w * b,
        z = q.z + nz * w * b;
      A.v(x - ox, yh(x, z, q.y) + lift, z - oz, 0, 1, 0, w * b, t - za, [w, L - za - zb, tur, cb + sd * 0.9]);
    }
    if (on >= 0) for (let j = 0; j < bol.length - 1; j++) A.i.push(on + j, on + j + 1, k + j + 1, on + j, k + j + 1, k + j);
    on = k;
  }
  // kaldırımlar
  for (const yn of [1, -1]) {
    const kw = (yn > 0 ? y.kr[e] : y.kl[e]) / 10;
    if (kw < 0.3 || ray) continue;
    const ta = yn > 0 ? ua.tR : ua.tL,
      tb = L - (yn > 0 ? ub.tL : ub.tR);
    if (tb - ta < 0.8) continue;
    const S = ist.filter(t => t > ta + 0.3 && t < tb - 0.3);
    S.unshift(ta);
    S.push(tb);
    let o1 = -1;
    for (const t of S) {
      const q = kos(t),
        nx = -q.dz * yn,
        nz = q.dx * yn,
        k = A.s,
        x0 = q.x + nx * w,
        z0 = q.z + nz * w,
        x1 = q.x + nx * (w + kw),
        z1 = q.z + nz * (w + kw),
        y0 = yh(x0, z0, q.y),
        y1 = yh(x1, z1, q.y);
      A.v(x0 - ox, y0 - 0.02, z0 - oz, -nx, 0, -nz, 0, t, [0, 0, 2, sd]);
      A.v(x0 - ox, y0 + KY, z0 - oz, -nx, 0, -nz, KY, t, [0, 0, 2, sd]);
      A.v(x0 - ox, y0 + KY, z0 - oz, 0, 1, 0, 0, t, [kw, 0, 1, sd]);
      A.v(x1 - ox, y1 + KY + 0.01, z1 - oz, 0, 1, 0, kw, t, [kw, 0, 1, sd]);
      A.v(x1 - ox, y1 + KY + 0.01, z1 - oz, nx, 0, nz, 0, t, [0, 0, 2, sd]);
      A.v(x1 - ox, y1 - 0.25, z1 - oz, nx, 0, nz, 0.4, t, [0, 0, 2, sd]);
      if (o1 >= 0)
        for (const c of [0, 2, 4])
          yn > 0 ? A.i.push(o1 + c, o1 + c + 1, k + c + 1, o1 + c, k + c + 1, k + c) : A.i.push(o1 + c, k + c + 1, o1 + c + 1, o1 + c, k + c, k + c + 1);
      o1 = k;
    }
  }
  // köprü tablası, istinat duvarı, korkuluk, ayak
  if (p.yuk) {
    const W2 = yn => w + (yn > 0 ? y.kr[e] : y.kl[e]) / 10 + 0.18;
    for (const yn of [1, -1]) {
      let o1 = -1,
        o2 = -1;
      const g = W2(yn),
        t0 = Math.max(yn > 0 ? ua.tR : ua.tL, ua.cz ? ua.cz + 4 : 0),
        t1 = L - Math.max(yn > 0 ? ub.tL : ub.tR, ub.cz ? ub.cz + 4 : 0);
      for (let i = 0; i < ist.length; i++) {
        const t = ist[i],
          q = kos(t),
          nx = -q.dz * yn,
          nz = q.dx * yn,
          x = q.x + nx * g,
          z = q.z + nz * g,
          ta = B.h(x, z),
          ac = p.acik[Math.min(p.n - 1, i)],
          alt = ac ? q.y - (ray ? 1 : 1.15) : Math.min(ta - 0.6, q.y - 0.4),
          k = A.s,
          yk = q.y - ta;
        A.v(x - ox, q.y + 0.12, z - oz, nx, 0, nz, 0, t, [0, 0, 5, sd]);
        A.v(x - ox, alt, z - oz, nx, 0, nz, q.y - alt, t, [0, 0, 5, sd]);
        if (o1 >= 0) yn > 0 ? A.i.push(o1, k + 1, o1 + 1, o1, k, k + 1) : A.i.push(o1, o1 + 1, k + 1, o1, k + 1, k);
        o1 = k;
        if (yk > 0.9 && t >= t0 && t <= t1) {
          const m = A.s,
            xi = x - nx * 0.16,
            zi = z - nz * 0.16,
            H = 0.92; // New Jersey tipi korkuluk
          for (const [a, b, h, c] of [
            [xi, zi, 0.04, -1],
            [xi, zi, H, -1],
            [xi, zi, H, 0],
            [x, z, H, 0],
            [x, z, H, 1],
            [x, z, 0, 1]
          ])
            A.v(a - ox, q.y + h, b - oz, nx * c, c ? 0 : 1, nz * c, h, t, [0, 0, 12, sd]);
          if (o2 >= 0) {
            for (const c of [0, 2, 4])
              yn > 0 ? A.i.push(o2 + c, o2 + c + 1, m + c + 1, o2 + c, m + c + 1, m + c) : A.i.push(o2 + c, m + c + 1, o2 + c + 1, o2 + c, m + c, m + c + 1);
            const q0 = kos(ist[i - 1]),
              X0 = q0.x - q0.dz * yn * (g - 0.16),
              Z0 = q0.z + q0.dx * yn * (g - 0.16);
            duvar.push(X0, Z0, xi, zi, Math.max(q.y, q0.y) + 1.3, Math.min(q.y, q0.y) - 0.6, 1);
          }
          o2 = m;
        } else o2 = -1;
        if (ac && yn > 0) {
          // alt yüz
          const m = A.s,
            g2 = W2(-1),
            x2 = q.x - nx * g2,
            z2 = q.z - nz * g2;
          A.v(x - ox, alt, z - oz, 0, -1, 0, 0, t, [0, 0, 5, sd]);
          A.v(x2 - ox, alt, z2 - oz, 0, -1, 0, g + g2, t, [0, 0, 5, sd]);
          if (i && p.acik[Math.min(p.n - 1, i - 1)] && kenarSerit._m >= 0) {
            const o = kenarSerit._m;
            A.i.push(o, m, o + 1, o + 1, m, m + 1);
          }
          kenarSerit._m = m;
          const son = kenarSerit._s ?? -99;
          if (t - son > 24 && yk > 3.5 && t > 6 && t < L - 4 && !ayakYolda(q.x, q.z, e)) {
            kenarSerit._s = t;
            ayak(A, q, alt, Math.min(w * 0.75, 6), ox, oz, sd, duvar);
          }
        } else if (yn > 0) kenarSerit._m = -1;
      }
      kenarSerit._m = -1;
      kenarSerit._s = undefined;
    }
  }
  // ışıklı kavşakta dur çizgisi ve yaya geçidi
  if (s <= 5 && !ray)
    for (const [ters, u, v] of [
      [0, ua, y.na[e]],
      [1, ub, y.nb[e]]
    ])
      if (B.isikli[v] && u.cz > 0 && L > u.cz + 9) {
        const t = ters ? L - u.cz - 2.6 : u.cz + 2.6;
        dekal.push([e, t, 3, 3.2, -w + 0.15, w - 0.15]);
        if (!(tek && !ters)) {
          const t2 = ters ? L - u.cz - 5.2 : u.cz + 5.2;
          const [a, b] = tek ? [-w + 0.2, w - 0.2] : ters ? [0.12, w - 0.2] : [-w + 0.2, -0.12];
          dekal.push([e, t2, 11, 0.4, a, b]);
        }
      }
}
function ayakYolda(x, z, e) {
  return !!B.yakin(x, z, 7, q => (q !== e && B.y.s[q] < 9 && !(B.y.f[q] & 16)) || (q !== e && B.y.s[q] === 13 && !(B.y.f[q] & 16)));
}
function ayak(A, q, ust, g, ox, oz, sd, duvar) {
  const nx = -q.dz,
    nz = q.dx,
    alt = B.h(q.x, q.z) - 0.5;
  for (const k of g > 3.5 ? [-0.6, 0.6] : [0]) {
    const cx = q.x + nx * g * k,
      cz = q.z + nz * g * k,
      r = 0.6,
      m = A.s;
    for (let i = 0; i <= 10; i++) {
      const a = (i / 10) * 6.28318,
        c = Math.cos(a),
        s = Math.sin(a);
      A.v(cx + c * r - ox, alt, cz + s * r - oz, c, 0, s, a * r, 0, [0, 0, 5, sd]);
      A.v(cx + c * r - ox, ust, cz + s * r - oz, c, 0, s, a * r, ust - alt, [0, 0, 5, sd]);
      if (i) A.i.push(m + i * 2 - 2, m + i * 2 - 1, m + i * 2, m + i * 2 - 1, m + i * 2 + 1, m + i * 2);
    }
    duvar.push(cx - r, cz - r, cx + r, cz + r, ust, alt, 1, cx + r, cz - r, cx - r, cz + r, ust, alt, 1);
  }
}
function dekalCiz(D, e, t, tur, g, a, b, ox, oz) {
  const p = B.nokta(e),
    n = p.yuk ? 1 : 2,
    m = p.yuk ? 1 : Math.max(1, Math.ceil((b - a) / 4)),
    k = D.s;
  for (let j = 0; j <= n; j++) {
    const s = Math.min(p.L, Math.max(0, t - g / 2 + (g * j) / n)),
      q = B.konum(e, s, {});
    for (let i = 0; i <= m; i++) {
      const w = a + ((b - a) * i) / m,
        x = q.x - q.dz * w,
        z = q.z + q.dx * w;
      D.v(x - ox, (p.yuk ? q.y : B.h(x, z)) + LIFT + 0.035, z - oz, 0, 1, 0, w, (j / n) * g, [(b - a) / 2, g, tur, 0]);
    }
  }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < m; i++) {
      const q = k + j * (m + 1) + i;
      D.i.push(q, q + 1, q + m + 2, q, q + m + 2, q + m + 1);
    }
}
function kose(A, v, ox, oz) {
  const d = B.dugum(v),
    y = B.y;
  if (d.n < 2) return;
  const vx = y.nx[v] / 10,
    vz = y.nz[v] / 10;
  if (d.L.some(q => q.yuk)) return;
  for (const k of d.K) {
    const { a, b } = k,
      sa = a.sag,
      sb = b.sol;
    const P = (q, t, n, i) => [vx + q.dx * t - q.dz * n * i, vz + q.dz * t + q.dx * n * i];
    const p1 = P(a, a.tR, a.w, 1),
      p2 = P(b, b.tL, b.w, -1),
      asf = [Math.max(a.w, b.w), 0, 0, 12.3];
    const yz = (q, h) => B.h(q[0], q[1]) + h,
      ek = (q, h, u, w2, at) => A.v(q[0] - ox, yz(q, h), q[1] - oz, 0, 1, 0, u, w2, at);
    let ic = [p1, p2],
      X = null;
    if (k.tip === 1) {
      X = P(a, k.ta, a.w, 1);
      ic = [];
      for (let i = 0; i <= 4; i++) {
        const t = i / 4,
          r = 1 - t;
        ic.push([p1[0] * r * r + X[0] * 2 * r * t + p2[0] * t * t, p1[1] * r * r + X[1] * 2 * r * t + p2[1] * t * t]);
      }
    }
    // köşe asfaltı
    const m0 = ek([vx, vz], LIFT, 0, -9, asf),
      M = ic.map(q => ek(q, LIFT, 0, -9, asf));
    for (let i = 0; i < M.length - 1; i++) A.i.push(m0, M[i], M[i + 1]);
    if (X) {
      const m1 = ek(X, LIFT, 0, -9, asf);
      for (let i = 0; i < M.length - 1; i++) A.i.push(m1, M[i + 1], M[i]);
    }
    if (sa < 0.3 || sb < 0.3 || k.f > 4.2) continue;
    const o1 = P(a, a.tR, a.w + sa, 1),
      o2 = P(b, b.tL, b.w + sb, -1);
    let dis = [o1, o2];
    if (k.tip === 1) {
      const s = Math.sin(k.f),
        co = Math.cos(k.f),
        wa = a.w + sa,
        wb = b.w + sb,
        ta = (wb + wa * co) / s;
      const Y = P(a, ta, wa, 1);
      dis = ta > a.tR + 0.1 ? [o1, Y, o2] : [o1, o2];
      if (dis.length === 3) dis = [o1, [(o1[0] + Y[0]) / 2, (o1[1] + Y[1]) / 2], Y, [(o2[0] + Y[0]) / 2, (o2[1] + Y[1]) / 2], o2];
      else dis = [0, 1, 2, 3, 4].map(i => [o1[0] + ((o2[0] - o1[0]) * i) / 4, o1[1] + ((o2[1] - o1[1]) * i) / 4]);
    }
    const at = [2, 0, 1, 0.5],
      I = ic.map(q => ek(q, KY, q[0], q[1], at)),
      D = dis.map(q => ek(q, KY + 0.01, q[0], q[1], at));
    for (let i = 0; i < I.length - 1; i++) {
      const j = Math.min(i, D.length - 2);
      A.i.push(I[i], D[j], D[j + 1], I[i], D[j + 1], I[i + 1]);
    }
    for (let i = 0; i < ic.length - 1; i++) {
      const q = ic[i],
        r = ic[i + 1],
        dx = r[0] - q[0],
        dz = r[1] - q[1],
        l = Math.hypot(dx, dz) || 1,
        nx = -dz / l,
        nz = dx / l,
        c = [0, 0, 2, 0.5],
        k0 = A.v(q[0] - ox, yz(q, -0.02), q[1] - oz, nx, 0, nz, 0, 0, c);
      A.v(q[0] - ox, yz(q, KY), q[1] - oz, nx, 0, nz, KY, 0, c);
      A.v(r[0] - ox, yz(r, -0.02), r[1] - oz, nx, 0, nz, 0, l, c);
      A.v(r[0] - ox, yz(r, KY), r[1] - oz, nx, 0, nz, KY, l, c);
      A.i.push(k0, k0 + 1, k0 + 3, k0, k0 + 3, k0 + 2, k0, k0 + 3, k0 + 1, k0, k0 + 2, k0 + 3);
    }
  }
}

// ---------- bina ----------
export const KATH = [3.0, 3.0, 6, 3.6, 3.5, 6, 3.7, 5, 3.6, 2.8, 3.6, 3.3, 4.5, 3.4, 3.5, 3, 3, 3.2, 3.4, 8];
function binaBilgi(P, b, pno) {
  const s0 = P.bas[b],
    n = P.bas[b + 1] - s0,
    X = P.X,
    Z = P.Z,
    sd = tohum(pno, b, 7);
  let t = P.t[b];
  if (t === 17 && P.al[b] > 900) t = 3;
  let mn = 1e9,
    mx = -1e9,
    st = 0,
    sn = 0;
  for (let i = 0; i < n; i++) {
    const h = B.h(X[s0 + i], Z[s0 + i]);
    mn = Math.min(mn, h);
    mx = Math.max(mx, h);
    const k = P.k[s0 + i],
      j = s0 + ((i + 1) % n);
    if (k === 1 || k === 2) {
      const l = Math.hypot(X[j] - X[s0 + i], Z[j] - Z[s0 + i]);
      st += (l * (h + B.h(X[j], Z[j]))) / 2;
      sn += l;
    }
  }
  let H = Math.max(2.6, P.h[b] / 10),
    kat = Math.max(1, P.kat[b]),
    y0 = sn ? st / sn : (mn + mx) / 2,
    an = '';
  const al = P.al[b];
  if (t === 5) {
    H = Math.min(H, 7 + Math.sqrt(al) * 0.16);
    if (al < 1200) H = Math.max(H, Math.min(9, 4.5 + Math.sqrt(al) * 0.16));
    kat = H > 11 ? 2 : 1;
    if (al > 1100) {
      an = 'selatin';
      H = al > 3000 ? 9 : 6.5;
      kat = 1;
    }
  }
  if (t === 15 && al > 5000 && /anadolu/.test(B.kok) && Math.hypot(P.cx[b] - 67, P.cz[b] - 109) < 15) {
    H = 0.05;
    kat = 1;
  } // Merkez Camii'nin altındaki yer altı otoparkı
  if (/tarihi/.test(B.kok)) {
    const u = (x, z) => Math.hypot(P.cx[b] - x, P.cz[b] - z);
    if (al > 9000 && u(-266, 1710) < 60) {
      an = 'ayasofya';
      t = 5;
      H = 12;
      kat = 1;
    }
    if (al > 180 && al < 290 && u(-739, -181) < 9) {
      an = 'galata';
      t = 16;
      H = 50;
      kat = 9;
      y0 = B.h(-738.6, -181);
    }
  }
  const fh = H / kat;
  return { an, s0, n, t, sd, mn, mx, y0, H, kat, fh, cx: P.cx[b], cz: P.cz[b], al: P.al[b], ad: P.ad[b] ? P.adl[P.ad[b]] : '' };
}
// kırma (kiremit) çatı alacak bina mı: konut, küçük, merkezi içeride kalan basit taban
function kirma(P, i) {
  const { s0, n, sd, kat, cx, cz } = i;
  if (i.al >= 520 || i.al <= 25 || n > 9 || (sd * 7.13) % 1 >= (kat > 6 ? 0.25 : 0.66)) return false;
  for (let q = 0; q < n; q++) {
    const a = s0 + q,
      b = s0 + ((q + 1) % n);
    if ((P.X[a] - cx) * (P.Z[b] - cz) - (P.X[b] - cx) * (P.Z[a] - cz) < 0.5) return false;
  }
  return true;
}
// cephe düzeni: modül sayısı ve balkon sütunları (çizim ve balkon geometrisi aynı bilgiyi kullanır)
function cepheDuz(i, k, L) {
  const konut = i.t <= 1 || i.t === 17 || i.t === 11,
    mw = konut ? 2.7 + i.sd * 0.9 : i.t === 2 ? 5 : 3.2,
    n = Math.max(1, Math.round(L / mw));
  let mask = 0;
  if (konut && i.kat >= 2 && (k === 1 || k === 2) && L > 4.5) {
    const r = rasgele(tohum(Math.round(L * 20), Math.round(i.sd * 1e6), k));
    const q = r();
    if (q < 0.82) {
      const adim = n >= 5 ? 3 : 2,
        of = n >= 3 ? 1 : 0;
      for (let m = of; m < n; m += adim) if (m < 20) mask |= 1 << m;
    }
  }
  return { n, mask };
}
function cokUcgen(X, Z) {
  // kulak kesme
  const n = X.length,
    V = [...Array(n).keys()],
    T = [];
  let A = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    A += X[i] * Z[j] - X[j] * Z[i];
  }
  if (A < 0) V.reverse();
  let g = 0;
  const c = (a, b, d) => (X[b] - X[a]) * (Z[d] - Z[a]) - (X[d] - X[a]) * (Z[b] - Z[a]);
  while (V.length > 3 && g++ < 4000) {
    let ok = false;
    for (let i = 0; i < V.length; i++) {
      const a = V[(i + V.length - 1) % V.length],
        b = V[i],
        d = V[(i + 1) % V.length];
      if (c(a, b, d) <= 1e-7) continue;
      let ic = false;
      for (const q of V)
        if (q !== a && q !== b && q !== d && c(a, b, q) >= -1e-9 && c(b, d, q) >= -1e-9 && c(d, a, q) >= -1e-9) {
          ic = true;
          break;
        }
      if (ic) continue;
      T.push(a, b, d);
      V.splice(i, 1);
      ok = true;
      break;
    }
    if (!ok) V.splice(0, 1);
  }
  if (V.length === 3) T.push(...V);
  return T; // xz'de pozitif alan -> yukarı bakan yüz için ters sıra
}
function binaKur(C, M, P, b, pno, ox, oz, duvar, kapi) {
  const i = binaBilgi(P, b, pno),
    { s0, n, t, y0, H, kat, fh, sd } = i;
  if (t === 19) return i;
  const X = [],
    Z = [];
  for (let q = 0; q < n; q++) {
    X.push(P.X[s0 + q]);
    Z.push(P.Z[s0 + q]);
  }
  const top = y0 + H,
    alt = i.mn - 0.6,
    konut = t <= 1 || t === 17;
  const cami = t === 5;
  const kir = konut && kirma(P, i),
    par = !kir && !cami && t !== 9 && t !== 14 && t !== 16 ? (t === 2 ? 0.5 : 0.85) : 0;
  const dk = P.dk.get(b);
  for (let q = 0; q < n; q++) {
    const j = (q + 1) % n,
      dx = X[j] - X[q],
      dz = Z[j] - Z[q],
      L = Math.hypot(dx, dz);
    if (L < 0.05) continue;
    const k = P.k[s0 + q],
      nx = dz / L,
      nz = -dx / L,
      d = cepheDuz(i, k, L);
    const h0 = B.h(X[q], Z[q]) - y0,
      h1 = B.h(X[j], Z[j]) - y0,
      kot = (h0 + h1) / 2,
      a = [L, H, kat, sd],
      c = [i.al > 4000 && (t === 3 || t === 12 || t === 8) ? 7 : t, k, kot, d.mask],
      T = top + par,
      m = C.s;
    C.v(X[q] - ox, alt, Z[q] - oz, nx, 0, nz, 0, alt - y0, a, [...c, d.n]);
    C.v(X[j] - ox, alt, Z[j] - oz, nx, 0, nz, L, alt - y0, a, [...c, d.n]);
    C.v(X[j] - ox, T, Z[j] - oz, nx, 0, nz, L, H + par, a, [...c, d.n]);
    C.v(X[q] - ox, T, Z[q] - oz, nx, 0, nz, 0, H + par, a, [...c, d.n]);
    C.i.push(m, m + 2, m + 1, m, m + 3, m + 2);
    duvar.push(X[q], Z[q], X[j], Z[j], T, alt, 0);
    if (par) {
      const px = nx * 0.22,
        pz = nz * 0.22,
        w = C.s;
      for (const [x, z, y, e] of [
        [X[q], Z[q], T, 0],
        [X[j], Z[j], T, 0],
        [X[j] - px, Z[j] - pz, T, 0],
        [X[q] - px, Z[q] - pz, T, 0]
      ])
        C.v(x - ox, y, z - oz, 0, 1, 0, 0, 0, a, [t, 8, 0, 0, 0]);
      C.i.push(w, w + 2, w + 1, w, w + 3, w + 2);
      const w2 = C.s;
      C.v(X[q] - px - ox, T, Z[q] - pz - oz, -nx, 0, -nz, 0, par, a, [t, 8, 0, 0, 0]);
      C.v(X[j] - px - ox, T, Z[j] - pz - oz, -nx, 0, -nz, L, par, a, [t, 8, 0, 0, 0]);
      C.v(X[j] - px - ox, top - 0.02, Z[j] - pz - oz, -nx, 0, -nz, L, 0, a, [t, 8, 0, 0, 0]);
      C.v(X[q] - px - ox, top - 0.02, Z[q] - pz - oz, -nx, 0, -nz, 0, 0, a, [t, 8, 0, 0, 0]);
      C.i.push(w2, w2 + 2, w2 + 1, w2, w2 + 3, w2 + 2);
    }
  }
  if (kir) {
    // kırma çatı: saçaklı, merkeze yükselen
    const yk = Math.min(2.7, Math.sqrt(i.al) * 0.2),
      O = [];
    for (let q = 0; q < n; q++) {
      const dx = X[q] - i.cx,
        dz = Z[q] - i.cz,
        l = Math.hypot(dx, dz) || 1;
      O.push([X[q] + (dx / l) * 0.5, Z[q] + (dz / l) * 0.5]);
    }
    // dörtgende mahyalı çatı
    let R = null;
    if (n === 4) {
      const e = [0, 1, 2, 3].map(q => Math.hypot(O[(q + 1) % 4][0] - O[q][0], O[(q + 1) % 4][1] - O[q][1])),
        u = e[0] + e[2] > e[1] + e[3] ? 0 : 1,
        kisa = (e[(u + 1) % 4] + e[(u + 3) % 4]) / 2,
        uzn = (e[u] + e[u + 2]) / 2,
        f = Math.max(0, Math.min(0.5, (uzn - kisa) / uzn / 2));
      const orta = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const m1 = orta(O[u], O[(u + 3) % 4], 0.5),
        m2 = orta(O[u + 1], O[(u + 2) % 4], 0.5);
      R = [orta(m1, m2, 0.5 - f), orta(m1, m2, 0.5 + f), u];
    }
    const yz = (V, uL) => {
      const a = V[0],
        b2 = V[1],
        c = V[2],
        ux = b2[0] - a[0],
        uy = b2[1] - a[1],
        uz = b2[2] - a[2],
        vx = c[0] - a[0],
        vy = c[1] - a[1],
        vz = c[2] - a[2];
      let x = uy * vz - uz * vy,
        y = uz * vx - ux * vz,
        z = ux * vy - uy * vx,
        l = Math.hypot(x, y, z) || 1;
      if (y < 0) {
        x = -x;
        y = -y;
        z = -z;
      }
      const ex = ux / uL,
        ez = uz / uL,
        m = C.s;
      for (const p of V) {
        const s = (p[0] - a[0]) * ex + (p[2] - a[2]) * ez,
          w = Math.hypot(p[0] - a[0] - ex * s, p[1] - a[1], p[2] - a[2] - ez * s);
        C.v(p[0] - ox, p[1], p[2] - oz, x / l, y / l, z / l, s, w, [1, 1, 1, sd], [t, 10, 0, 0, 0]);
      }
      for (let q = 1; q < V.length - 1; q++) C.i.push(m, m + q + 1, m + q);
    };
    for (let q = 0; q < n; q++) {
      const j = (q + 1) % n,
        a = [O[q][0], top - 0.12, O[q][1]],
        b2 = [O[j][0], top - 0.12, O[j][1]],
        L = Math.hypot(b2[0] - a[0], b2[2] - a[2]);
      if (R) {
        const [r1, r2, u] = R,
          p1 = [r1[0], top + yk, r1[1]],
          p2 = [r2[0], top + yk, r2[1]];
        q === u ? yz([a, b2, p2, p1], L) : q === (u + 1) % 4 ? yz([a, b2, p2], L) : q === (u + 2) % 4 ? yz([a, b2, p1, p2], L) : yz([a, b2, p1], L);
      } else yz([a, b2, [i.cx, top + yk, i.cz]], L);
      const m = C.s;
      /* saçak altı */ for (const p of [a, b2, [X[j], top - 0.12, Z[j]], [X[q], top - 0.12, Z[q]]])
        C.v(p[0] - ox, p[1], p[2] - oz, 0, -1, 0, 0, 0, [1, 1, 1, sd], [t, 8, 0, 0, 0]);
      C.i.push(m, m + 1, m + 2, m, m + 2, m + 3);
    }
  } else {
    const T3 = cokUcgen(X, Z),
      m = C.s;
    for (let q = 0; q < n; q++) C.v(X[q] - ox, top, Z[q] - oz, 0, 1, 0, X[q], Z[q], [1, 1, 1, sd], [t, 9, 0, 0, 0]);
    for (let q = 0; q < T3.length; q += 3) C.i.push(m + T3[q], m + T3[q + 2], m + T3[q + 1]);
  }
  if (i.an === 'galata') galataKur(M, i.cx - ox, top, i.cz - oz);
  else if (i.an) selatinKur(C, M, i, X, Z, ox, oz, duvar);
  else if (cami) camiKur(M, i, X, Z, top, ox, oz);
  if (t === 10 || (kat > 9 && konut)) {
    M.mal('#8d9094', 0.8)
      .yer(i.cx - ox, top, i.cz - oz, sd * 6)
      .kutu(0, 1.4, 0, 4, 2.8, 3);
    M.donusum();
  }
  return i;
}
function galataKur(M, x, y, z) {
  // seyir katı, kemerli üst kat ve kurşun külah
  M.donusum();
  M.mal('#b9a888', 0.85).torna(
    [
      [8.7, -1.2],
      [9.3, -0.5],
      [9.3, 0.05],
      [6.5, 0.05]
    ],
    28,
    x,
    y,
    z
  );
  M.torna(
    [
      [6.6, 0],
      [6.6, 6.2],
      [7.5, 6.5]
    ],
    28,
    x,
    y,
    z
  );
  M.mal('#1d2a33', 0.2);
  for (let q = 0; q < 14; q++) {
    const w = (q / 14) * 6.28318;
    M.yer(x + Math.cos(w) * 6.58, y + 2.6, z + Math.sin(w) * 6.58, -w + Math.PI / 2).kutu(0, 0, 0, 1.4, 3.4, 0.12, 0.03);
  }
  M.donusum();
  M.mal('#6d7f86', 0.45, 0.5).torna(
    [
      [7.7, 6.4],
      [6.2, 9],
      [3.2, 14.5],
      [0.25, 20]
    ],
    28,
    x,
    y,
    z
  );
  M.mal('#d8b24a', 0.25, 1).torna(
    [
      [0.25, 19.8],
      [0.4, 20.4],
      [0.1, 21.2],
      [0.05, 23]
    ],
    8,
    x,
    y,
    z
  );
  M.mal('#3a3f44', 0.4, 0.7);
  for (let q = 0; q < 40; q++) {
    const w = (q / 40) * 6.28318,
      c = Math.cos(w) * 8.95,
      s = Math.sin(w) * 8.95;
    M.boru([x + c, y, z + s], [x + c, y + 1.1, z + s], 0.025, 0.025, 4);
  }
  M.torna(
    [
      [8.92, 1.06],
      [9, 1.12],
      [8.92, 1.16]
    ],
    32,
    x,
    y,
    z
  );
}
// selatin camileri: harim küpü, ana kubbe, yarım kubbeler, revaklı avlu, minareler
function selatinKur(C, M, i, X, Z, ox, oz, duvar) {
  const aya = i.an === 'ayasofya',
    n = X.length;
  let b = 0,
    ux = 1,
    uz = 0;
  for (let q = 0; q < n; q++) {
    const j = (q + 1) % n,
      l = Math.hypot(X[j] - X[q], Z[j] - Z[q]);
    if (l > b) {
      b = l;
      ux = (X[j] - X[q]) / l;
      uz = (Z[j] - Z[q]) / l;
    }
  }
  if (aya) {
    ux = Math.sin(2.15);
    uz = -Math.cos(2.15);
  }
  let a0 = 1e9,
    a1 = -1e9,
    b0 = 1e9,
    b1 = -1e9;
  for (let q = 0; q < n; q++) {
    const u = X[q] * ux + Z[q] * uz,
      v = -X[q] * uz + Z[q] * ux;
    a0 = Math.min(a0, u);
    a1 = Math.max(a1, u);
    b0 = Math.min(b0, v);
    b1 = Math.max(b1, v);
  }
  let hu = (a1 - a0) / 2,
    hv = (b1 - b0) / 2,
    cx = ((a0 + a1) * ux - (b0 + b1) * uz) / 2,
    cz = ((a0 + a1) * uz + (b0 + b1) * ux) / 2;
  if (hv > hu) {
    [hu, hv] = [hv, hu];
    [ux, uz] = [-uz, ux];
  }
  if (ux * 0.48 + uz * 0.87 < 0) {
    ux = -ux;
    uz = -uz;
  } // u: kıble yönü
  let s = Math.min(hv * 2, hu * 2),
    hc = hu - s / 2;
  if (aya) {
    cx = -256;
    cz = 1717;
    s = 72;
    hc = 0;
    hu = hv = 36;
  }
  const Y0 = i.y0,
    g = (u, v) => [cx + ux * u - uz * v, cz + uz * u + ux * v],
    R = aya ? 16.2 : s * 0.195,
    hH = aya ? 27 : s * 0.31,
    dY = aya ? 38 : s * 0.47,
    tas = aya ? '#c08a70' : '#d6d0c2',
    kur = '#7b898f',
    yaw = Math.atan2(-uz, ux);
  const blok = (u0, u1, v0, v1, h, sd) => {
    const K = [g(u0, v0), g(u1, v0), g(u1, v1), g(u0, v1)];
    for (let q = 0; q < 4; q++) {
      const p = K[q],
        r = K[(q + 1) % 4],
        dx = r[0] - p[0],
        dz = r[1] - p[1],
        L = Math.hypot(dx, dz),
        nx = dz / L,
        nz = -dx / L,
        a = [L, h, Math.max(1, Math.round(h / 8.5)), sd],
        c = [5, 1, 0, 0, Math.max(1, Math.round(L / 4))],
        m = C.s;
      C.v(p[0] - ox, Y0 - 1, p[1] - oz, nx, 0, nz, 0, -1, a, c);
      C.v(r[0] - ox, Y0 - 1, r[1] - oz, nx, 0, nz, L, -1, a, c);
      C.v(r[0] - ox, Y0 + h, r[1] - oz, nx, 0, nz, L, h, a, c);
      C.v(p[0] - ox, Y0 + h, p[1] - oz, nx, 0, nz, 0, h, a, c);
      C.i.push(m, m + 2, m + 1, m, m + 3, m + 2);
      duvar.push(p[0], p[1], r[0], r[1], Y0 + h, Y0 - 2, 0);
    }
    M.mal(kur, 0.5, 0.4)
      .yer(g((u0 + u1) / 2, (v0 + v1) / 2)[0] - ox, Y0 + h, g((u0 + u1) / 2, (v0 + v1) / 2)[1] - oz, yaw)
      .kutu(0, 0.1, 0, u1 - u0 + 0.8, 0.5, v1 - v0 + 0.8);
    M.donusum();
  };
  const e = 0.4,
    kub = (u, v, r, y, bas = 0.82, kasnak = 0.3) => {
      const p = g(u, v),
        x = p[0] - ox,
        z = p[1] - oz;
      M.donusum();
      M.mal(tas, 0.75).torna(
        [
          [r * 1.05, 0],
          [r * 1.05, r * kasnak],
          [r, r * kasnak + 0.1]
        ],
        r > 8 ? 32 : 16,
        x,
        y,
        z
      );
      if (r > 6) {
        M.mal('#1d2a33', 0.2);
        const k = Math.round(r * 2.2);
        for (let q = 0; q < k; q++) {
          const w = (q / k) * 6.28318;
          M.yer(x + Math.cos(w) * r * 1.045, y + r * kasnak * 0.55, z + Math.sin(w) * r * 1.045, -w + Math.PI / 2).kutu(0, 0, 0, r * 0.12, r * kasnak * 0.6, 0.1);
        }
        M.donusum();
      }
      M.mal(kur, 0.42, 0.5).kure(x, y + r * kasnak, z, r, r * bas, r, r > 8 ? 36 : 14, r > 8 ? 12 : 6, 0, Math.PI / 2);
      M.mal('#d8b24a', 0.25, 1).torna(
        [
          [0.05, 0],
          [r * 0.02 + 0.1, r * 0.06],
          [0.04, r * 0.13],
          [0.03, r * 0.22 + 0.4]
        ],
        6,
        x,
        y + r * (kasnak + bas) - 0.1,
        z
      );
    };
  const mi = (u, v, h, r, ser) => {
    const p = g(u, v),
      x = p[0] - ox,
      z = p[1] - oz,
      y = Y0 - 1,
      S = [
        [r * 1.5, 0],
        [r * 1.5, h * 0.16],
        [r, h * 0.2]
      ];
    M.donusum();
    M.mal(aya && u > 0 && v > 0 ? '#a65f48' : '#dcd7ca', 0.7);
    for (let q = 0; q < ser; q++) {
      const f = 0.42 + 0.3 * (ser === 1 ? 0.8 : q / (ser - 1)) * 1,
        w = r * (1 - f * 0.12);
      S.push([w, h * f - r], [w * 1.75, h * f], [w * 1.8, h * f + 1.1], [w * 1.6, h * f + 1.1], [w * 0.9, h * f + 1.05]);
    }
    S.push([r * 0.8, h * 0.84]);
    M.torna(S, 16, x, y, z);
    M.mal(kur, 0.4, 0.5).torna(
      [
        [r * 0.98, h * 0.838],
        [r * 0.45, h * 0.93],
        [0.06, h]
      ],
      16,
      x,
      y,
      z
    );
    M.mal('#d8b24a', 0.25, 1).boru([x, y + h - 0.1, z], [x, y + h + 1.5, z], 0.08, 0.04, 6);
  };
  blok(hc - s / 2 + e, hc + s / 2 - e, -hv + e, hv - e, hH, i.sd);
  blok(hc - s * 0.33, hc + s * 0.33, -s * 0.33, s * 0.33, dY * 0.86, i.sd * 0.7);
  if (aya) {
    M.mal(tas, 0.8);
    for (const v of [-1, 1])
      for (const u of [-1, 1]) {
        const p = g(u * 13, v * 27);
        M.yer(p[0] - ox, Y0, p[1] - oz, yaw).kutu(0, 17, 0, 7, 34, 15);
      }
    M.donusum();
  }
  kub(hc, 0, R, Y0 + dY, aya ? 0.78 : 0.8);
  const yr = [
    [1, 0],
    [-1, 0],
    ...(aya
      ? []
      : [
          [0, 1],
          [0, -1]
        ])
  ];
  for (const [p, q] of yr) {
    const r = R * 0.97;
    kub(hc + p * R * 0.98, q * R * 0.98, r, Y0 + dY - R * 0.72, 0.74, 0.2);
  }
  if (!aya) {
    for (const p of [1, -1])
      for (const q of [1, -1]) {
        kub(hc + p * s * 0.345, q * s * 0.345, R * 0.46, Y0 + hH, 0.85);
        kub(hc + p * R * 1.05, q * R * 1.05, R * 0.24, Y0 + dY * 0.86, 1.1, 0.6);
      }
    const av = hu * 2 - s;
    if (av > 14) {
      const k = Math.max(3, Math.round(av / 7)),
        m = Math.max(4, Math.round((hv * 2) / 7)),
        y = Y0 + i.H;
      for (let q = 0; q <= k; q++) for (const v of [-1, 1]) kub(-hu + 3.4 + ((av - 6.8) * q) / k, v * (hv - 3.6), 2.5, y, 0.7, 0.2);
      for (let q = 1; q < m; q++) kub(-hu + 3.4, -hv + 3.6 + ((hv * 2 - 7.2) * q) / m, 2.5, y, 0.7, 0.2);
      const p = g(-hu + av / 2, 0);
      M.mal('#cfc9bb', 0.6)
        .yer(p[0] - ox, y, p[1] - oz, yaw)
        .kutu(0, 0.12, 0, av - 13, 0.2, hv * 2 - 13);
      M.mal('#d6d0c2', 0.7).boru([0, 0.2, 0], [0, 3.2, 0], 2.2, 2.2, 6);
      M.mal(kur, 0.45, 0.5).kure(0, 3.2, 0, 2.5, 1.6, 2.5, 12, 5, 0, Math.PI / 2);
      M.donusum();
    }
  }
  const mh = aya ? 60 : Math.max(46, s * 0.98),
    r = aya ? 2.3 : 1.25 + s * 0.008;
  for (const q of [-1, 1]) {
    mi(hc - s / 2 + 1, q * (hv + (aya ? 3 : 0.5)), mh, r, aya ? 1 : 3);
    if (aya || i.al > 5000) mi(hc + s / 2 - 1, q * (hv + (aya ? 3 : 0.5)), mh, r, aya ? 1 : 3);
    if (!aya && i.al > 7000 && hu * 2 - s > 20) mi(-hu + 1, q * (hv + 0.5), mh * 0.8, r * 0.9, 2);
  }
}
function camiKur(M, i, X, Z, top, ox, oz) {
  const a = Math.sqrt(i.al),
    tas = i.sd < 0.5 ? '#d9d2c2' : '#e6e3dc',
    kur = i.sd < 0.3 ? '#6e7f86' : '#8a949a',
    n = X.length,
    cx = i.cx - ox,
    cz = i.cz - oz,
    R = Math.min(13, Math.max(2.4, a * 0.36));
  M.donusum();
  M.mal(tas, 0.75);
  M.torna(
    [
      [R * 1.04, 0],
      [R * 1.04, R * 0.32],
      [R * 0.98, R * 0.36]
    ],
    24,
    cx,
    top - 0.1,
    cz
  );
  M.mal('#1d2a33', 0.2);
  for (let q = 0; q < 16; q++) {
    const w = (q / 16) * 6.28318;
    M.yer(cx + Math.cos(w) * R * 1.03, top + R * 0.17, cz + Math.sin(w) * R * 1.03, -w + Math.PI / 2).kutu(0, 0, 0, R * 0.13, R * 0.2, 0.12);
  }
  M.donusum();
  M.mal(kur, 0.42, 0.55);
  M.kure(cx, top + R * 0.33, cz, R, R * 0.82, R, 28, 10, 0, Math.PI / 2);
  M.mal('#d8b24a', 0.25, 1);
  M.boru([cx, top + R * 1.14, cz], [cx, top + R * 1.14 + R * 0.22, cz], 0.07, 0.04, 6);
  M.torna(
    [
      [0, -0.2],
      [0.2, 0],
      [0, 0.2]
    ],
    8,
    cx,
    top + R * 1.22,
    cz
  );
  if (a > 13)
    for (let q = 0; q < 4; q++) {
      const w = (q * Math.PI) / 2 + 0.78,
        r = R * 0.42;
      M.mal(tas, 0.75).torna(
        [
          [r, 0],
          [r, r * 0.5]
        ],
        14,
        cx + Math.cos(w) * R * 1.12,
        top - 0.1,
        cz + Math.sin(w) * R * 1.12
      );
      M.mal(kur, 0.42, 0.55).kure(cx + Math.cos(w) * R * 1.12, top + r * 0.4, cz + Math.sin(w) * R * 1.12, r, r * 0.8, r, 14, 6, 0, Math.PI / 2);
    }
  // minare(ler): en uzak köşelerde
  const ad = i.al > 2600 ? 4 : i.al > 700 ? 2 : 1,
    K = [...Array(n).keys()].sort((p, q) => Math.hypot(X[q] - i.cx, Z[q] - i.cz) - Math.hypot(X[p] - i.cx, Z[p] - i.cz)),
    sec = [];
  for (const q of K) if (sec.length < ad && sec.every(p => Math.hypot(X[p] - X[q], Z[p] - Z[q]) > a * 0.45)) sec.push(q);
  for (const q of sec) {
    const x = X[q] - ox,
      z = Z[q] - oz,
      y = B.h(X[q], Z[q]) - 0.5,
      h = Math.min(58, 14 + a * 0.95 + i.H * 0.8),
      r = 0.75 + a * 0.012;
    M.mal(tas, 0.7);
    M.kutu(x, y + 2.6, z, r * 2.7, 5.4, r * 2.7);
    M.torna(
      [
        [r * 1.35, 5.2],
        [r, 6.8],
        [r * 0.92, h * 0.62],
        [r * 1.7, h * 0.645],
        [r * 1.75, h * 0.645 + 1.05],
        [r * 1.6, h * 0.645 + 1.05],
        [r * 0.8, h * 0.645 + 1.0],
        [r * 0.74, h * 0.82],
        [r * 0.9, h * 0.825]
      ],
      14,
      x,
      y,
      z
    );
    if (h > 34)
      M.torna(
        [
          [r * 0.9, h * 0.44],
          [r * 1.72, h * 0.455],
          [r * 1.75, h * 0.455 + 1],
          [r * 0.92, h * 0.455 + 1]
        ],
        14,
        x,
        y,
        z
      );
    M.mal(kur, 0.4, 0.5).torna(
      [
        [r * 0.98, h * 0.822],
        [r * 0.5, h * 0.91],
        [0.06, h]
      ],
      14,
      x,
      y,
      z
    );
    M.mal('#d8b24a', 0.25, 1).boru([x, y + h - 0.1, z], [x, y + h + 1.1, z], 0.06, 0.03, 6);
    M.mal('#fff3c8', 0.4, 0, 2.6).torna(
      [
        [r * 1.62, h * 0.645 + 1.06],
        [r * 1.62, h * 0.645 + 1.16]
      ],
      12,
      x,
      y,
      z
    );
  }
}

// ---------- karo ----------
async function karoKur(tx, tz, yog) {
  const ox = B.x0 + tx * KARO,
    oz = B.z0 + tz * KARO,
    T = tz * B.nx + tx,
    y = B.y,
    sonuc = { tx, tz, ox, oz },
    duvar = [];
  // arazi
  {
    const n = 33,
      g = 16,
      p = F(n * n * 3 + 4 * n * 3),
      N = F(p.length);
    let k = 0;
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = ox + i * g,
          z = oz + j * g,
          h = B.h(x, z),
          a = B.h(x + g, z) - B.h(x - g, z),
          b = B.h(x, z + g) - B.h(x, z - g),
          l = Math.hypot(a, 2 * g, b);
        p[k] = i * g;
        p[k + 1] = h;
        p[k + 2] = j * g;
        N[k] = -a / l;
        N[k + 1] = (2 * g) / l;
        N[k + 2] = -b / l;
        k += 3;
      }
    const I = [];
    for (let j = 0; j < n - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        const a = j * n + i;
        I.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
      }
    const et = f => {
      const s = k / 3;
      for (let i = 0; i < n; i++) {
        const a = f(i) * 3;
        p[k] = p[a];
        p[k + 1] = p[a + 1] - 6;
        p[k + 2] = p[a + 2];
        N[k] = N[a];
        N[k + 1] = N[a + 1];
        N[k + 2] = N[a + 2];
        k += 3;
        if (i) {
          const u = f(i - 1),
            w = f(i),
            q = s + i - 1;
          I.push(u, q, w, w, q, q + 1, u, w, q, w, q + 1, q);
        }
      }
    };
    et(i => i);
    et(i => (n - 1) * n + i);
    et(i => i * n);
    et(i => i * n + n - 1);
    sonuc.arazi = { p, n: N, i: new Uint16Array(I) };
  }
  // yollar
  const A = new Ag(),
    D = new Ag(),
    dek = [],
    E = B.ke[T],
    dg = new Set();
  for (const e of E) {
    kenarSerit(A, e, ox, oz, duvar, dek);
    if (y.s[e] < 11 || y.s[e] === 14) for (const v of [y.na[e], y.nb[e]]) if (B.karo(y.nx[v] / 10, y.nz[v] / 10) === T) dg.add(v);
  }
  for (let v = 0, q = B._kd?.[T] || []; v < q.length; v++) dg.add(q[v]);
  for (const v of dg) kose(A, v, ox, oz);
  for (const q of B._kg?.[T] || []) {
    const e = y.gk[q],
      w = y.w[e] / 10;
    if (y.s[e] < 9) dek.push([e, y.gt[q] * B.nokta(e).L, 3, 3.4, -w + 0.1, w - 0.1]);
  }
  for (const q of dek) dekalCiz(D, ...q, ox, oz);
  // özel alanlar: pist/apron
  sonuc.yol = A.cik();
  sonuc.dekal = D.cik();
  sonuc.gecit = dek
    .filter(q => q[2] === 3)
    .map(q => {
      const k = B.konum(q[0], q[1], {});
      return [k.x, k.z, k.dx, k.dz, q[5], q[0]];
    });
  // binalar
  const C = new Ag(),
    M = new Kurucu(),
    pno = pakNo(ox + 256, oz + 256),
    P = await pakAl(pno),
    bl = [];
  if (P)
    for (let b = 0; b < P.n; b++)
      if (P.cx[b] >= ox && P.cx[b] < ox + KARO && P.cz[b] >= oz && P.cz[b] < oz + KARO) {
        const i = binaKur(C, M, P, b, pno, ox, oz, duvar);
        bl.push(b);
      }
  sonuc.bina = C.cik();
  sonuc.mimari = modelCik(M);
  sonuc.duvar = F(duvar);
  // dükkânlar (giriş noktaları)
  const dkl = [];
  if (P)
    for (const b of bl) {
      const i = binaBilgi(P, b, pno);
      if (P.t[b] === 19) continue;
      dukkanlar(P, b, pno, i, d => dkl.push(d));
    }
  sonuc.dukkan = dkl;
  sonuc.yapi = P ? bl.filter(b => P.ad[b] || P.t[b] > 2).map(b => [P.t[b], P.ad[b] ? P.adl[P.ad[b]] : '', P.cx[b], P.cz[b], P.al[b], kapiYer(P, b)]) : [];
  // apartman kapıları (ev satın alma/kiralama ve bina girişi)
  sonuc.apt = P ? bl.filter(b => P.t[b] <= 1).map(b => [...kapiYer(P, b), P.kat[b], P.al[b], pno * 10000 + b]) : [];
  // bitki ve sokak eşyası
  const ag = [],
    r = rasgele(tohum(T, 91));
  const yolda = (x, z, p) => {
    const q = B.yakin(x, z, 14, e => y.s[e] !== 13 || true);
    return q && q.d < y.w[q.e] / 10 + p;
  };
  const bin = binaIzgara(P, bl, ox, oz);
  for (let q = B._ka[T], s = B._ka[T + 1]; q < s; q++) {
    const a = B._ks[q],
      x = y.ax[a] / 10,
      z = y.az[a] / 10;
    if (!bin(x, z)) ag.push(x, B.h(x, z), z, 0.8 + r() * 0.5, r() < 0.8 ? 0 : 1, r() * 6.28);
  }
  const G = 8,
    nn = KARO / G;
  for (let j = 0; j < nn; j++)
    for (let i = 0; i < nn; i++) {
      const x = ox + (i + 0.15 + r() * 0.7) * G,
        z = oz + (j + 0.15 + r() * 0.7) * G,
        t = B.tur(x, z);
      let o =
        t === TUR.ORMAN
          ? 0.74
          : t === TUR.MEZAR
            ? 0.3
            : t === TUR.CALI
              ? 0.16
              : t === TUR.CIM
                ? 0.085
                : t === TUR.ASKERI
                  ? 0.07
                  : t === TUR.OKUL
                    ? 0.05
                    : t === TUR.KENT
                      ? 0.022
                      : t === TUR.TARLA
                        ? 0.008
                        : 0;
      if (r() > o * yog) continue;
      const u = r(),
        v = r();
      if (bin(x, z) || yolda(x, z, 1.6)) continue;
      const kot = B.h(x, z);
      if (kot < 0.4) continue;
      ag.push(x, kot, z, 0.7 + u * 0.65, t === TUR.MEZAR ? 2 : t === TUR.ORMAN ? (v < 0.62 ? 1 : 0) : v < 0.72 ? 0 : v < 0.9 ? 1 : 2, v * 43);
    }
  sonuc.agac = F(ag);
  sonuc.esya = esyaKur(T, E, bin, r);
  return sonuc;
}
function modelCik(M) {
  if (!M.p.length) return null;
  const n = M.p.length / 3;
  return { p: F(M.p), n: F(M.n), c: F(M.c), m: F(M.m), i: n > 65535 ? new Uint32Array(M.i) : new Uint16Array(M.i) };
}
function binaIzgara(P, bl, ox, oz) {
  const G = 4,
    n = 132,
    a = new Uint8Array(n * n);
  if (P)
    for (const b of bl) {
      const s = P.bas[b],
        e = P.bas[b + 1];
      let x0 = 1e9,
        x1 = -1e9,
        z0 = 1e9,
        z1 = -1e9;
      for (let i = s; i < e; i++) {
        x0 = Math.min(x0, P.X[i]);
        x1 = Math.max(x1, P.X[i]);
        z0 = Math.min(z0, P.Z[i]);
        z1 = Math.max(z1, P.Z[i]);
      }
      for (let j = Math.floor((z0 - oz) / G) - 1; j <= (z1 - oz) / G + 1; j++)
        for (let i = Math.floor((x0 - ox) / G) - 1; i <= (x1 - ox) / G + 1; i++) {
          if (i < 0 || j < 0 || i >= n || j >= n) continue;
          const x = ox + (i + 0.5) * G,
            z = oz + (j + 0.5) * G;
          let ic = false;
          for (let k = s, l = e - 1; k < e; l = k++) if (P.Z[k] > z !== P.Z[l] > z && x < ((P.X[l] - P.X[k]) * (z - P.Z[k])) / (P.Z[l] - P.Z[k]) + P.X[k]) ic = !ic;
          if (!ic) {
            let d = 9;
            for (let k = s, l = e - 1; k < e; l = k++) {
              const dx = P.X[k] - P.X[l],
                dz = P.Z[k] - P.Z[l],
                q = Math.max(0, Math.min(1, ((x - P.X[l]) * dx + (z - P.Z[l]) * dz) / (dx * dx + dz * dz || 1)));
              d = Math.min(d, Math.hypot(P.X[l] + dx * q - x, P.Z[l] + dz * q - z));
            }
            ic = d < 2.4;
          }
          if (ic) a[j * n + i] = 1;
        }
    }
  return (x, z) => {
    const i = Math.floor((x - ox) / G),
      j = Math.floor((z - oz) / G);
    return (i >= 0 && j >= 0 && i < n && j < n && a[j * n + i] === 1) || (P?.ozel.size > 0 && atlasSaha(x, z));
  };
}
function kapiYer(P, b) {
  // sokağa bakan en uzun kenarın ortası: x,z,nx,nz,y
  const s = P.bas[b],
    n = P.bas[b + 1] - s;
  let en = -1,
    m = -1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      L = Math.hypot(P.X[s + j] - P.X[s + i], P.Z[s + j] - P.Z[s + i]) * ({ 1: 3, 2: 2.5, 0: 1, 3: 0.05 }[P.k[s + i]] || 1);
    if (L > m) {
      m = L;
      en = i;
    }
  }
  const j = (en + 1) % n,
    x0 = P.X[s + en],
    z0 = P.Z[s + en],
    dx = P.X[s + j] - x0,
    dz = P.Z[s + j] - z0,
    L = Math.hypot(dx, dz) || 1,
    t = P.k[s + en] === 2 ? 0.08 : 0.5;
  const x = x0 + dx * t,
    z = z0 + dz * t;
  return [x, z, dz / L, -dx / L, B.h(x, z)];
}
function dukkanlar(P, b, pno, i, f) {
  const s = P.bas[b],
    n = i.n,
    L = P.dk.get(b) || [],
    kot = i.y0;
  for (let e = 0; e < n; e++) {
    if (P.k[s + e] !== 2) continue;
    const j = (e + 1) % n,
      x0 = P.X[s + e],
      z0 = P.Z[s + e],
      dx = P.X[s + j] - x0,
      dz = P.Z[s + j] - z0,
      u = Math.hypot(dx, dz),
      m = Math.max(1, Math.floor(u / 5));
    for (let q = 0; q < m; q++) {
      const g = L.find(a => a[0] === e && a[1] === q),
        sd = tohum(pno * 4096 + b, e, q),
        t = (q + 0.5) / m,
        x = x0 + dx * t,
        z = z0 + dz * t;
      const tip = g ? g[2] : TABELA.sec(sd);
      f({
        x,
        z,
        nx: dz / u,
        nz: -dx / u,
        y: B.h(x, z),
        g: u / m,
        tip,
        ad: g ? g[3] : dukkanAdi(tip, sd),
        gercek: g ? 1 : 0,
        sd,
        dx: dx / u,
        dz: dz / u,
        y0: kot,
        fh: i.fh
      });
    }
  }
}
// sokak lambası, durak, çöp, bank, trafik ışığı, park etmiş araç
function esyaKur(T, E, bin, r) {
  const y = B.y,
    o = { lamba: [], durak: [], isik: [], park: [], kucuk: [] },
    k = {};
  for (const e of E) {
    const s = y.s[e],
      p = B.nokta(e),
      w = y.w[e] / 10;
    if (s > 6 && s !== 9 && s !== 8) continue;
    const a = B.uc(e, 0),
      b = B.uc(e, 1),
      t0 = Math.max(a.cz, 3),
      t1 = p.L - Math.max(b.cz, 3);
    if (s <= 6 || s === 9) {
      const ar = s <= 1 ? 42 : s <= 3 ? 34 : 38;
      let yn = e & 1 ? 1 : -1;
      for (let t = t0 + ar * 0.4; t < t1; t += ar) {
        B.konum(e, t, k);
        const kw = (yn > 0 ? y.kr[e] : y.kl[e]) / 10,
          g = w + (kw > 0.5 ? 0.45 : 1.0),
          x = k.x - k.dz * g * yn,
          z = k.z + k.dx * g * yn;
        if (!bin(x, z) || kw > 0.5) o.lamba.push(x, p.yuk ? k.y : B.h(x, z) + (kw > 0.5 ? KY : 0), z, Math.atan2(k.dz * yn, -k.dx * yn), s <= 3 ? 1 : 0);
        if (s > 2) yn = -yn;
      }
    }
    if ((s === 5 || s === 6 || s === 4 || s === 8) && !p.yuk && w > 2.35)
      for (const yn of [1, -1]) {
        if (y.f[e] & 1 && yn < 0 && w < 3) continue;
        const L = yn > 0 ? [Math.max(t0, a.tR) + 5, Math.min(t1, p.L - b.tL) - 5] : [Math.max(t0, a.tL) + 5, Math.min(t1, p.L - b.tR) - 5];
        if (w < 3.1 && yn < 0) continue;
        for (let t = L[0]; t < L[1]; t += 5.6 + r() * 1.6) {
          if (r() > (s === 4 ? 0.3 : 0.52)) continue;
          B.konum(e, t, k);
          const g = w - 0.98 + ((yn > 0 ? y.kr[e] : y.kl[e]) > 12 ? 0.25 : 0),
            x = k.x - k.dz * g * yn,
            z = k.z + k.dx * g * yn;
          if (bin(x, z)) continue;
          o.park.push(x, B.h(x, z) + LIFT, z, Math.atan2(k.dx, k.dz) + (yn < 0 && !(y.f[e] & 1) ? Math.PI : 0) + (r() - 0.5) * 0.04, r(), r());
        }
      }
    if (s >= 3 && s <= 6 && r() < 0.35 && p.L > 25) {
      const t = t0 + (t1 - t0) * r(),
        yn = r() < 0.5 ? 1 : -1,
        kw = (yn > 0 ? y.kr[e] : y.kl[e]) / 10;
      if (kw > 0.9 && t1 > t0) {
        B.konum(e, t, k);
        const g = w + kw - 0.35,
          x = k.x - k.dz * g * yn,
          z = k.z + k.dx * g * yn;
        o.kucuk.push(x, B.h(x, z) + KY, z, Math.atan2(k.dz * yn, -k.dx * yn), r() < 0.5 ? 0 : 1);
      }
    }
  }
  for (const q of B._kdr?.[T] || []) {
    const e = y.dke[q];
    const n = B.yakin(y.dkx[q], y.dkz[q], 30, a => a === e) || { x: y.dkx[q], z: y.dkz[q], dx: 1, dz: 0, yan: 1 };
    const yn = n.yan >= 0 ? 1 : -1,
      w = y.w[e] / 10,
      kw = (yn > 0 ? y.kr[e] : y.kl[e]) / 10,
      g = w + Math.max(1.0, kw * 0.62),
      x = n.x - n.dz * g * yn,
      z = n.z + n.dx * g * yn;
    o.durak.push({ x, z, y: B.h(x, z) + (kw > 0.3 ? KY : 0.03), ry: Math.atan2(n.dz * yn, -n.dx * yn), ad: y.m.durak[q], e, s: n.s, yn });
  }
  for (const v of B._ki?.[T] || []) {
    const d = B.dugum(v);
    if (d.n < 3) continue;
    for (const q of d.L) {
      const e = q.e;
      if (y.s[e] > 6) continue;
      if (y.f[e] & 1 && !q.ters) continue;
      const t = q.cz + 4.6,
        s = q.ters ? q.uz - t : t;
      if (s < 1 || s > q.uz - 1) continue;
      B.konum(e, s, k);
      const sx = q.ters ? k.dx : -k.dx,
        sz = q.ters ? k.dz : -k.dz,
        g = q.w + 0.5;
      const x = k.x - sz * g,
        z = k.z + sx * g;
      o.isik.push({ x, z, y: (q.yuk ? k.y : B.h(x, z)) + KY, ry: Math.atan2(-sx, -sz), v, e, ters: q.ters, w: q.w });
    }
  }
  const pn = B._kp?.[T] || [];
  for (const q of pn) {
    const x = y.px[q],
      z = y.pz[q],
      t = y.pk[q];
    if (t === 1) o.lamba.push(x, B.h(x, z), z, r() * 6, 0);
    else if (t === 2 || t === 3 || t === 4 || t === 8 || t === 6 || t === 7) o.kucuk.push(x, B.h(x, z), z, r() * 6.28, { 2: 2, 3: 1, 4: 3, 8: 4, 6: 5, 7: 6 }[t]);
  }
  // meydan ve geniş yaya alanı aydınlatması
  const tx = T % B.nx,
    tz = Math.floor(T / B.nx),
    X0 = B.x0 + tx * 512,
    Z0 = B.z0 + tz * 512;
  for (let a = 5; a < 512; a += 9)
    for (let c = 5; c < 512; c += 9) {
      const x = X0 + a,
        z = Z0 + c;
      if (B.tur(x, z) !== 9 || bin(x, z)) continue;
      const L = o.lamba;
      let yk = false;
      for (let q = 0; q < L.length && !yk; q += 5) yk = (L[q] - x) ** 2 + (L[q + 2] - z) ** 2 < 484;
      if (yk || bin(x + 3, z) || bin(x - 3, z) || bin(x, z + 3) || bin(x, z - 3) || B.yakin(x, z, 3.4, e => y.s[e] !== 9)) continue;
      L.push(x, B.h(x, z), z, r() * 6.28, 0);
    }
  o.lamba = F(o.lamba);
  o.park = F(o.park);
  o.kucuk = F(o.kucuk);
  return o;
}
function dagit() {
  // nokta verilerini karolara böl
  const y = B.y,
    T = B.nx * B.nz,
    l = () => Array.from({ length: T }),
    ek = (a, x, z, q) => {
      const t = B.karo(x, z);
      if (t >= 0 && t < T && x >= B.x0 && x < B.x0 + B.nx * KARO) (a[t] ||= []).push(q);
    };
  B._kd = l();
  for (let v = 0; v < B.N; v++) if (B.dg[v + 1] - B.dg[v] > 1) ek(B._kd, y.nx[v] / 10, y.nz[v] / 10, v);
  B._kg = l();
  for (let q = 0; q < y.gk.length; q++) {
    const k = B.konum(y.gk[q], y.gt[q] * B.uz[y.gk[q]], {});
    ek(B._kg, k.x, k.z, q);
  }
  B._kdr = l();
  for (let q = 0; q < y.dkx.length; q++) ek(B._kdr, y.dkx[q], y.dkz[q], q);
  B._ki = l();
  for (const v of y.isik) ek(B._ki, y.nx[v] / 10, y.nz[v] / 10, v);
  B._kp = l();
  for (let q = 0; q < y.pk.length; q++) ek(B._kp, y.px[q], y.pz[q], q);
  const n = y.ax.length,
    s = (B._ka = new Uint32Array(T + 1)),
    kt = new Int32Array(n);
  for (let q = 0; q < n; q++) {
    const t = B.karo(y.ax[q] / 10, y.az[q] / 10);
    kt[q] = t >= 0 && t < T ? t : 0;
    s[kt[q] + 1]++;
  }
  for (let i = 0; i < T; i++) s[i + 1] += s[i];
  const c = s.slice(0, T);
  B._ks = new Uint32Array(n);
  for (let q = 0; q < n; q++) B._ks[c[kt[q]]++] = q;
}

// ---------- yakın ayrıntı (256 m hücre): balkon, klima, tabela, tente, çatı eşyası ----------
async function ayrinti(cx, cz) {
  const G = 256,
    ox = B.x0 + cx * G,
    oz = B.z0 + cz * G,
    pno = pakNo(ox + 128, oz + 128),
    P = await pakAl(pno),
    M = new Kurucu(),
    TB = [];
  if (!P) return { cx, cz, ox, oz };
  const BL = ['#d9d4c8', '#cfc6b4', '#e4e1da', '#bfae9a', '#a7aaa8', '#c9b8a0'];
  for (let b = 0; b < P.n; b++) {
    if (P.cx[b] < ox || P.cx[b] >= ox + G || P.cz[b] < oz || P.cz[b] >= oz + G) continue;
    const i = binaBilgi(P, b, pno),
      { s0, n, t, y0, H, kat, fh, sd } = i,
      r = rasgele(sd),
      konut = t <= 1 || t === 17 || t === 11,
      top = y0 + H;
    if (t === 19) continue;
    const X = q => P.X[s0 + (q % n)],
      Z = q => P.Z[s0 + (q % n)],
      bt = BL[Math.floor(r() * BL.length)],
      dem = r() < 0.5;
    if (konut && kat >= 2)
      for (let q = 0; q < n; q++) {
        const k = P.k[s0 + q],
          dx = X(q + 1) - X(q),
          dz = Z(q + 1) - Z(q),
          L = Math.hypot(dx, dz);
        if (L < 1.5) continue;
        const nx = dz / L,
          nz = -dx / L,
          ux = dx / L,
          uz = dz / L,
          d = cepheDuz(i, k, L),
          mw = L / d.n,
          ry = Math.atan2(nx, nz);
        if (d.mask)
          for (let m = 0; m < d.n; m++)
            if ((d.mask >> m) & 1)
              for (let f = 1; f < kat; f++) {
                const c = (m + 0.5) * mw,
                  g = Math.min(mw * 0.98, 3.1),
                  de = 0.95,
                  x = X(q) + ux * c + (nx * de) / 2 - ox,
                  z = Z(q) + uz * c + (nz * de) / 2 - oz,
                  y = y0 + f * fh;
                M.yer(x, y, z, ry);
                M.mal(bt, 0.85).kutu(0, -0.02, 0, g, 0.14, de, 0, 63);
                if (dem) {
                  M.mal('#2c2f33', 0.5, 0.6);
                  M.kutu(0, 0.98, de / 2 - 0.03, g, 0.045, 0.045, 0, 53);
                  for (const s of [1, -1]) M.kutu(s * (g / 2 - 0.02), 0.98, 0, 0.04, 0.045, de, 0, 7);
                  const nb = Math.round(g / 0.16);
                  for (let a = 0; a <= nb; a++) M.kutu(-g / 2 + (g * a) / nb, 0.52, de / 2 - 0.03, 0.016, 0.92, 0.016, 0, 19);
                } else {
                  M.mal(bt, 0.85).kutu(0, 0.5, de / 2 - 0.05, g, 0.95, 0.09, 0, 55);
                  for (const s of [1, -1]) M.kutu(s * (g / 2 - 0.045), 0.5, 0, 0.09, 0.95, de, 0, 7);
                }
                const v = r();
                if (v < 0.16) {
                  M.mal(['#c9473c', '#e9e6df', '#3a6ea5', '#d8b24a', '#6b8f5a'][Math.floor(r() * 5)], 0.95);
                  M.kutu((r() - 0.5) * g * 0.4, 0.72, de / 2 + 0.03, 0.7, 0.55, 0.03, 0, 51);
                } else if (v < 0.3) {
                  M.mal('#7a4a30', 0.9).kutu(g * 0.3, 1.05, de / 2 - 0.05, 0.4, 0.16, 0.16);
                  M.mal('#4f7a34', 0.95).kure(g * 0.3, 1.2, de / 2 - 0.05, 0.22, 0.14, 0.12, 6, 4);
                }
              }
        if (k !== 3)
          for (let m = 0; m < d.n; m++)
            for (let f = k === 2 ? 1 : 0; f < kat; f++)
              if (!((d.mask >> m) & 1) && r() < 0.13) {
                const c = (m + 0.5) * mw + mw * 0.36,
                  x = X(q) + ux * c + nx * 0.19 - ox,
                  z = Z(q) + uz * c + nz * 0.19 - oz;
                M.yer(x, y0 + f * fh + 0.45, z, ry);
                M.mal('#dcdcd8', 0.6).kutu(0, 0, 0, 0.8, 0.55, 0.3, 0, 55);
                M.mal('#3a3d40', 0.7).kutu(-0.12, 0, 0.155, 0.42, 0.42, 0.01, 0, 16);
              }
      }
    M.donusum();
    // çatı: su ısıtıcı, çanak, baca
    if (konut && (P.t[b] !== 1 || r() < 0.6)) {
      const x = i.cx - ox + (r() - 0.5) * 2,
        z = i.cz - oz + (r() - 0.5) * 2,
        duz = !kirma(P, i) || t === 11;
      if (duz) {
        if (r() < 0.75) {
          M.mal('#9b9ea1', 0.85)
            .yer(x, top, z, sd * 6)
            .kutu(0, 1.25, 0, 3, 2.5, 2.6, 0, 55);
          M.kutu(0, 2.55, 0, 3.4, 0.12, 3);
        }
        for (let a = 0; a < 1 + r() * 3; a++) {
          M.yer(i.cx - ox + (r() - 0.5) * Math.sqrt(i.al) * 0.6, top, i.cz - oz + (r() - 0.5) * Math.sqrt(i.al) * 0.6, 0);
          M.mal('#1d3350', 0.15, 0.3);
          M.dort([-1, 0.3, 0.9], [1, 0.3, 0.9], [1, 1.3, -0.7], [-1, 1.3, -0.7]);
          M.mal('#d5d8da', 0.35, 0.6).boru([-1.05, 1.5, -0.8], [1.05, 1.5, -0.8], 0.26, 0.26, 10);
          M.mal('#777', 0.6, 0.5);
          for (const s of [0.9, -0.9]) M.boru([s, 0, -0.8], [s, 1.4, -0.8], 0.025, 0.025, 5, false);
        }
      } else {
        const yk = Math.min(2.7, Math.sqrt(i.al) * 0.2);
        M.mal('#b9a48e', 0.9)
          .yer(x, top + yk * 0.4, z)
          .kutu(1, 0.9, 0.6, 0.6, 1.8, 0.6, 0, 55);
      }
      const cn = Math.floor(r() * 3);
      for (let a = 0; a < cn; a++) {
        M.yer(i.cx - ox + (r() - 0.5) * 5, top + (duz ? 1.2 : 1.9), i.cz - oz + (r() - 0.5) * 4, 2.6, -0.5);
        M.mal('#cfd2d4', 0.5, 0.3).torna(
          [
            [0, 0],
            [0.25, 0.06],
            [0.42, 0.17]
          ].reverse(),
          12
        );
        M.torna(
          [
            [0, 0],
            [0.25, 0.06],
            [0.42, 0.17]
          ],
          12
        );
        M.mal('#777', 0.5).boru([0, -0.9, 0], [0, 0, 0], 0.025, 0.025, 5);
      }
      M.donusum();
    }
    dukkanlar(P, b, pno, i, d => TB.push(d));
  }
  // tabelalar
  const yz = Math.min(TB.length, 128),
    S = new Ag();
  let bmp = null;
  for (let q = 0; q < TB.length; q++) {
    const d = TB[q],
      ry = Math.atan2(d.nx, d.nz),
      kat1 = d.y0 + d.fh,
      ust = Math.max(d.y + 2.75, Math.min(kat1 - 0.12, d.y + 3.9)),
      g = Math.min(d.g * 0.94, 6.2),
      h = Math.min(0.78, g / 7),
      y = Math.max(d.y + 2.35, ust - h - 0.05);
    d._y = y;
    M.yer(d.x + d.nx * 0.1 - ox, y + h / 2, d.z + d.nz * 0.1 - oz, ry);
    M.mal(TABELA.zemin(d.tip, d.sd), 0.5).kutu(0, 0, 0, g + 0.08, h + 0.08, 0.2, 0, 47);
    if (q < yz) {
      const c = q % 4,
        s = q >> 2,
        sat = Math.ceil(yz / 4),
        u0 = c / 4 + 0.001,
        u1 = (c + 1) / 4 - 0.001,
        v1 = 1 - s / sat - 0.001,
        v0 = 1 - (s + 1) / sat + 0.001,
        px = (d.dx * g) / 2,
        pz = (d.dz * g) / 2,
        X0 = d.x + d.nx * 0.215 - ox,
        Z0 = d.z + d.nz * 0.215 - oz,
        k = S.s;
      S.v(X0 - px, y, Z0 - pz, d.nx, 0, d.nz, u1, v0, []);
      S.v(X0 + px, y, Z0 + pz, d.nx, 0, d.nz, u0, v0, []);
      S.v(X0 + px, y + h, Z0 + pz, d.nx, 0, d.nz, u0, v1, []);
      S.v(X0 - px, y + h, Z0 - pz, d.nx, 0, d.nz, u1, v1, []);
      S.i.push(k, k + 2, k + 1, k, k + 3, k + 2);
    }
    const w = (d.sd * 97) % 1;
    if (w < 0.34 && [0, 1, 2, 12, 15, 4, 17].includes(d.tip)) {
      M.yer(d.x - ox, y - 0.02, d.z - oz, ry);
      M.mal(['#a8322a', '#2f6b46', '#234a86', '#c98a2b', '#7a7d80'][Math.floor(w * 14.7)], 0.9);
      const e = 1.25,
        a = g / 2;
      M.dort([-a, -0.42, e], [a, -0.42, e], [a, 0, 0.05], [-a, 0, 0.05]);
      M.dort([a, -0.42, e], [-a, -0.42, e], [-a, 0, 0.05], [a, 0, 0.05]);
      M.kutu(0, -0.52, e, g, 0.2, 0.015, 0, 48);
    }
    // kaldırıma taşan tezgâh
    if ((d.tip === 0 || d.tip === 15 || d.tip === 10) && w > 0.3 && w < 0.8) {
      M.yer(d.x + d.nx * 0.55 - ox, d.y + KY, d.z + d.nz * 0.55 - oz, ry);
      const rr = rasgele(d.sd);
      for (let a = -g / 2 + 0.5; a < g / 2 - 0.9; a += 0.56) {
        if (Math.abs(a - g * 0.18) < 0.6) continue;
        M.mal('#8a6238', 0.9).kutu(a, 0.32, 0, 0.5, 0.3, 0.5, 0, 55);
        M.kutu(a, 0.1, 0, 0.44, 0.2, 0.4, 0, 51);
        const c =
          d.tip === 0
            ? ['#c8281e', '#e08a1a', '#7fa32c', '#d7b92a', '#6a2f56', '#e9e0c8', '#3f7a2a'][Math.floor(rr() * 7)]
            : ['#d04a7a', '#f0e6e0', '#e8b820', '#8c4bb0'][Math.floor(rr() * 4)];
        M.mal(c, 0.6);
        for (let u = 0; u < 9; u++) M.kure(a - 0.16 + (u % 3) * 0.16, 0.5, -0.16 + Math.floor(u / 3) * 0.16, 0.085, 0.08, 0.085, 6, 4);
      }
    }
    if ((d.tip === 2 || d.tip === 1 || d.tip === 17) && w > 0.45) {
      const rr = rasgele(d.sd);
      for (let a = -1; a <= 1; a += 2) {
        if (g < 4 && a > 0) continue;
        M.yer(d.x + d.nx * 1.15 + d.dx * a * g * 0.28 - ox, d.y + KY, d.z + d.nz * 1.15 + d.dz * a * g * 0.28 - oz, ry);
        M.mal('#e9e6e0', 0.5).kutu(0, 0.72, 0, 0.62, 0.04, 0.62, 0.015);
        M.mal('#33363a', 0.5, 0.5).boru([0, 0, 0], [0, 0.7, 0], 0.03);
        for (const s of [1, -1]) {
          M.mal(rr() < 0.5 ? '#8a5a34' : '#2f3a44', 0.7).kutu(s * 0.62, 0.45, 0, 0.4, 0.04, 0.4, 0.015);
          M.kutu(s * 0.82, 0.7, 0, 0.03, 0.45, 0.38, 0.01);
          for (const p of [-0.16, 0.16]) for (const v of [-0.16, 0.16]) M.boru([s * 0.62 + p, 0, v], [s * 0.62 + p, 0.44, v], 0.014, 0.014, 5, false);
        }
      }
    }
    M.donusum();
  }
  if (yz && typeof OffscreenCanvas !== 'undefined') {
    const sat = Math.ceil(yz / 4),
      c = new OffscreenCanvas(2048, sat * 64),
      x = c.getContext('2d');
    for (let q = 0; q < yz; q++) TABELA.ciz(x, (q % 4) * 512, (q >> 2) * 64, 512, 64, TB[q]);
    bmp = await createImageBitmap(c, { imageOrientation: 'flipY' });
  }
  return { cx, cz, ox, oz, model: modelCik(M), tabela: bmp ? S.cik() : null, bmp };
}
// uzak silüet: 2048 m paketteki bütün binalar kutu olarak
async function uzak(p) {
  const P = await pakAl(p);
  if (!P) return { p };
  const V = [],
    C = [],
    I = [];
  const ox = B.x0 + (p % 10) * 2048,
    oz = B.z0 + Math.floor(p / 10) * 2048;
  for (let b = 0; b < P.n; b++) {
    if (P.al[b] < 60 || (P.t[b] === 19 && !P.ozel.has(b))) continue;
    const i = binaBilgi(P, b, p);
    let u = 0,
      en = -1;
    for (let q = 0; q < i.n; q++) {
      const j = (q + 1) % i.n,
        l = Math.hypot(P.X[i.s0 + j] - P.X[i.s0 + q], P.Z[i.s0 + j] - P.Z[i.s0 + q]);
      if (l > en) {
        en = l;
        u = Math.atan2(P.Z[i.s0 + j] - P.Z[i.s0 + q], P.X[i.s0 + j] - P.X[i.s0 + q]);
      }
    }
    const c = Math.cos(u),
      s = Math.sin(u);
    let a0 = 1e9,
      a1 = -1e9,
      b0 = 1e9,
      b1 = -1e9;
    for (let q = 0; q < i.n; q++) {
      const x = P.X[i.s0 + q] - i.cx,
        z = P.Z[i.s0 + q] - i.cz,
        m = x * c + z * s,
        w = -x * s + z * c;
      a0 = Math.min(a0, m);
      a1 = Math.max(a1, m);
      b0 = Math.min(b0, w);
      b1 = Math.max(b1, w);
    }
    const o = Math.sqrt(Math.min(1, i.al / ((a1 - a0) * (b1 - b0)))),
      k = V.length / 3;
    for (const y of [i.mn, i.y0 + i.H])
      for (const [m, w] of [
        [a0, b0],
        [a1, b0],
        [a1, b1],
        [a0, b1]
      ]) {
        V.push(i.cx + (m * c - w * s) * o - ox, y, i.cz + (m * s + w * c) * o - oz);
        C.push(i.sd, y === i.mn ? 0 : 1);
      }
    for (let q = 0; q < 4; q++) {
      const j = (q + 1) % 4;
      I.push(k + q, k + 4 + q, k + j, k + j, k + 4 + q, k + 4 + j);
    }
    I.push(k + 4, k + 7, k + 5, k + 5, k + 7, k + 6);
  }
  return { p, ox, oz, v: F(V), c: F(C), i: new Uint32Array(I) };
}

const kuyruk = [];
let calis = false;
async function isle() {
  if (calis) return;
  calis = true;
  while (kuyruk.length) {
    kuyruk.sort((a, b) => a.on - b.on);
    const g = kuyruk.shift();
    try {
      const s = g.is === 'karo' ? await karoKur(g.tx, g.tz, g.yog) : g.is === 'ayrinti' ? await ayrinti(g.cx, g.cz) : await uzak(g.p);
      const T = new Set();
      const gez = o => {
        if (!o || typeof o !== 'object') return;
        if (ArrayBuffer.isView(o)) return void T.add(o.buffer);
        if (typeof ImageBitmap !== 'undefined' && o instanceof ImageBitmap) return void T.add(o);
        if (Array.isArray(o)) return;
        for (const k in o) gez(o[k]);
      };
      gez(s);
      postMessage({ is: g.is, id: g.id, s }, [...T]);
    } catch (h) {
      postMessage({ is: 'hata', id: g.id, m: g.is + ' ' + (h.stack || h) });
    }
    await 0;
  }
  calis = false;
}
self.onmessage = async ({ data: d }) => {
  if (d.is === 'bolge') {
    paket.clear();
    kuyruk.length = 0;
    B = await Bolge.yukle(d.ad);
    dagit();
    postMessage({ is: 'hazir', ad: d.ad });
    return;
  }
  if (d.is === 'iptal') {
    const s = new Set(d.id);
    for (let i = kuyruk.length; i--;) if (s.has(kuyruk[i].id)) kuyruk.splice(i, 1);
    return;
  }
  if (d.is === 'sira') {
    for (const g of kuyruk) if (d.on[g.id] !== undefined) g.on = d.on[g.id];
    return;
  }
  kuyruk.push(d);
  isle();
};
