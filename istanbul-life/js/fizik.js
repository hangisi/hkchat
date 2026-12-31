// Araç fiziği: katı gövde + 4 noktadan süspansiyon, lastik tutunma çemberi, motor/vites, el freni, çarpışma ve hasar
import { U } from './malzeme.js';
const G = 9.81,
  S = (x, a, b) => (x < a ? a : x > b ? b : x);
export class AracFizik {
  constructor(t, dunya, filo) {
    this.t = t;
    this.d = dunya;
    this.f = filo;
    const m = t.m,
      K = m.kutle;
    this.L = m.L;
    this.W = m.W;
    const on = m.tk.filter(q => q.on),
      ar = m.tk.filter(q => !q.on),
      zo = on[0].z,
      za = ar.reduce((a, q) => a + q.z, 0) / ar.length,
      iz = m.moto ? 0.32 : Math.max(0.55, Math.abs(on[0].x));
    this.r = m.tk[0].r;
    this.tk = [
      [iz, zo, 1],
      [-iz, zo, 1],
      [iz, za, 0],
      [-iz, za, 0]
    ];
    this.zm = ((zo + za) / 2) * 0.6;
    this.ks = (K * G) / 4 / 0.11;
    this.ds = 2 * 0.42 * Math.sqrt((this.ks * K) / 4);
    this.dl = 0.24;
    this.p = [t.x, t.y, t.z];
    this.v = [t.vx || Math.sin(t.yon) * t.hiz, 0, t.vz || Math.cos(t.yon) * t.hiz];
    this.q = eul(t.yon, t.eg, t.yat);
    this.w = [0, t.w || 0, 0];
    const h = Math.min(m.H, 1.5);
    this.I = [(K * (this.L ** 2 + h * h)) / 12, (K * (this.L ** 2 + this.W ** 2)) / 12, ((K * (this.W ** 2 + h * h)) / 12) * (m.moto ? 3 : 1.25)];
    this.cg = m.moto ? 0.5 : Math.min(0.95, 0.36 + m.H * 0.13);
    this.vites = 1;
    this.devir = 900;
    this.otomatik = true;
    this.vb = 0;
    const vmax = m.moto ? 42 : K > 5000 ? 27 : K > 2300 ? 38 : t.tip === 'spor' ? 78 : t.tip === 'luks' ? 68 : 40 + m.guc / 5200;
    this.vmax = vmax;
    const n = K > 5000 ? 6 : m.moto ? 5 : 6;
    this.or = Array.from({ length: n }, (_, i) => {
      const son = vmax * 1.04,
        ilk = Math.max(8.5, vmax * 0.19);
      return (6200 * Math.PI) / 30 / ((ilk * (son / ilk) ** (i / (n - 1))) / this.r);
    });
    this.tork = (m.guc / ((5000 * Math.PI) / 30)) * 1.18;
    this.mu = m.moto ? 1.05 : t.tip === 'spor' ? 1.22 : K > 5000 ? 0.82 : 1.0;
    this.carp = 0;
    this.kay = 0;
    this.yer = 4;
    this.motor = true;
  }
  // g: {gaz, fren, dir, el}
  adim(dt, g) {
    const t = this.t,
      n = Math.min(6, Math.max(2, Math.ceil(dt / 0.009))),
      h = dt / n;
    this.carp = 0;
    for (let i = 0; i < n; i++) this.ic(h, g);
    const p = this.p,
      q = this.q,
      v = this.v;
    const e = euler(q);
    t.x = p[0];
    t.y = p[1];
    t.z = p[2];
    t.yon = e[0];
    t.eg = e[1];
    t.yat = e[2];
    t.vx = v[0];
    t.vy = v[1];
    t.vz = v[2];
    t.w = this.w[1];
    const s = Math.sin(t.yon),
      c = Math.cos(t.yon);
    t.hiz = v[0] * s + v[2] * c;
    t.dir = this.dir || 0;
    t.durum[1] = g.fren > 0.05 && this.motor ? 1 : 0;
    this.carpis(dt);
    if (this.motor && t.yakit > 0) t.yakit = Math.max(0, t.yakit - dt * (0.00022 + g.gaz * t.m.guc * 1.05e-7 + Math.abs(t.hiz) * 6e-6) * (t.m.kutle > 5000 ? 1.4 : 1));
  }
  ic(h, g) {
    const t = this.t,
      m = t.m,
      K = m.kutle,
      R = mat(this.q),
      p = this.p,
      v = this.v,
      w = this.w,
      up = [R[1], R[4], R[7]],
      fw = [R[2], R[5], R[8]];
    const hz = v[0] * fw[0] + v[1] * fw[1] + v[2] * fw[2],
      ah = Math.abs(hz);
    const mxd = (m.moto ? 0.5 : 0.62) / (1 + ah * ah * 0.0042);
    this.dir = (this.dir || 0) + S(g.dir * mxd - (this.dir || 0), -h * 2.6, h * 2.6);
    const F = [0, -K * G, 0],
      N = [0, 0, 0];
    const ek = (r, f) => {
      F[0] += f[0];
      F[1] += f[1];
      F[2] += f[2];
      N[0] += r[1] * f[2] - r[2] * f[1];
      N[1] += r[2] * f[0] - r[0] * f[2];
      N[2] += r[0] * f[1] - r[1] * f[0];
    };
    // motor
    let gaz = this.motor && t.yakit > 0 ? g.gaz * (t.hasar > 70 ? 0.55 : 1) : 0,
      fren = g.fren,
      geri = false;
    if (this.otomatik) {
      if (hz < 1.2 && fren > 0.05 && gaz < 0.05) {
        geri = true;
        gaz = fren * 0.6;
        fren = 0;
        if (hz > 0.3) {
          fren = 0.8;
          gaz = 0;
        }
      } else if (hz < -0.6 && gaz > 0.05) {
        fren = Math.max(fren, gaz);
        gaz = 0;
      }
      this.vites = geri ? -1 : Math.max(1, this.vites);
    } else if (this.vites < 0) geri = true;
    const or = this.vites === 0 ? 0 : geri ? -this.or[0] : this.or[this.vites - 1],
      td = ((Math.abs(hz) / this.r) * Math.abs(or) * 30) / Math.PI;
    const hedD = S(Math.max(850 + gaz * (ah < 3 ? 2300 : 500), this.vites === 0 ? 900 + gaz * 5200 : td), 800, 6900);
    this.devir += (hedD - this.devir) * Math.min(1, h * 9);
    if (this.otomatik && !geri) {
      this.vb -= h;
      if (this.vb < 0) {
        if (td > 3100 + gaz * 2300 && this.vites < this.or.length) {
          this.vites++;
          this.vb = 0.5;
          this.degis = 0.16;
        } else if (td < 1500 + gaz * 900 && this.vites > 1) {
          this.vites--;
          this.vb = 0.35;
        }
      }
    }
    this.degis = Math.max(0, (this.degis || 0) - h);
    const eg = S(1 - ((Math.max(td, 1100) - 3900) / 4700) ** 2, 0.25, 1);
    let cek = this.degis > 0 || td > 6800 ? 0 : ((gaz * this.tork * eg * or) / this.r) * 0.88;
    if (gaz < 0.05 && this.vites !== 0 && ah > 0.6) cek -= Math.sign(hz) * K * 0.22 * (6 - Math.min(5, Math.abs(this.vites))) * 0.4;
    const kaygan = this.mu * (1 - 0.32 * U.uIslak.value - 0.55 * U.uKar.value);
    this.yer = 0;
    this.kay = 0;
    const mx = K / 4;
    for (let i = 0; i < 4; i++) {
      const [lx, lz, on] = this.tk[i],
        ly = this.r + this.dl - this.cg,
        r = [R[0] * lx + R[1] * ly + R[2] * (lz - this.zm), R[3] * lx + R[4] * ly + R[5] * (lz - this.zm), R[6] * lx + R[7] * ly + R[8] * (lz - this.zm)],
        cg = this.cgw || (this.cgw = [0, 0, 0]);
      cg[0] = p[0] + up[0] * this.cg + fw[0] * this.zm;
      cg[1] = p[1] + up[1] * this.cg + fw[1] * this.zm;
      cg[2] = p[2] + up[2] * this.cg + fw[2] * this.zm;
      const ax = cg[0] + r[0],
        ay = cg[1] + r[1],
        az = cg[2] + r[2],
        y0 = this.d.zemin(ax, az, ay + 0.25),
        uz = (ay - y0) / Math.max(0.35, up[1]) - this.r,
        sk = this.dl - uz;
      if (sk <= 0) {
        t.sus[i] += (-0.09 - t.sus[i]) * 0.2;
        continue;
      }
      this.yer++;
      const cv = [v[0] + w[1] * r[2] - w[2] * r[1], v[1] + w[2] * r[0] - w[0] * r[2], v[2] + w[0] * r[1] - w[1] * r[0]];
      let yf = this.ks * sk - this.ds * cv[1];
      if (sk > this.dl * 0.92) yf += K * 60 * (sk - this.dl * 0.92);
      yf = S(yf, 0, K * G * 2.6);
      t.sus[i] += (S(sk - 0.11, -0.09, 0.1) - t.sus[i]) * 0.3;
      const d = on ? this.dir : 0,
        cs = Math.cos(d),
        sn = Math.sin(d);
      let fx = fw[0] * cs + R[0] * sn,
        fz = fw[2] * cs + R[6] * sn;
      const l = Math.hypot(fx, fz) || 1;
      fx /= l;
      fz /= l;
      const sx = fz,
        sz = -fx;
      const e = 0.8,
        gx = (this.d.zemin(ax + fx * e, az + fz * e, ay + 0.3) - y0) / e,
        egim = Math.abs(gx) > 0.6 ? 0 : gx;
      const vl = cv[0] * fx + cv[2] * fz,
        vs = cv[0] * sx + cv[2] * sz,
        mak = kaygan * yf;
      let bo = on ? 0 : cek / 2;
      if (m.tk.length && t.tip === 'suv') bo = cek / 4;
      const el = g.el && !on;
      const fr = (fren * (on ? 0.62 : 0.38) * K * 10.5) / 2 + (el ? K * 5 : 0);
      if (fr > 0) bo -= S(((vl * mx) / h) * 0.6, -fr, fr);
      bo -= S(vl, -1, 1) * K * G * 0.0035;
      let ya = S(((-vs * mx) / h) * 0.42, -mak * (el ? 0.42 : 1), mak * (el ? 0.42 : 1));
      if (!g.gaz && !g.fren && ah < 0.4 && Math.abs(egim) > 0.01) bo -= S(((vl * mx) / h) * 0.5, -K * 2, K * 2) + (this.vites === 0 ? 0 : 0);
      const tp = Math.hypot(bo, ya);
      if (tp > mak) {
        const k = mak / tp;
        bo *= k;
        ya *= k;
        this.kay = Math.max(this.kay, S((tp / mak - 1) * 0.8, 0, 1) * Math.min(1, (Math.abs(vs) + Math.abs(el ? vl : 0)) / 4));
      }
      if (el && ah > 4) this.kay = Math.max(this.kay, 0.6);
      ek([r[0], r[1] - uz - this.r * 0.3, r[2]], [fx * bo + sx * ya, egim * bo - egim * yf * 0, fz * bo + sz * ya]);
      ek(r, [-fx * egim * yf * 0.9, yf, -fz * egim * yf * 0.9]);
    }
    const hv = Math.hypot(...v),
      dr = 0.42 * (this.W * m.H * 0.75) + (m.kutle > 5000 ? 1.5 : 0);
    F[0] -= v[0] * hv * dr;
    F[1] -= v[1] * hv * dr * 0.5;
    F[2] -= v[2] * hv * dr;
    if (hz > this.vmax) {
      const k = (hz - this.vmax) * K * 0.8;
      F[0] -= fw[0] * k;
      F[2] -= fw[2] * k;
    }
    // takla önleme ve motosiklet dengesi
    {
      const kd = m.moto ? 26 : this.yer ? 1.2 : 0.5,
        ht = m.moto ? S(-this.dir * ah * 0.16, -0.7, 0.7) : 0;
      const sag = [R[0], R[3], R[6]],
        hu = [sag[0] * Math.sin(ht), Math.cos(ht), sag[2] * Math.sin(ht)];
      const cr = [up[1] * hu[2] - up[2] * hu[1], up[2] * hu[0] - up[0] * hu[2], up[0] * hu[1] - up[1] * hu[0]];
      const k = K * kd * (m.moto ? 1.6 : 2);
      const ro = cr[0] * fw[0] + cr[1] * fw[1] + cr[2] * fw[2],
        wr = w[0] * fw[0] + w[1] * fw[1] + w[2] * fw[2],
        T = ro * k * 4 - wr * k * 0.5;
      N[0] += fw[0] * T;
      N[1] += fw[1] * T;
      N[2] += fw[2] * T;
      if (!this.yer) {
        N[0] += cr[0] * K * 3;
        N[2] += cr[2] * K * 3;
      }
    }
    v[0] += (F[0] / K) * h;
    v[1] += (F[1] / K) * h;
    v[2] += (F[2] / K) * h;
    const nl = [R[0] * N[0] + R[3] * N[1] + R[6] * N[2], R[1] * N[0] + R[4] * N[1] + R[7] * N[2], R[2] * N[0] + R[5] * N[1] + R[8] * N[2]];
    const a = [(nl[0] / this.I[0]) * h, (nl[1] / this.I[1]) * h, (nl[2] / this.I[2]) * h];
    w[0] += R[0] * a[0] + R[1] * a[1] + R[2] * a[2];
    w[1] += R[3] * a[0] + R[4] * a[1] + R[5] * a[2];
    w[2] += R[6] * a[0] + R[7] * a[1] + R[8] * a[2];
    const so = Math.exp(-h * 0.35);
    w[0] *= so;
    w[1] *= so;
    w[2] *= so;
    const wm = 7;
    for (let i = 0; i < 3; i++) w[i] = S(w[i], -wm, wm);
    // kütle merkezine göre ilerlet
    const c = [
        p[0] + up[0] * this.cg + fw[0] * this.zm + v[0] * h,
        p[1] + up[1] * this.cg + fw[1] * this.zm + v[1] * h,
        p[2] + up[2] * this.cg + fw[2] * this.zm + v[2] * h
      ],
      q = this.q,
      hx = (w[0] * h) / 2,
      hy = (w[1] * h) / 2,
      hz2 = (w[2] * h) / 2;
    const Q = [
        q[0] - hx * q[1] - hy * q[2] - hz2 * q[3],
        q[1] + hx * q[0] + hy * q[3] - hz2 * q[2],
        q[2] + hy * q[0] + hz2 * q[1] - hx * q[3],
        q[3] + hz2 * q[0] + hx * q[2] - hy * q[1]
      ],
      l = Math.hypot(...Q);
    this.q = Q.map(e => e / l);
    const R2 = mat(this.q);
    p[0] = c[0] - R2[1] * this.cg - R2[2] * this.zm;
    p[1] = c[1] - R2[4] * this.cg - R2[5] * this.zm;
    p[2] = c[2] - R2[7] * this.cg - R2[8] * this.zm;
    // tavan/gövde zemine gömülmesin
    if (R2[4] < 0.5) {
      const y = this.d.zemin(c[0], c[2], c[1] + 1) + this.W * 0.42;
      if (c[1] < y) {
        p[1] += y - c[1];
        if (v[1] < 0) v[1] *= -0.15;
        v[0] *= 1 - h * 2.5;
        v[2] *= 1 - h * 2.5;
        w[0] *= 1 - h * 3;
        w[2] *= 1 - h * 3;
      }
    } else {
      const y = this.d.zemin(p[0], p[2], p[1] + 1.5) - 0.12;
      if (p[1] < y) {
        p[1] = y;
        if (v[1] < 0) v[1] = 0;
      }
    }
  }
  // itme: temas noktası (x,z), normal (nx,nz), geri sekme
  vur(x, z, nx, nz, e, tur, mk = Infinity) {
    const v = this.v,
      w = this.w,
      K = this.t.m.kutle,
      rx = x - this.p[0],
      rz = z - this.p[2],
      cv0 = v[0] + w[1] * rz,
      cv2 = v[2] - w[1] * rx,
      vn = cv0 * nx + cv2 * nz;
    if (vn >= 0) return 0;
    const rn = rz * nx - rx * nz,
      im = 1 / K + (rn * rn) / this.I[1] + (mk < Infinity ? 1 / mk : 0),
      j = (-(1 + e) * vn) / im;
    v[0] += (j * nx) / K;
    v[2] += (j * nz) / K;
    w[1] += (rn * j) / this.I[1];
    const tx = -nz,
      tz = nx,
      vt = cv0 * tx + cv2 * tz,
      jt = S((-vt / im) * 0.5, -j * 0.35, j * 0.35);
    v[0] += (jt * tx) / K;
    v[2] += (jt * tz) / K;
    w[1] += ((rz * tx - rx * tz) * jt) / this.I[1];
    const g = -vn;
    if (g > 1.4) {
      this.carp = Math.max(this.carp, g);
      this.carpT = tur;
      const h = Math.max(0, g - 2.2) ** 1.35 * 0.85 * (tur === 'insan' ? 0.1 : 1);
      this.t.hasar = Math.min(100, this.t.hasar + h);
      if (g > 3.2 && tur !== 'insan') this.f.ezik(this.t, x, this.p[1] + 0.6, z, Math.min(1.3, g / 13));
    }
    return j;
  }
  carpis() {
    // gövdeyi üç daireyle duvarlara, direklere, ağaçlara karşı sınar
    const t = this.t,
      p = this.p,
      r = this.W / 2,
      n = Math.max(2, Math.ceil((this.L - this.W) / (this.W * 0.8)) + 1),
      y0 = p[1] + 0.1,
      y1 = p[1] + t.m.H,
      o = (this._o ||= {});
    for (let i = 0; i < n; i++) {
      const a = -this.L / 2 + r + ((this.L - 2 * r) * i) / (n - 1),
        s = Math.sin(t.yon),
        c = Math.cos(t.yon),
        x = p[0] + s * a,
        z = p[2] + c * a;
      this.d.it(x, z, r, y0, y1, o);
      if (o.vur) {
        const dx = o.x - x,
          dz = o.z - z;
        p[0] += dx;
        p[2] += dz;
        this.vur(x - o.nx * r, z - o.nz * r, o.nx, o.nz, 0.12, 'duvar');
      }
    }
    const E = this.d.esya.engel || [];
    for (let i = 0; i < E.length; i += 4) {
      const dx = E[i] - p[0],
        dz = E[i + 1] - p[2];
      if (dx * dx + dz * dz > 49 + this.L * this.L) continue;
      this.nokta(E[i], E[i + 1], E[i + 2], 'direk');
    }
    const k = this.d.karoAl(p[0], p[2]);
    if (k?.agac) {
      const A = k.agac;
      for (let i = 0; i < A.length; i += 6) if (Math.abs(A[i] - p[0]) < 8 && Math.abs(A[i + 2] - p[2]) < 8) this.nokta(A[i], A[i + 2], 0.2 * A[i + 3], 'ağaç');
    }
    t.x = p[0];
    t.z = p[2];
    t.vx = this.v[0];
    t.vz = this.v[2];
  }
  nokta(x, z, R, tur, mk) {
    const t = this.t,
      [l, f] = t.yerel(x, z),
      hw = this.W / 2,
      hl = this.L / 2,
      cx = S(l, -hw, hw),
      cz = S(f, -hl, hl),
      dx = l - cx,
      dz = f - cz,
      d = Math.hypot(dx, dz);
    if (d >= R && !(Math.abs(l) < hw && Math.abs(f) < hl)) return 0;
    let nl, nf, pn;
    if (d > 1e-4) {
      nl = -dx / d;
      nf = -dz / d;
      pn = R - d;
    } else {
      const a = hw - Math.abs(l),
        b = hl - Math.abs(f);
      if (a < b) {
        nl = -Math.sign(l);
        nf = 0;
        pn = a + R;
      } else {
        nl = 0;
        nf = -Math.sign(f);
        pn = b + R;
      }
    }
    const s = Math.sin(t.yon),
      c = Math.cos(t.yon),
      nx = nl * c + nf * s,
      nz = -nl * s + nf * c;
    this.p[0] += nx * pn;
    this.p[2] += nz * pn;
    t.x = this.p[0];
    t.z = this.p[2];
    return this.vur(x, z, nx, nz, 0.08, tur, mk);
  }
  duzelt() {
    const e = euler(this.q);
    this.q = eul(e[0], 0, 0);
    this.p[1] = this.d.zemin(this.p[0], this.p[2]) + 0.3;
    this.v = [0, 0, 0];
    this.w = [0, 0, 0];
  }
}
export function eul(y, x, z) {
  const a = Math.cos(y / 2),
    b = Math.sin(y / 2),
    c = Math.cos(x / 2),
    d = Math.sin(x / 2),
    e = Math.cos(z / 2),
    f = Math.sin(z / 2);
  return [a * c * e + b * d * f, a * d * e + b * c * f, b * c * e - a * d * f, a * c * f - b * d * e];
}
export function mat([w, x, y, z]) {
  return [
    1 - 2 * (y * y + z * z),
    2 * (x * y - w * z),
    2 * (x * z + w * y),
    2 * (x * y + w * z),
    1 - 2 * (x * x + z * z),
    2 * (y * z - w * x),
    2 * (x * z - w * y),
    2 * (y * z + w * x),
    1 - 2 * (x * x + y * y)
  ];
}
export function euler(q) {
  const R = mat(q);
  return [Math.atan2(R[2], R[8]), Math.asin(S(-R[5], -1, 1)), Math.atan2(R[3], R[4])];
} // yön, eğim, yatış (YXZ)
// araç-araç çarpışması: iki dizi daire; a fizikli (oyuncu), b kinematik/serbest
export function aracCarp(F, b) {
  const t = F.t,
    r1 = F.W / 2,
    r2 = b.m.W / 2;
  const dx = b.x - t.x,
    dz = b.z - t.z,
    U2 = (t.m.L + b.m.L) / 2 + 0.5;
  if (dx * dx + dz * dz > U2 * U2 || Math.abs(b.y - t.y) > 2.2) return 0;
  const D = (q, r) => {
    const n = Math.max(2, Math.ceil((q.m.L - 2 * r) / (r * 1.5)) + 1),
      s = Math.sin(q.yon),
      c = Math.cos(q.yon),
      o = [];
    for (let i = 0; i < n; i++) {
      const a = -q.m.L / 2 + r + ((q.m.L - 2 * r) * i) / (n - 1);
      o.push([q.x + s * a, q.z + c * a]);
    }
    return o;
  };
  let en = 0,
    E = null;
  for (const p of D(t, r1))
    for (const q of D(b, r2)) {
      const ex = p[0] - q[0],
        ez = p[1] - q[1],
        d = Math.hypot(ex, ez),
        pn = r1 + r2 - d;
      if (pn > en) {
        en = pn;
        E = [ex / (d || 1), ez / (d || 1), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      }
    }
  if (!E) return 0;
  const [nx, nz, x, z] = E,
    mb = b.m.kutle,
    ma = t.m.kutle,
    k = mb / (ma + mb);
  F.p[0] += nx * en * k;
  F.p[2] += nz * en * k;
  b.x -= nx * en * (1 - k);
  b.z -= nz * en * (1 - k);
  const s = Math.sin(b.yon),
    c = Math.cos(b.yon);
  if (b.serbest === undefined || b.serbest <= 0) {
    b.vx = s * b.hiz;
    b.vz = c * b.hiz;
  }
  const v = F.v;
  v[0] -= b.vx;
  v[2] -= b.vz;
  const h0 = b.hasar,
    j = F.vur(x, z, nx, nz, 0.15, 'araç', mb);
  v[0] += b.vx;
  v[2] += b.vz;
  if (j > 0) {
    b.vx -= (j * nx) / mb;
    b.vz -= (j * nz) / mb;
    const rx = x - b.x,
      rz = z - b.z;
    b.w = (b.w || 0) - ((rz * nx - rx * nz) * j) / ((mb * (b.m.L ** 2 + b.m.W ** 2)) / 12);
    const g = j / Math.min(ma, mb);
    if (g > 1.2) {
      b.serbest = 3.5;
      b.hasar = Math.min(100, h0 + g * g * 0.5);
      if (g > 3) F.f.ezik(b, x, b.y + 0.6, z, Math.min(1.2, g / 11));
    } else if (b.mod === 'park') b.serbest = 1.5;
    return g;
  }
  return 0;
}
// serbest kalan (çarpılmış) araç: sürtünmeyle kayar
export function serbestAdim(b, dt, dunya) {
  b.serbest -= dt;
  const s = Math.sin(b.yon),
    c = Math.cos(b.yon);
  let vl = b.vx * s + b.vz * c,
    vs = b.vx * c - b.vz * s;
  vl -= S(vl, -1, 1) * Math.min(Math.abs(vl), 3.2 * dt);
  vs -= S(vs, -1, 1) * Math.min(Math.abs(vs), 8 * dt);
  b.vx = s * vl + c * vs;
  b.vz = c * vl - s * vs;
  b.w *= Math.exp(-dt * 2.6);
  b.yon += b.w * dt;
  b.x += b.vx * dt;
  b.z += b.vz * dt;
  b.hiz = vl;
  const o = dunya.it(b.x, b.z, b.m.W / 2, b.y + 0.1, b.y + b.m.H, {});
  if (o.vur) {
    b.x = o.x;
    b.z = o.z;
    const vn = b.vx * o.nx + b.vz * o.nz;
    if (vn < 0) {
      b.vx -= 1.2 * vn * o.nx;
      b.vz -= 1.2 * vn * o.nz;
    }
  }
  oturt(b, dunya);
}
export function oturt(b, dunya, hz = 1) {
  const s = Math.sin(b.yon),
    c = Math.cos(b.yon),
    l = b.m.L * 0.3,
    w = b.m.W * 0.4,
    q = b.y + 1.2;
  const f = dunya.B.zemin(b.x + s * l, b.z + c * l, q),
    a = dunya.B.zemin(b.x - s * l, b.z - c * l, q),
    e = dunya.B.zemin(b.x + c * w, b.z - s * w, q),
    g = dunya.B.zemin(b.x - c * w, b.z + s * w, q);
  b.y += ((f + a) / 2 + 0.05 - b.y) * hz;
  b.eg += (-Math.atan2(f - a, 2 * l) - b.eg) * hz;
  b.yat += (Math.atan2(e - g, 2 * w) - b.yat) * hz;
}
