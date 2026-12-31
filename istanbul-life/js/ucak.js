// Hava araçları: helikopter ve uçak (uçuş fiziği + çizim)
import * as T from '../vendor/three/three.module.js';
import { helikopter, ucak } from './tasit_model.js';
const S = (x, a, b) => (x < a ? a : x > b ? b : x);
const MOD = {};
const model = t => (MOD[t] ||= t === 'heli' ? helikopter(false) : t === 'polisheli' ? helikopter(true) : ucak(t === 'yolcu'));
const ornek1 = (geo, filo, bo, ik) => {
  const q = new T.InstancedBufferGeometry();
  q.index = geo.index;
  for (const k in geo.attributes) q.setAttribute(k, geo.attributes[k]);
  const e = (k, a) => q.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(a), a.length));
  e('iBoya', bo);
  e('iIkinci', ik);
  e('iDurum', [0, 0, 0, 0]);
  e('iPlaka', [(Math.random() * 128) | 0]);
  const m = new T.InstancedMesh(q, filo.mt, 1);
  m.setMatrixAt(0, new T.Matrix4());
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
};
export class HavaArac {
  // sergilenen araç (galeri) ve camdan görünen uçak
  static arac(filo, m, boya) {
    const g = new T.Group(),
      c = new T.Color(boya),
      b = ornek1(m.govde, filo, [c.r, c.g, c.b], [0.9, 0.9, 0.9]);
    g.add(b, new T.Mesh(m.cam, filo.cm));
    for (const w of m.tk) {
      const t = new T.Mesh(filo.tk.geometry, filo.tm);
      t.position.set(w.x, w.y, w.z);
      t.scale.set(w.w / 0.6, w.r, w.r);
      t.castShadow = true;
      g.add(t);
    }
    g.boya = r => {
      c.set(r);
      b.geometry.attributes.iBoya.setXYZ(0, c.r, c.g, c.b);
      b.geometry.attributes.iBoya.needsUpdate = true;
    };
    return g;
  }
  static ucakGor(filo) {
    const m = model('yolcu'),
      g = new T.Group();
    g.add(ornek1(m.govde, filo, [0.94, 0.95, 0.96], [0.75, 0.76, 0.78]), new T.Mesh(m.cam, filo.cm));
    return g;
  }
  constructor(tip, filo, sahne, x, y, z, yon) {
    this.hava = true;
    this.tip = tip;
    this.m = model(tip);
    this.heli = tip.includes('heli');
    this.x = x;
    this.y = y;
    this.z = z;
    this.yon = yon;
    this.eg = this.yat = 0;
    this.vx = this.vy = this.vz = 0;
    this.hiz = 0;
    this.rot = 0;
    this.gaz = 0;
    this.don = 0;
    this.hasar = 0;
    this.yakit = 400;
    this.depo = 400;
    this.m.kutle ||= this.heli ? 3000 : tip === 'yolcu' ? 62000 : 1100;
    this.m.moto = false;
    const g = (this.g = new T.Group());
    g.rotation.order = 'YXZ';
    const im = geo => {
      const q = new T.InstancedBufferGeometry();
      q.index = geo.index;
      for (const k in geo.attributes) q.setAttribute(k, geo.attributes[k]);
      const e = (k, a) => q.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(a), a.length));
      const bo = tip === 'polisheli' ? [0.05, 0.12, 0.32] : tip === 'heli' ? [0.62, 0.05, 0.05] : [0.92, 0.93, 0.94];
      e('iBoya', bo);
      e('iIkinci', tip === 'polisheli' ? [0.9, 0.9, 0.92] : tip === 'yolcu' ? [0.75, 0.76, 0.78] : [0.9, 0.9, 0.9]);
      e('iDurum', [0, 0, 0, 0]);
      e('iPlaka', [0]);
      const m = new T.InstancedMesh(q, filo.mt, 1);
      m.setMatrixAt(0, new T.Matrix4());
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      return m;
    };
    g.add(im(this.m.govde));
    const c = new T.Mesh(this.m.cam, filo.cm);
    c.renderOrder = 4;
    g.add(c);
    if (this.m.pal) {
      this.pal = im(this.m.pal);
      this.pal.position.set(0, this.m.palY || 0, this.m.palZ || 0);
      this.disk = new T.Mesh(
        new T.CircleGeometry(this.heli ? 5.2 : 0.95, 40),
        new T.MeshBasicMaterial({ color: 0x222222, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })
      );
      if (this.heli) this.disk.rotation.x = -Math.PI / 2;
      this.disk.position.copy(this.pal.position);
      g.add(this.pal, this.disk);
    }
    if (this.m.kuy) {
      this.kuy = im(this.m.kuy);
      this.kuy.position.set(...this.m.kuyr);
      g.add(this.kuy);
    }
    this.s = sahne;
    sahne.add(g);
    this.koy();
  }
  sil() {
    this.s.remove(this.g);
    this.silindi = true;
  }
  koy() {
    const g = this.g;
    g.position.set(this.x, this.y, this.z);
    g.rotation.set(this.eg, this.yon, this.yat);
  }
  yerel(x, z) {
    const s = Math.sin(this.yon),
      c = Math.cos(this.yon),
      a = x - this.x,
      b = z - this.z;
    return [a * c - b * s, a * s + b * c];
  }
  dunya(l, i) {
    const s = Math.sin(this.yon),
      c = Math.cos(this.yon);
    return [this.x + l * c + i * s, this.z - l * s + i * c];
  }
  bosta(dt, d) {
    // pilotsuz: motor durur, yere iner
    this.rot = Math.max(0, this.rot - dt * 0.25);
    this.gaz = 0;
    this.pervane(dt);
    const y = d.zemin(this.x, this.z, this.y + 2);
    if (this.y > y + 0.02) {
      this.vy -= 5 * dt;
      this.y = Math.max(y, this.y + this.vy * dt);
      this.x += this.vx * dt;
      this.z += this.vz * dt;
    } else {
      this.vy = 0;
      this.vx *= 0.9;
      this.vz *= 0.9;
      this.eg *= 0.9;
      this.yat *= 0.9;
    }
    this.koy();
  }
  pervane(dt) {
    this.don += this.rot * dt * (this.heli ? 34 : 60);
    if (this.pal) {
      if (this.heli) this.pal.rotation.y = this.don;
      else this.pal.rotation.z = this.don;
      this.disk.material.opacity = this.rot * 0.16;
    }
    if (this.kuy) this.kuy.rotation.x = this.don * 2.3;
  }
  // g: girdi.v ; dönüş: {carp}
  adim(dt, g, d) {
    this.carp = 0;
    const n = Math.max(1, Math.ceil(dt / 0.02));
    for (let i = 0; i < n; i++) this.heli ? this.heliAdim(dt / n, g, d) : this.ucakAdim(dt / n, g, d);
    this.pervane(dt);
    this.koy();
  }
  engel(d, ox, oz, r, h0, h1) {
    const o = d.it(this.x, this.z, r, this.y + h0, this.y + h1, {});
    if (o.vur) {
      const v = this.vx * o.nx + this.vz * o.nz;
      this.x = o.x;
      this.z = o.z;
      if (v < 0) {
        this.vx -= v * 1.3 * o.nx;
        this.vz -= v * 1.3 * o.nz;
        if (-v > 3) {
          this.carp = -v;
          this.hasar = Math.min(100, this.hasar + v * v * 0.5);
        }
      }
    }
  }
  heliAdim(dt, g, d) {
    this.rot = Math.min(1, this.rot + dt * 0.28);
    const h = this.rot > 0.92 ? 1 : 0,
      s = Math.sin(this.yon),
      c = Math.cos(this.yon),
      y0 = d.zemin(this.x, this.z, this.y + 1.5),
      yer = this.y - y0 < 0.06;
    const k = (a, b, q) => a + (b - a) * Math.min(1, dt * q);
    this.eg = k(this.eg, h && !yer ? g.y * 0.42 : 0, 2.2);
    this.yat = k(this.yat, h && !yer ? -g.x * 0.4 : 0, 2.4);
    this.w = k(this.w || 0, h ? g.yaw * 1.2 + g.x * 0.35 : 0, 3);
    if (!yer) this.yon += this.w * dt;
    const kal = h ? (g.yuk ? 5.2 : g.alc ? -5 : 0) : 0,
      hd = kal * 2.2;
    const ay = h ? S((hd - this.vy) * 1.8, -7, 6) : -9.8 * (1 - this.rot * 0.55);
    this.vy += ay * dt;
    const it = Math.tan(this.eg) * 9.81 * 1.5,
      yn = Math.tan(this.yat) * 9.81 * 1.5;
    if (!yer || kal > 0) {
      this.vx += (s * it - c * yn) * dt;
      this.vz += (c * it + s * yn) * dt;
    }
    const su = Math.exp(-dt * (yer ? 5 : 0.1 + 0.0016 * Math.hypot(this.vx, this.vz)));
    this.vx *= su;
    this.vz *= su;
    if (!g.y && !g.x && h) {
      const q = Math.exp(-dt * 0.55);
      this.vx *= q;
      this.vz *= q;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.z += this.vz * dt;
    this.y = Math.min(this.y, 1800);
    const y = d.zemin(this.x, this.z, this.y + 1.5);
    if (this.y < y) {
      if (this.vy < -5) {
        this.carp = -this.vy;
        this.hasar = Math.min(100, this.hasar + this.vy ** 2);
      }
      this.y = y;
      this.vy = Math.max(0, this.vy);
    }
    this.engel(d, 0, 0, 1.6, 0.3, 3.2);
    this.hiz = this.vx * s + this.vz * c;
    this.yakit = Math.max(0, this.yakit - dt * 0.03);
  }
  ucakAdim(dt, g, d) {
    const b = this.tip === 'yolcu',
      K = b ? { v0: 68, vm: 235, iv: 3.4, r: 0.55, p: 0.42 } : { v0: 24, vm: 82, iv: 4.2, r: 1.5, p: 0.95 };
    this.gaz = S(this.gaz + (g.yuk - g.alc) * dt * 0.45, 0, 1);
    this.rot = Math.min(1, this.rot + dt * 0.5) * (this.gaz > 0.01 || this.y > 5 ? 1 : 0.98);
    const s = Math.sin(this.yon),
      c = Math.cos(this.yon),
      y0 = d.zemin(this.x, this.z, this.y + 2),
      yer = this.y - y0 < 0.05;
    const ce = Math.cos(this.eg),
      F = [s * ce, -Math.sin(this.eg), c * ce];
    let v = (this.hv ??= 0);
    const q = S(v / K.v0, 0, 1.4);
    v +=
      (this.gaz * K.iv * this.rot - (v / K.vm) ** 2 * K.iv - (yer ? 0.12 + (g.el || 0) * 5 : 0) * (v > 0.1 ? 1 : 0) + Math.sin(this.eg) * 7 - Math.abs(this.yat) * 0.5) *
      dt;
    v = Math.max(0, v);
    this.hv = v;
    if (yer) {
      this.yon += g.x * dt * S(v * 0.06, 0, 0.5) * (v < 30 ? 1 : 0.35);
      this.yat *= Math.exp(-dt * 6);
      const hd = q > 0.82 && g.y < 0 ? -0.2 : 0;
      this.eg += (hd - this.eg) * Math.min(1, dt * 1.6);
      this.vy = Math.max(0, -Math.sin(this.eg) * v * S(q * 1.3 - 0.75, 0, 1));
      if (g.fren && this.gaz < 0.02) this.hv = Math.max(0, v - dt * (g.y < 0 ? 5 : 0));
    } else {
      const et = S(q, 0, 1);
      this.eg = S(this.eg + g.y * K.p * et * dt - (g.y === 0 ? this.eg * dt * 0.35 : 0), -0.95, 0.95);
      this.yat += -g.x * K.r * et * dt;
      if (!g.x) this.yat *= Math.exp(-dt * 0.9);
      this.yat = S(this.yat, -1.25, 1.25);
      this.yon += (((-Math.sin(this.yat) * 9.81) / Math.max(18, v)) * 1.25 + g.yaw * 0.25) * dt;
      const kal = S(q * q, 0, 1);
      const hv = -Math.sin(this.eg) * v - (1 - kal) * 16 - Math.abs(Math.sin(this.yat)) * 1.5;
      this.vy += (hv - this.vy) * Math.min(1, dt * 2.2);
      if (q < 0.8) this.eg += dt * 0.35 * (1 - q);
    }
    this.x += F[0] * v * dt;
    this.z += F[2] * v * dt;
    this.y = Math.min(9000, this.y + this.vy * dt);
    this.vx = F[0] * v;
    this.vz = F[2] * v;
    const y = d.zemin(this.x, this.z, this.y + 2);
    if (this.y < y) {
      if (this.vy < -6 || Math.abs(this.yat) > 0.5) {
        this.carp = Math.max(-this.vy, 8);
        this.hasar = Math.min(100, this.hasar + this.carp ** 2 * 0.6);
        this.hv *= 0.3;
      }
      this.y = y;
      this.vy = 0;
    }
    const w = Math.hypot(this.vx, this.vz);
    this.engel(d, 0, 0, b ? 2.4 : 1, 0.6, b ? 5 : 2);
    const w2 = Math.hypot(this.vx, this.vz);
    if (this.carp) this.hv = Math.min(this.hv, w2 * 0.4);
    this.hiz = this.hv;
    this.yakit = Math.max(0, this.yakit - dt * 0.02 * (0.3 + this.gaz));
    if (this.yakit <= 0) this.gaz = 0;
    void w;
  }
}
