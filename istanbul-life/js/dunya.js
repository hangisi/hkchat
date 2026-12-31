// Dünya akışı: karoları işçiden ister, çizer, uzaklaşınca bırakır; çarpışma ve zemin sorgularını sunar.
import * as T from '../vendor/three/three.module.js';
import { Bolge, KARO } from './veri.js';
import { U, araziMalzeme, yolMalzeme, cepheMalzeme, uzakMalzeme, uzakVs } from './malzeme.js';
import { modelMalzeme } from './geo.js';
import { Bitki } from './bitki.js';
import { Esya } from './esya.js';
const G = 16;
export class Dunya {
  constructor(r, sahne, ayar) {
    this.r = r;
    this.s = sahne;
    this.a = ayar;
    this.k = new Map();
    this.k.surum = 0;
    this.ay = new Map();
    this.uz = new Map();
    this.bek = new Map();
    this.no = 0;
    this.gel = [];
    this.kok = new T.Group();
    sahne.add(this.kok);
    this.m = {
      arazi: araziMalzeme(false),
      arUzak: araziMalzeme(true),
      yol: yolMalzeme(false),
      dekal: yolMalzeme(true),
      cephe: cepheMalzeme(),
      uzak: uzakVs(uzakMalzeme()),
      model: modelMalzeme({}, { gece: U.uGece, islak: U.uIslak })
    };
    this.bitki = new Bitki(r, sahne, ayar.agac);
    this.esya = new Esya(this, sahne);
    this.isci = new Worker(new URL('./kur.js', import.meta.url), { type: 'module' });
    this.isci.onmessage = ({ data: d }) => {
      if (d.is === 'hazir') return this._hz?.();
      if (d.is === 'hata') {
        console.error('işçi', d.m);
        const b = this.bek.get(d.id);
        this.bek.delete(d.id);
        return;
      }
      if (this.bek.has(d.id)) this.gel.push(d);
    };
    this.isci.onerror = e => console.error('işçi hatası', e.message, e.filename, e.lineno);
  }
  async bolge(ad, ilerle) {
    this.temizle();
    const h = new Promise(r => (this._hz = r));
    this.isci.postMessage({ is: 'bolge', ad });
    const B = (this.B = await Bolge.yukle(ad, ilerle));
    B.yukselt();
    await h;
    ilerle?.('Şehir kuruluyor');
    U.uBol.value.set(B.x0, B.z0, B.w, B.hh);
    const t = new T.DataTexture(B.t, B.rw, B.rh, T.RedFormat);
    t.magFilter = t.minFilter = T.NearestFilter;
    t.unpackAlignment = 1;
    t.needsUpdate = true;
    U.uTur.value?.dispose();
    U.uTur.value = t;
    const v = (this.var_ = new T.DataTexture(new Uint8Array(B.nx * B.nz), B.nx, B.nz, T.RedFormat));
    v.magFilter = v.minFilter = T.NearestFilter;
    v.unpackAlignment = 1;
    v.needsUpdate = true;
    U.uKaroVar.value = v;
    U.uKaroN.value.set(B.nx, B.nz);
    this.uzakArazi();
    this.su();
    return B;
  }
  temizle() {
    for (const k of this.k.values()) this.at(k);
    this.k.clear();
    this.k.surum++;
    for (const m of [this.ay, this.uz]) {
      for (const q of m.values()) (q.g?.traverse?.(o => o.geometry?.dispose()), q.g && this.kok.remove(q.g));
      m.clear();
    }
    if (this.sabit) {
      this.sabit.traverse(o => o.geometry?.dispose());
      this.kok.remove(this.sabit);
    }
    this.bek.clear();
    this.gel.length = 0;
  }
  uzakArazi() {
    const B = this.B,
      S = (this.sabit = new T.Group());
    this.kok.add(S);
    const g = 32,
      n = 2048 / g + 1;
    for (let pz = 0; pz * 2048 < B.hh; pz++)
      for (let px = 0; px * 2048 < B.w; px++) {
        const ox = B.x0 + px * 2048,
          oz = B.z0 + pz * 2048,
          P = new Float32Array(n * n * 3),
          N = new Float32Array(n * n * 3),
          I = new Uint16Array((n - 1) * (n - 1) * 6);
        let k = 0,
          mn = 1e9,
          mx = -1e9;
        for (let j = 0; j < n; j++)
          for (let i = 0; i < n; i++, k += 3) {
            const x = Math.min(ox + i * g, B.x0 + B.w),
              z = Math.min(oz + j * g, B.z0 + B.hh),
              h = B.h(x, z);
            P[k] = x - ox;
            P[k + 1] = h - 0.25;
            P[k + 2] = z - oz;
            mn = Math.min(mn, h);
            mx = Math.max(mx, h);
            const a = B.h(x + g, z) - B.h(x - g, z),
              b = B.h(x, z + g) - B.h(x, z - g),
              l = Math.hypot(a, 2 * g, b);
            N[k] = -a / l;
            N[k + 1] = (2 * g) / l;
            N[k + 2] = -b / l;
          }
        k = 0;
        for (let j = 0; j < n - 1; j++)
          for (let i = 0; i < n - 1; i++) {
            const a = j * n + i;
            I[k++] = a;
            I[k++] = a + n;
            I[k++] = a + 1;
            I[k++] = a + 1;
            I[k++] = a + n;
            I[k++] = a + n + 1;
          }
        const q = new T.BufferGeometry();
        q.setAttribute('position', new T.BufferAttribute(P, 3));
        q.setAttribute('normal', new T.BufferAttribute(N, 3));
        q.setIndex(new T.BufferAttribute(I, 1));
        q.boundingSphere = new T.Sphere(new T.Vector3(1024, (mn + mx) / 2, 1024), 1460 + (mx - mn) / 2);
        const m = new T.Mesh(q, this.m.arUzak);
        m.position.set(ox, 0, oz);
        S.add(m);
      }
  }
  su() {
    const B = this.B,
      m = (this.sm ||= suMalzeme());
    let deniz = false;
    for (let i = 0; i < B.H.length; i += 37)
      if (B.H[i] < -0.5) {
        deniz = true;
        break;
      }
    if (deniz) {
      const p = new T.Mesh(new T.PlaneGeometry(B.w + 9000, B.hh + 9000, 1, 1).rotateX(-Math.PI / 2), m);
      p.position.set(B.x0 + B.w / 2, 0, B.z0 + B.hh / 2);
      p.renderOrder = 2;
      this.sabit.add(p);
    }
    for (const s of B.m.su || []) {
      if (s.s < 0.3 || s.p.length < 6) continue;
      const V = [];
      for (let i = 0; i < s.p.length; i += 2) V.push(new T.Vector2(s.p[i], s.p[i + 1]));
      const t = T.ShapeUtils.triangulateShape(V, []);
      const g = new T.BufferGeometry();
      g.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          V.flatMap(q => [q.x, 0, q.y]),
          3
        )
      );
      g.setAttribute(
        'normal',
        new T.Float32BufferAttribute(
          V.flatMap(() => [0, 1, 0]),
          3
        )
      );
      const I = [];
      for (const [a, b, c] of t) {
        const k = (V[b].x - V[a].x) * (V[c].y - V[a].y) - (V[c].x - V[a].x) * (V[b].y - V[a].y);
        k > 0 ? I.push(a, c, b) : I.push(a, b, c);
      }
      g.setIndex(I);
      const q = new T.Mesh(g, m);
      q.position.y = s.s;
      q.renderOrder = 2;
      this.sabit.add(q);
    }
  }
  iste(d, an) {
    const id = ++this.no;
    this.bek.set(id, an);
    this.isci.postMessage({ ...d, id });
    return id;
  }
  geo(d, ad) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(d.p, 3));
    g.setAttribute('normal', new T.BufferAttribute(d.n, 3));
    if (d.u) g.setAttribute('uv', new T.BufferAttribute(d.u, 2));
    if (ad === 'yol') g.setAttribute('a4', new T.BufferAttribute(d.a, 4));
    if (ad === 'bina') {
      g.setAttribute('a4', new T.BufferAttribute(d.a, 4));
      const n = d.b.length / 5,
        b = new Float32Array(n * 4),
        c = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        b[i * 4] = d.b[i * 5];
        b[i * 4 + 1] = d.b[i * 5 + 1];
        b[i * 4 + 2] = d.b[i * 5 + 2];
        b[i * 4 + 3] = d.b[i * 5 + 3];
        c[i] = d.b[i * 5 + 4];
      }
      g.setAttribute('b4', new T.BufferAttribute(b, 4));
      g.setAttribute('b5', new T.BufferAttribute(c, 1));
    }
    if (d.c) {
      g.setAttribute('color', new T.BufferAttribute(d.c, 3));
      g.setAttribute('mr', new T.BufferAttribute(d.m, 3));
    }
    g.setIndex(new T.BufferAttribute(d.i, 1));
    return g;
  }
  // odak çevresindeki karoları iste / bırak
  guncelle(x, z, y, hx = 0, hz = 0, irt = 0) {
    const B = this.B;
    if (!B) return;
    const R = this.a.karo * (1 + Math.min(1, irt / 400) * 0.5),
      fx = x + hx * 90,
      fz = z + hz * 90;
    this.odak = { x, z };
    if (!this._sn || Math.hypot(x - this._sx, z - this._sz) > 24 || this._sn < performance.now() - 900) {
      this._sn = performance.now();
      this._sx = x;
      this._sz = z;
      const uz = (t, c, u) => {
        const a = Math.max(c - t, 0, t - c - u);
        return a;
      };
      const ist = (M, no, ox, oz, u, R2, d) => {
        const l = Math.hypot(uz(fx, ox, u), uz(fz, oz, u));
        if (l < R2 && !M.has(no)) {
          const e = { bek: 1, ox, oz };
          e.id = this.iste({ ...d, on: l + (d.is === 'uzak' ? 260 : d.is === 'ayrinti' ? 60 : 0) }, { M, no });
          M.set(no, e);
        }
      };
      for (let j = Math.max(0, Math.floor((fz - R - B.z0) / KARO)); j <= Math.min(B.nz - 1, (fz + R - B.z0) / KARO); j++)
        for (let i = Math.max(0, Math.floor((fx - R - B.x0) / KARO)); i <= Math.min(B.nx - 1, (fx + R - B.x0) / KARO); i++)
          ist(this.k, j * B.nx + i, B.x0 + i * KARO, B.z0 + j * KARO, KARO, R, { is: 'karo', tx: i, tz: j, yog: this.a.bitki });
      const Ra = irt > 160 ? 0 : this.a.ayrinti,
        nx = B.nx * 2,
        nz = B.nz * 2;
      for (let j = Math.max(0, Math.floor((z - Ra - B.z0) / 256)); j <= Math.min(nz - 1, (z + Ra - B.z0) / 256); j++)
        for (let i = Math.max(0, Math.floor((x - Ra - B.x0) / 256)); i <= Math.min(nx - 1, (x + Ra - B.x0) / 256); i++) {
          const l = Math.hypot(uz(x, B.x0 + i * 256, 256), uz(z, B.z0 + j * 256, 256));
          if (l < Ra && !this.ay.has(j * nx + i)) {
            const e = { bek: 1, ox: B.x0 + i * 256, oz: B.z0 + j * 256 };
            e.id = this.iste({ is: 'ayrinti', cx: i, cz: j, on: 60 + l }, { M: this.ay, no: j * nx + i });
            this.ay.set(j * nx + i, e);
          }
        }
      const Ru = this.a.uzak * (1 + Math.min(1, irt / 500));
      for (let j = 0; j * 2048 < B.hh; j++)
        for (let i = 0; i * 2048 < B.w; i++) ist(this.uz, j * 10 + i, B.x0 + i * 2048, B.z0 + j * 2048, 2048, Ru, { is: 'uzak', p: j * 10 + i });
      const birak = (M, u, R2, at) => {
        const ip = [];
        for (const [no, k] of M)
          if (Math.hypot(uz(x, k.ox, u), uz(z, k.oz, u)) > R2) {
            if (k.bek) {
              ip.push(k.id);
              this.bek.delete(k.id);
            }
            at(k);
            M.delete(no);
          }
        if (ip.length) this.isci.postMessage({ is: 'iptal', id: ip });
      };
      birak(this.k, KARO, R * 1.25 + 130, k => {
        if (!k.bek) this.at(k);
      });
      birak(this.ay, 256, Ra * 1.3 + 40, k => {
        if (k.g) {
          this.kok.remove(k.g);
          k.g.traverse(o => {
            o.geometry?.dispose();
            if (o.material?.map) {
              o.material.map.dispose();
              o.material.dispose();
            }
          });
        }
      });
      birak(this.uz, 2048, Ru * 1.25 + 300, k => {
        if (k.g) {
          this.kok.remove(k.g);
          k.g.geometry.dispose();
        }
      });
    }
    let n = this.hizli ? 40 : 1;
    while (n-- && this.gel.length) this.yerlestir(this.gel.shift());
    this.bitki.guncelle(x, z, y, this.k);
    this.esya.guncelle(x, z);
  }
  yerlestir({ is, id, s }) {
    const b = this.bek.get(id);
    this.bek.delete(id);
    if (!b) return;
    const e = b.M.get(b.no);
    if (!e || e.id !== id) return;
    const M = this.m;
    if (is === 'karo') {
      const k = Object.assign(e, s, { bek: 0 }),
        g = (k.g = new T.Group());
      g.position.set(k.ox, 0, k.oz);
      let mn = 1e9,
        mx = -1e9;
      for (let i = 1; i < 1089 * 3; i += 3) {
        mn = Math.min(mn, s.arazi.p[i]);
        mx = Math.max(mx, s.arazi.p[i]);
      }
      const ks = p => new T.Sphere(new T.Vector3(256, (mn + mx) / 2 + p, 256), 390 + (mx - mn) / 2 + p);
      const ek = (d, ad, m, o = {}) => {
        if (!d) return;
        const q = this.geo(d, ad);
        q.boundingSphere = ks(ad === 'bina' || ad === 'mimari' ? 30 : 8);
        const h = new T.Mesh(q, m);
        Object.assign(h, o);
        g.add(h);
        return h;
      };
      ek(s.arazi, '', M.arazi, { receiveShadow: true, renderOrder: 1 });
      ek(s.yol, 'yol', M.yol, { receiveShadow: true, castShadow: false });
      ek(s.dekal, 'yol', M.dekal, { receiveShadow: true, renderOrder: 3 });
      ek(s.bina, 'bina', M.cephe, { castShadow: true, receiveShadow: true });
      ek(s.mimari, 'mimari', M.model, { castShadow: true, receiveShadow: true });
      const p = this.bitki.karo(s.agac, k.ox, k.oz);
      if (p) {
        p.geometry.boundingSphere = ks(12);
        g.add(p);
      }
      k.arazi = k.yol = k.bina = k.mimari = k.dekal = null;
      this.kok.add(g);
      g.updateMatrixWorld(true);
      g.traverse(o => (o.matrixAutoUpdate = false));
      const d = k.duvar,
        c = (k.dg = new Map());
      for (let i = 0; i < d.length; i += 7) {
        const L = Math.hypot(d[i + 2] - d[i], d[i + 3] - d[i + 1]),
          m = Math.ceil(L / 8) || 1;
        let o = -1;
        for (let q = 0; q <= m; q++) {
          const h = Math.floor((d[i] + ((d[i + 2] - d[i]) * q) / m) / G) * 65536 + Math.floor((d[i + 1] + ((d[i + 3] - d[i + 1]) * q) / m) / G);
          if (h !== o) {
            o = h;
            let l = c.get(h);
            if (!l) c.set(h, (l = []));
            l.push(i);
          }
        }
      }
      this.var_.image.data[b.no] = 255;
      this.var_.needsUpdate = true;
      this.k.surum++;
      this.yeniKaro?.(k);
    } else if (is === 'ayrinti') {
      const g = new T.Group();
      g.position.set(s.ox, 0, s.oz);
      if (s.model) {
        const h = new T.Mesh(this.geo(s.model), M.model);
        h.castShadow = h.receiveShadow = true;
        g.add(h);
      }
      if (s.bmp && s.tabela) {
        const t = new T.Texture(s.bmp);
        t.flipY = false;
        t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 8;
        t.generateMipmaps = true;
        t.minFilter = T.LinearMipmapLinearFilter;
        t.needsUpdate = true;
        const m = new T.MeshStandardMaterial({ map: t, roughness: 0.45, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0 });
        m.onBeforeRender = () => {
          m.emissiveIntensity = U.uGece.value * 1.15 * (U.uDukkan.value > 0.02 ? 1 : 0.25);
        };
        g.add(new T.Mesh(this.geo(s.tabela), m));
      }
      e.g = g;
      e.bek = 0;
      this.kok.add(g);
    } else if (is === 'uzak') {
      e.bek = 0;
      if (s.v) {
        const q = new T.BufferGeometry();
        q.setAttribute('position', new T.BufferAttribute(s.v, 3));
        q.setAttribute('aK', new T.BufferAttribute(s.c, 2));
        q.setIndex(new T.BufferAttribute(s.i, 1));
        const m = (e.g = new T.Mesh(q, M.uzak));
        m.position.set(s.ox, 0, s.oz);
        this.kok.add(m);
      }
    }
  }
  at(k) {
    if (!k.g) return;
    this.kok.remove(k.g);
    k.g.traverse(o => o.geometry?.dispose());
    const no = Math.round((k.oz - this.B.z0) / KARO) * this.B.nx + Math.round((k.ox - this.B.x0) / KARO);
    this.var_.image.data[no] = 0;
    this.var_.needsUpdate = true;
    this.k.surum++;
    this.karoGitti?.(k);
  }
  hazir(x, z) {
    const k = this.k.get(this.B.karo(x, z));
    return k && !k.bek;
  }
  karoAl(x, z) {
    const k = this.k.get(this.B.karo(x, z));
    return k && !k.bek ? k : null;
  }
  // tam zemin: arazi/köprü + yol kaplaması + kaldırım yüksekliği
  zemin(x, z, yR = 1e9) {
    const B = this.B;
    let y = B.zemin(x, z, yR),
      kat = B.sonKat;
    if (kat >= 0) {
      const n = B.yakin(x, z, 16, e => e === kat);
      if (n) {
        const w = B.y.w[kat] / 10,
          k = (n.yan > 0 ? B.y.kr[kat] : B.y.kl[kat]) / 10;
        if (n.d > w && k > 0.3) y += 0.15;
        else y += 0.05;
      }
      return y;
    }
    const n = B.yakin(x, z, 13, e => B.y.s[e] < 13 && !(B.y.f[e] & 16));
    this.sonYol = n;
    if (n) {
      const e = n.e,
        w = B.y.w[e] / 10,
        k = (n.yan > 0 ? B.y.kr[e] : B.y.kl[e]) / 10;
      if (n.d <= w) y += 0.05;
      else if (k > 0.3 && n.d < w + k) {
        const u = n.yan > 0,
          a = B.uc(e, 0),
          b = B.uc(e, 1),
          t0 = u ? a.tR : a.tL,
          t1 = B.uz[e] - (u ? b.tL : b.tR);
        y += n.s > t0 - 0.5 && n.s < t1 + 0.5 ? 0.15 : 0.05;
      }
    }
    return y;
  }
  duvarlar(x, z, r, f) {
    // yakın duvar parçaları: f(dizi, i)
    const i0 = Math.floor((x - r) / G),
      i1 = Math.floor((x + r) / G),
      j0 = Math.floor((z - r) / G),
      j1 = Math.floor((z + r) / G),
      g = (this._gr ||= new Set());
    g.clear();
    for (let kz = -1; kz <= 1; kz++)
      for (let kx = -1; kx <= 1; kx++) {
        const k = this.karoAl(x + kx * 300, z + kz * 300);
        if (!k || g.has(k)) continue;
        g.add(k);
        for (let i = i0; i <= i1; i++)
          for (let j = j0; j <= j1; j++) {
            const l = k.dg.get(i * 65536 + j);
            if (l) for (const q of l) f(k.duvar, q);
          }
      }
    if (this.ekDuvar)
      for (let i = 0; i < this.ekDuvar.length; i += 7) {
        const d = this.ekDuvar;
        if (Math.min(d[i], d[i + 2]) < x + r && Math.max(d[i], d[i + 2]) > x - r && Math.min(d[i + 1], d[i + 3]) < z + r && Math.max(d[i + 1], d[i + 3]) > z - r) f(d, i);
      }
  }
  // daireyi duvarlardan dışarı iter; {x,z,vur,nx,nz}
  it(x, z, r, y0, y1, o = {}) {
    o.vur = 0;
    o.nx = o.nz = 0;
    for (let t = 0; t < 3; t++) {
      let h = false;
      this.duvarlar(x, z, r, (d, i) => {
        if (d[i + 4] < y0 + 0.35 || d[i + 5] > y1) return;
        const ax = d[i],
          az = d[i + 1],
          dx = d[i + 2] - ax,
          dz = d[i + 3] - az,
          L = dx * dx + dz * dz || 1e-6;
        let q = ((x - ax) * dx + (z - az) * dz) / L;
        q = q < 0 ? 0 : q > 1 ? 1 : q;
        const ex = x - ax - dx * q,
          ez = z - az - dz * q,
          u = Math.hypot(ex, ez);
        if (u < r) {
          const k = u > 1e-4 ? (r - u) / u : 0;
          if (k) {
            x += ex * k;
            z += ez * k;
            o.nx = ex / u;
            o.nz = ez / u;
          } else {
            const l = Math.sqrt(L);
            x += (dz / l) * r;
            z -= (dx / l) * r;
            o.nx = dz / l;
            o.nz = -dx / l;
          }
          o.vur = 1;
          h = true;
        }
      });
      if (!h) break;
    }
    o.x = x;
    o.z = z;
    return o;
  }
  // ışın: (x,z)->(x2,z2) duvara çarpma oranı (kamera ve görüş için)
  isin(x, y, z, x2, y2, z2) {
    let en = 1;
    const mx = (x + x2) / 2,
      mz = (z + z2) / 2,
      r = Math.hypot(x2 - x, z2 - z) / 2 + 0.5,
      dx = x2 - x,
      dz = z2 - z;
    this.duvarlar(mx, mz, r, (d, i) => {
      const ax = d[i],
        az = d[i + 1],
        bx = d[i + 2] - ax,
        bz = d[i + 3] - az,
        D = dx * bz - dz * bx;
      if (Math.abs(D) < 1e-9) return;
      const t = ((ax - x) * bz - (az - z) * bx) / D,
        u = ((ax - x) * dz - (az - z) * dx) / D;
      if (t > 0 && t < en && u >= 0 && u <= 1) {
        const h = y + (y2 - y) * t;
        if (h < d[i + 4] && h > d[i + 5]) en = t;
      }
    });
    return en;
  }
}
function suMalzeme() {
  const m = new T.MeshStandardMaterial({ color: 0x0c2a33, roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.93 });
  m.onBeforeCompile = s => {
    s.uniforms.uT = U.uT;
    s.uniforms.uRuz = U.uRuz;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vW;uniform float uT,uRuz;float h2(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float dal(vec2 p){return n2(p*.35+uT*vec2(.35,.2))*.55+n2(p*.9-uT*vec2(.3,.5))*.3+n2(p*2.6+uT*vec2(.9,-.6))*.15;}'
      )
      .replace(
        '#include <normal_fragment_maps>',
        'float ds=length(vViewPosition);float e=.12+ds*.004;float a=dal(vW.xz),b=dal(vW.xz+vec2(e,0.)),c=dal(vW.xz+vec2(0.,e));vec3 wn=normalize(vec3((a-b)/e*.55*(.5+uRuz),1.,(a-c)/e*.55*(.5+uRuz)));wn=normalize(mix(wn,vec3(0.,1.,0.),smoothstep(60.,1500.,ds)*.8));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);'
      )
      .replace('#include <color_fragment>', 'diffuseColor.rgb=mix(vec3(.012,.06,.075),vec3(.03,.10,.11),n2(vW.xz*.01));');
  };
  return m;
}
