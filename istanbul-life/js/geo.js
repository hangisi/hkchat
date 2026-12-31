// Geometri kurucu: bütün prosedürel modeller (araç, mobilya, şantiye, stadyum...) bununla üretilir.
// Köşe öznitelikleri: konum, normal, uv, renk (rgb), mr (pürüzlülük, metallik, ışıma türü)
import * as T from '../vendor/three/three.module.js';

export const renk = (() => {
  const c = new T.Color(),
    o = {};
  return h => (o[h] ||= (c.set(h), [c.r, c.g, c.b]));
})();

export class Kurucu {
  constructor() {
    this.p = [];
    this.n = [];
    this.u = [];
    this.c = [];
    this.m = [];
    this.i = [];
    this.M = null;
    this.mal('#888');
    this.ox = 0;
    this.oy = 0;
    this.oz = 0;
  }
  mal(r, puruz = 0.7, metal = 0, isik = 0) {
    this.r = typeof r === 'string' ? renk(r) : r;
    this.pz = puruz;
    this.mt = metal;
    this.is = isik;
    return this;
  }
  donusum(m) {
    this.M = m || null;
    if (m) this.N3 = new T.Matrix3().getNormalMatrix(m);
    return this;
  }
  yer(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    const e = new T.Euler(rx, ry, rz, 'YXZ');
    return this.donusum(
      new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(e), typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s))
    );
  }
  v(x, y, z, nx, ny, nz, u = 0, w = 0) {
    if (this.M) {
      const e = this.M.elements,
        q = this.N3.elements;
      const X = e[0] * x + e[4] * y + e[8] * z + e[12],
        Y = e[1] * x + e[5] * y + e[9] * z + e[13],
        Z = e[2] * x + e[6] * y + e[10] * z + e[14];
      const a = q[0] * nx + q[3] * ny + q[6] * nz,
        b = q[1] * nx + q[4] * ny + q[7] * nz,
        c = q[2] * nx + q[5] * ny + q[8] * nz,
        l = Math.hypot(a, b, c) || 1;
      x = X;
      y = Y;
      z = Z;
      nx = a / l;
      ny = b / l;
      nz = c / l;
    }
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    this.u.push(u, w);
    this.c.push(...this.r);
    this.m.push(this.pz, this.mt, this.is);
    return this.p.length / 3 - 1;
  }
  uc(a, b, c) {
    this.i.push(a, b, c);
  }
  // dörtgen: a,b,c,d saat yönü tersine (önden bakınca)
  dort(a, b, c, d, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = d[0] - a[0],
      vy = d[1] - a[1],
      vz = d[2] - a[2];
    let x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx;
    const l = Math.hypot(x, y, z) || 1;
    x /= l;
    y /= l;
    z /= l;
    const k = this.v(...a, x, y, z, uv[0], uv[1]);
    this.v(...b, x, y, z, uv[2], uv[3]);
    this.v(...c, x, y, z, uv[4], uv[5]);
    this.v(...d, x, y, z, uv[6], uv[7]);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
    return k;
  }
  // merkezi (x,y,z) olan kutu; pah>0 ise kenarları yumuşatır; yuz: çizilecek yüzler (px nx py ny pz nz)
  kutu(x, y, z, w, h, d, pah = 0, yuz = 63) {
    const a = w / 2,
      b = h / 2,
      c = d / 2;
    if (pah > 0) return this.pahli(x, y, z, a, b, c, Math.min(pah, a * 0.98, b * 0.98, c * 0.98));
    const P = (i, j, k) => [x + a * i, y + b * j, z + c * k];
    if (yuz & 1) this.dort(P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), [0, 0, d, 0, d, h, 0, h]);
    if (yuz & 2) this.dort(P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), [0, 0, d, 0, d, h, 0, h]);
    if (yuz & 4) this.dort(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), [0, 0, w, 0, w, d, 0, d]);
    if (yuz & 8) this.dort(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), [0, 0, w, 0, w, d, 0, d]);
    if (yuz & 16) this.dort(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), [0, 0, w, 0, w, h, 0, h]);
    if (yuz & 32) this.dort(P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), [0, 0, w, 0, w, h, 0, h]);
    return this;
  }
  pahli(x, y, z, a, b, c, r) {
    // köşeleri yuvarlatılmış kutu: her yüz 3x3 ızgara, normaller küreye doğru
    const f = (o, U, V, W, su, sv, sw) => {
      const k0 = this.p.length / 3,
        us = [-1, -1 + r / su, 1 - r / su, 1],
        vs = [-1, -1 + r / sv, 1 - r / sv, 1];
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const q = [0, 0, 0];
          q[U] = us[i] * su * o;
          q[V] = vs[j] * sv;
          q[W] = sw * o;
          const lim = [a - r, b - r, c - r],
            n = [0, 0, 0],
            t = [0, 0, 0];
          let l = 0;
          for (let e = 0; e < 3; e++) {
            t[e] = Math.max(-lim[e], Math.min(lim[e], q[e]));
            n[e] = q[e] - t[e];
            l += n[e] * n[e];
          }
          l = Math.sqrt(l) || 1;
          this.v(x + t[0] + (n[0] / l) * r, y + t[1] + (n[1] / l) * r, z + t[2] + (n[2] / l) * r, n[0] / l, n[1] / l, n[2] / l, (us[i] + 1) * su, (vs[j] + 1) * sv);
        }
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) {
          const k = k0 + j * 4 + i;
          this.i.push(k, k + 1, k + 5, k, k + 5, k + 4);
        }
    };
    f(1, 0, 1, 2, a, b, c);
    f(-1, 0, 1, 2, a, b, c);
    f(-1, 2, 1, 0, c, b, a);
    f(1, 2, 1, 0, c, b, a);
    // f(±, 2,1,0) dönüş yönü: U=z için işaret ters
    const g = o => {
      const k0 = this.p.length / 3,
        us = [-1, -1 + r / a, 1 - r / a, 1],
        vs = [-1, -1 + r / c, 1 - r / c, 1];
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          const q = [us[i] * a, b * o, -vs[j] * c * o],
            lim = [a - r, b - r, c - r],
            n = [0, 0, 0],
            t = [0, 0, 0];
          let l = 0;
          for (let e = 0; e < 3; e++) {
            t[e] = Math.max(-lim[e], Math.min(lim[e], q[e]));
            n[e] = q[e] - t[e];
            l += n[e] * n[e];
          }
          l = Math.sqrt(l) || 1;
          this.v(x + t[0] + (n[0] / l) * r, y + t[1] + (n[1] / l) * r, z + t[2] + (n[2] / l) * r, n[0] / l, n[1] / l, n[2] / l, (us[i] + 1) * a, (vs[j] + 1) * c);
        }
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) {
          const k = k0 + j * 4 + i;
          this.i.push(k, k + 1, k + 5, k, k + 5, k + 4);
        }
    };
    g(1);
    g(-1);
    return this;
  }
  // iki nokta arası silindir/koni
  boru(a, b, r1, r2 = r1, n = 10, kapak = true) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      L = Math.hypot(...d) || 1;
    d[0] /= L;
    d[1] /= L;
    d[2] /= L;
    const e = Math.abs(d[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
    let s = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
    const l = Math.hypot(...s);
    s = s.map(q => q / l);
    const t = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]];
    const k = this.p.length / 3,
      eg = (r1 - r2) / L;
    for (let i = 0; i <= n; i++) {
      const q = (i / n) * Math.PI * 2,
        c = Math.cos(q),
        w = Math.sin(q),
        nx = s[0] * c + t[0] * w,
        ny = s[1] * c + t[1] * w,
        nz = s[2] * c + t[2] * w;
      this.v(a[0] + nx * r1, a[1] + ny * r1, a[2] + nz * r1, nx + d[0] * eg, ny + d[1] * eg, nz + d[2] * eg, i / n, 0);
      this.v(b[0] + nx * r2, b[1] + ny * r2, b[2] + nz * r2, nx + d[0] * eg, ny + d[1] * eg, nz + d[2] * eg, i / n, L);
    }
    for (let i = 0; i < n; i++) {
      const q = k + i * 2;
      this.i.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
    }
    if (kapak)
      for (const [m, r, o] of [
        [a, r1, -1],
        [b, r2, 1]
      ])
        if (r > 0.002) {
          const c0 = this.v(...m, d[0] * o, d[1] * o, d[2] * o, 0.5, 0.5),
            k2 = c0 + 1;
          for (let i = 0; i <= n; i++) {
            const q = (i / n) * Math.PI * 2,
              c = Math.cos(q),
              w = Math.sin(q);
            this.v(
              m[0] + (s[0] * c + t[0] * w) * r,
              m[1] + (s[1] * c + t[1] * w) * r,
              m[2] + (s[2] * c + t[2] * w) * r,
              d[0] * o,
              d[1] * o,
              d[2] * o,
              0.5 + c / 2,
              0.5 + w / 2
            );
          }
          for (let i = 0; i < n; i++) o > 0 ? this.i.push(c0, k2 + i, k2 + i + 1) : this.i.push(c0, k2 + i + 1, k2 + i);
        }
    return this;
  }
  // profil [[r,y],...] y ekseni etrafında döndürülür
  torna(pr, n = 16, x = 0, y = 0, z = 0, bas = 0, tur = Math.PI * 2) {
    const k = this.p.length / 3,
      m = pr.length;
    for (let i = 0; i <= n; i++) {
      const q = bas + (i / n) * tur,
        c = Math.cos(q),
        s = Math.sin(q);
      for (let j = 0; j < m; j++) {
        const A = pr[Math.max(0, j - 1)],
          B = pr[Math.min(m - 1, j + 1)];
        let nr = B[1] - A[1],
          ny = -(B[0] - A[0]);
        const l = Math.hypot(nr, ny) || 1;
        nr /= l;
        ny /= l;
        this.v(x + pr[j][0] * c, y + pr[j][1], z + pr[j][0] * s, nr * c, ny, nr * s, i / n, j / (m - 1));
      }
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m - 1; j++) {
        const a = k + i * m + j;
        this.i.push(a, a + 1, a + m, a + 1, a + m + 1, a + m);
      }
    return this;
  }
  kure(x, y, z, rx, ry = rx, rz = rx, n = 12, m = 8, a0 = 0, a1 = Math.PI) {
    const k = this.p.length / 3;
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const f = a0 + ((a1 - a0) * j) / m,
          q = (i / n) * Math.PI * 2,
          X = Math.sin(f) * Math.cos(q),
          Y = Math.cos(f),
          Z = Math.sin(f) * Math.sin(q),
          l = Math.hypot(X / rx, Y / ry, Z / rz);
        this.v(x + X * rx, y + Y * ry, z + Z * rz, X / rx / l, Y / ry / l, Z / rz / l, i / n, j / m);
      }
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const a = k + j * (n + 1) + i,
          b = a + n + 1;
        this.i.push(a, a + 1, b, b, a + 1, b + 1);
      }
    return this;
  }
  // çokgen (xz düzleminde [x,z,...]) prizma: y0..y1
  prizma(poly, y0, y1, alt = false, ust = true) {
    const n = poly.length / 2;
    let A = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      A += poly[2 * i] * poly[2 * j + 1] - poly[2 * j] * poly[2 * i + 1];
    }
    const R = [];
    for (let i = 0; i < n; i++) {
      const q = A < 0 ? i : n - 1 - i;
      R.push([poly[2 * q], poly[2 * q + 1]]);
    }
    for (let i = 0; i < n; i++) {
      const a = R[i],
        b = R[(i + 1) % n],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      this.dort([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [0, 0, L, 0, L, y1 - y0, 0, y1 - y0]);
    }
    const t = T.ShapeUtils.triangulateShape(
      R.map(q => new T.Vector2(q[0], q[1])),
      []
    );
    for (const [y, o, s] of [
      [y1, 1, ust],
      [y0, -1, alt]
    ])
      if (s) {
        const k = this.p.length / 3;
        for (const q of R) this.v(q[0], y, q[1], 0, o, 0, q[0], q[1]);
        for (const f of t) {
          const [a, b, c] = f,
            s2 = (R[b][0] - R[a][0]) * (R[c][1] - R[a][1]) - (R[c][0] - R[a][0]) * (R[b][1] - R[a][1]);
          s2 < 0 === o > 0 ? this.i.push(k + a, k + b, k + c) : this.i.push(k + a, k + c, k + b);
        }
      }
    return this;
  }
  // düzgün ızgara yüzeyi: P[j][i]=[x,y,z]; normaller hesaplanır, malzeme fonksiyonu yüz başına
  izgara(P, mal = null, ters = false, kirik = 0.6) {
    const m = P.length,
      n = P[0].length,
      fn = [];
    for (let j = 0; j < m - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        const a = P[j][i],
          b = P[j][i + 1],
          c = P[j + 1][i + 1],
          d = P[j + 1][i];
        const ux = c[0] - a[0],
          uy = c[1] - a[1],
          uz = c[2] - a[2],
          vx = d[0] - b[0],
          vy = d[1] - b[1],
          vz = d[2] - b[2];
        const s = ters ? -1 : 1;
        fn.push([(uy * vz - uz * vy) * s, (uz * vx - ux * vz) * s, (ux * vy - uy * vx) * s]);
      }
    const bir = q => {
      const l = Math.hypot(...q);
      return l > 1e-9 ? [q[0] / l, q[1] / l, q[2] / l] : [0, 0, 0];
    };
    const fb = fn.map(bir);
    for (let j = 0; j < m - 1; j++)
      for (let i = 0; i < n - 1; i++) {
        const f = j * (n - 1) + i,
          N = fb[f];
        if (!N[0] && !N[1] && !N[2]) continue;
        if (mal && mal(j, i, this) === false) continue;
        const k = [];
        for (const [q, w] of [
          [j, i],
          [j, i + 1],
          [j + 1, i + 1],
          [j + 1, i]
        ]) {
          let t = [0, 0, 0];
          for (const [a, b] of [
            [q - 1, w - 1],
            [q - 1, w],
            [q, w - 1],
            [q, w]
          ])
            if (a >= 0 && b >= 0 && a < m - 1 && b < n - 1) {
              const e = a * (n - 1) + b,
                B = fb[e];
              if (B[0] * N[0] + B[1] * N[1] + B[2] * N[2] > kirik) {
                t[0] += fn[e][0];
                t[1] += fn[e][1];
                t[2] += fn[e][2];
              }
            }
          t = bir(t);
          k.push(this.v(...P[q][w], ...t, w / (n - 1), q / (m - 1)));
        }
        ters ? this.i.push(k[0], k[2], k[1], k[0], k[3], k[2]) : this.i.push(k[0], k[1], k[2], k[0], k[2], k[3]);
      }
    return this;
  }
  geo() {
    const g = new T.BufferGeometry(),
      n = this.p.length / 3;
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.setAttribute('mr', new T.Float32BufferAttribute(this.m, 3));
    g.setIndex(n > 65535 ? new T.Uint32BufferAttribute(this.i, 1) : new T.Uint16BufferAttribute(this.i, 1));
    return g;
  }
}

// köşe rengi + mr özniteliğini kullanan ortak PBR malzeme. isik: 0 yok, 1 her zaman, 2 gece
export function modelMalzeme(ek = {}, uni = {}) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, ...ek });
  m.onBeforeCompile = s => {
    s.uniforms.uGece = uni.gece || { value: 0 };
    s.uniforms.uIslak = uni.islak || { value: 0 };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 mr; varying vec3 vMr;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMr=mr;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMr; uniform float uGece,uIslak;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMr.x,.04,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMr.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=vMr.z>1.5?vColor.rgb*uGece*(vMr.z-1.)*2.:vColor.rgb*vMr.z*1.6;');
  };
  return m;
}
