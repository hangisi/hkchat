// İç mekânlar: gerçekten girilen, dolaşılan, insanların bulunduğu odalar. Her biri açılınca kurulur, çıkınca silinir.
import { ikili } from './oku.js';
import { adimHiz } from './insan.js';
import * as T from '../vendor/three/three.module.js';
import { GLTFLoader } from '../vendor/three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/three/addons/libs/meshopt_decoder.module.js';
import { Kurucu } from './geo.js';
import { U } from './malzeme.js';
import { Dunya } from './dunya.js';
import { ODALAR } from './odalar.js';
export const icTuru = (t, ad = '') =>
  ({
    0: 'market',
    1: 'yemek',
    2: 'kafe',
    3: 'berber',
    4: 'giyim',
    5: 'eczane',
    6: 'banka',
    7: 'galeri',
    8: 'servis',
    12: 'firin',
    17: 'hizli',
    18: 'spor',
    20: 'otel',
    21: 'banka',
    22: 'market',
    23: 'avm',
    24: 'karakol',
    25: 'karakol'
  })[t] || 'dukkan';
const DOKU = 100;
export const D = {
  asfalt: 100,
  parke: 101,
  siva: 102,
  tugla: 103,
  beton: 104,
  tas: 111,
  ahsap: 112,
  karo: 113,
  hali: 114,
  terrazzo: 115,
  mermer: 116,
  ceviz: 117,
  cim: 106
};
export function icMalzeme() {
  // köşe rengi + doku dizisi (mr.z>=100 ise katman)
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
  m.onBeforeCompile = s => {
    s.uniforms.uDoku = U.uDoku;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 mr;varying vec3 vMr;varying vec2 vU;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMr=mr;vU=uv;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vMr;varying vec2 vU;uniform mediump sampler2DArray uDoku;vec4 dk(float k,vec2 u){vec4 c=texture(uDoku,vec3(u,k));c.rgb*=c.rgb*(c.rgb*.305+.682)+.0125;return c;}'
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nfloat ykk=0.;if(vMr.z>99.){vec4 a=dk(floor(vMr.z-99.5),vU*.55);ykk=a.a;diffuseColor.rgb=a.rgb*vColor.rgb*1.35;}'
      )
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMr.x,.04,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMr.y;')
      .replace('#include <emissivemap_fragment>', 'if(vMr.z<99.)totalEmissiveRadiance+=vColor.rgb*vMr.z*1.6;');
  };
  m.customProgramCacheKey = () => 'icmalz';
  return m;
}
// ürün kutuları için etiket atlası
function urunDoku() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d'),
    A = ['SÜTAY', 'BİZ', 'EFSANE', 'DOĞA', 'KÖY', 'ANADOLU', 'LEZZET', 'PINAR', 'TADIM', 'GÜNEŞ', 'BAHÇE', 'USTA', 'SOFRA', 'NEFİS', 'ÇITIR', 'BOĞAZ'],
    R = ['#b8322a', '#d99a1c', '#2f6b3c', '#28507e', '#e9e3d2', '#7a3b63', '#c9602a', '#3d8f93', '#f2ede0', '#5b4636'];
  for (let i = 0; i < 64; i++) {
    const X = (i % 8) * 128,
      Y = (i >> 3) * 128,
      r = R[(i * 7) % 10],
      s = R[(i * 3 + 4) % 10];
    x.fillStyle = r;
    x.fillRect(X, Y, 128, 128);
    x.fillStyle = s;
    i % 3 === 0 ? x.fillRect(X, Y + 74, 128, 54) : i % 3 === 1 ? (x.beginPath(), x.arc(X + 64, Y + 82, 34, 0, 7), x.fill()) : x.fillRect(X + 12, Y + 48, 104, 60);
    x.fillStyle = '#fffdf6';
    x.fillRect(X + 8, Y + 12, 112, 30);
    x.fillStyle = '#1c1a17';
    x.font = '700 22px sans-serif';
    x.textAlign = 'center';
    x.fillText(A[i % 16], X + 64, Y + 35);
    x.fillStyle = 'rgba(255,255,255,.85)';
    x.font = '600 13px sans-serif';
    x.fillText(['Doğal', 'Yeni', '%100', 'Extra', 'Klasik'][i % 5], X + 64, Y + 118);
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const GL = {};
let yuk;
const glb = ad =>
  (GL[ad] ||= new Promise((r, j) => {
    yuk ||= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register(p => {
      p.textureLoader = new T.TextureLoader(p.options.manager); // katı içerik güvenliğinde blob: fetch yasak, <img> serbest
      return { name: 'IL_doku' };
    });
    ikili(new URL(`../assets/esya/${ad}.glb`, import.meta.url).href)
      .then(b => yuk.parseAsync(b, ''))
      .then(g => {
        g.scene.traverse(o => {
          if (o.isMesh) {
            o.castShadow = o.receiveShadow = true;
          }
        });
        r(g.scene);
      })
      .catch(j);
  }));
export class Oda {
  // oda kurucu
  constructor(ic, W, Dd, H) {
    this.ic = ic;
    this.o = ic.o;
    this.W = W;
    this.D = Dd;
    this.H = H;
    this.K = new Kurucu();
    this.uv = [];
    this.d = [];
    this.n = [];
    this.ur = [];
    this.gun = [];
    this.s = ic.sahne;
    this.bek = [];
    this.isik = [];
  }
  duvar(x1, z1, x2, z2, y1 = 99, y0 = -1) {
    this.d.push(x1, z1, x2, z2, y1, y0, 0);
  }
  engel(x, z, w, d, h = 2.4, y0 = -1) {
    const a = w / 2,
      b = d / 2;
    this.duvar(x - a, z - b, x + a, z - b, h, y0);
    this.duvar(x + a, z - b, x + a, z + b, h, y0);
    this.duvar(x + a, z + b, x - a, z + b, h, y0);
    this.duvar(x - a, z + b, x - a, z - b, h, y0);
  }
  // kabuk: zemin, tavan, duvarlar, giriş kapısı (+z), tavan aydınlatması
  kabuk({
    zemin = D.karo,
    zr = '#ffffff',
    zp = 0.35,
    duv = 0,
    dr = '#ece7dc',
    tav = '#f4f2ec',
    kapi = 2.2,
    cam = true,
    panel = true,
    supur = '#4a4038',
    tavan = true
  } = {}) {
    const { K, W, D: L, H } = this,
      a = W / 2,
      b = L / 2;
    K.mal(zr, zp, 0, zemin).kutu(0, -0.05, 0, W, 0.1, L, 0, 4);
    if (tavan) K.mal(tav, 0.9).kutu(0, H + 0.05, 0, W, 0.1, L, 0, 8);
    K.mal(dr, 0.85, 0, duv);
    K.kutu(0, H / 2, -b - 0.05, W, H, 0.1, 0, 16);
    K.kutu(-a - 0.05, H / 2, 0, 0.1, H, L, 0, 1);
    K.kutu(a + 0.05, H / 2, 0, 0.1, H, L, 0, 2);
    const g = cam ? Math.min(a - 0.3, W * 0.42) : kapi / 2;
    const kh = Math.min(2.5, H - 0.3);
    K.kutu((-a - g) / 2, H / 2, b + 0.05, a - g, H, 0.1, 0, 32);
    K.kutu((a + g) / 2, H / 2, b + 0.05, a - g, H, 0.1, 0, 32);
    K.kutu(0, (H + kh) / 2, b + 0.05, g * 2, H - kh, 0.1, 0, 32);
    K.mal('#2b2e31', 0.4, 0.6);
    for (const x of cam ? [-g, -kapi / 2, 0, kapi / 2, g] : [-kapi / 2, 0, kapi / 2]) K.kutu(x, kh / 2, b, 0.07, kh, 0.08);
    K.kutu(0, kh, b, g * 2, 0.08, 0.08);
    K.mal(supur, 0.7);
    K.kutu(0, 0.06, -b + 0.015, W, 0.12, 0.03);
    K.kutu(-a + 0.015, 0.06, 0, 0.03, 0.12, L);
    K.kutu(a - 0.015, 0.06, 0, 0.03, 0.12, L);
    this.duvar(-a, -b, a, -b);
    this.duvar(-a, -b, -a, b);
    this.duvar(a, -b, a, b);
    this.duvar(-a, b, a, b);
    if (panel) {
      const nx = Math.max(1, Math.round(W / 4)),
        nz = Math.max(1, Math.round(L / 4));
      K.mal('#fff6e6', 0.5, 0, 1.6);
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) K.kutu(((i + 0.5) / nx) * W - a, H - 0.02, ((j + 0.5) / nz) * L - b, 1.15, 0.04, 0.32, 0, 8);
    }
    const dis = new T.Mesh(new T.PlaneGeometry(g * 2, kh), new T.MeshBasicMaterial({ map: this.ic.disGor(), toneMapped: false }));
    dis.position.set(0, kh / 2, b + 0.14);
    dis.rotation.y = Math.PI;
    this.s.add(dis);
    this.bas = [0, b - Math.min(3.2, L * 0.26), Math.PI];
    this.nokta(0, b - 0.3, 1.5, 'Dışarı çık', () => this.o.icCikis());
    return this;
  }
  nokta(x, z, r, yazi, f, o = {}) {
    const n = { x, z, r, yazi, f, ...o };
    this.n.push(n);
    return n;
  }
  kisi(tip, x, z, yon = 0, poz = 'dur', o = {}) {
    const k = this.o.insan.ekle(tip, { x, z, y: o.y || 0, yon, poz, alan: 'ic', ...o });
    k.r1 = o.r1 || [1, 1, 1, 0];
    k.gorevliIc = true;
    this.ic.kisi.push(k);
    return k;
  }
  esya(ad, x, z, ry = 0, s = 1, y = 0) {
    this.bek.push(
      glb(ad)
        .then(g => {
          const q = g.clone();
          q.position.set(x, y, z);
          q.rotation.y = ry;
          q.scale.setScalar(s);
          if (this.ic.oda === this || !this.ic.oda) this.s.add(q);
        })
        .catch(() => {})
    );
  }
  yazi(s, x, y, z, w, h, ry = 0, zem = '#1d3d3a', r = '#fff', o = {}) {
    const c = document.createElement('canvas'),
      q = Math.min(1400, Math.max(256, w * 260)) | 0;
    c.width = q;
    c.height = Math.max(48, ((q * h) / w) | 0);
    const g = c.getContext('2d');
    if (zem) {
      g.fillStyle = zem;
      g.fillRect(0, 0, c.width, c.height);
    }
    g.fillStyle = r;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const L = String(s).split('\n');
    let p = (c.height / L.length) * (o.b || 0.62);
    g.font = `${o.k || 700} ${p}px ${o.f || '"Barlow Condensed",sans-serif'}`;
    const mw = Math.max(...L.map(l => g.measureText(l).width));
    if (mw > c.width * 0.92) {
      p *= (c.width * 0.92) / mw;
      g.font = `${o.k || 700} ${p}px ${o.f || '"Barlow Condensed",sans-serif'}`;
    }
    L.forEach((l, i) => g.fillText(l, c.width / 2, (c.height * (i + 0.5)) / L.length));
    o.ciz?.(g, c);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      o.isikli ? new T.MeshBasicMaterial({ map: t, toneMapped: false, transparent: !zem }) : new T.MeshStandardMaterial({ map: t, roughness: 0.6, transparent: !zem })
    );
    m.position.set(x, y, z);
    m.rotation.y = ry;
    if (o.rx) {
      m.rotation.order = 'YXZ';
      m.rotation.x = o.rx;
    }
    this.s.add(m);
    return m;
  }
  // tekrarlı desenli yüzey (çini, namaz halısı): b = [bir karonun eni, boyu] metre
  desen(x, y, z, w, h, ry, rx, b, px, ciz, pr = 0.4) {
    const c = document.createElement('canvas');
    c.width = px[0];
    c.height = px[1];
    ciz(c.getContext('2d'), px[0], px[1]);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(w / b[0], h / b[1]);
    t.anisotropy = 8;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: pr }));
    m.position.set(x, y, z);
    m.rotation.order = 'YXZ';
    m.rotation.set(rx, ry, 0);
    m.receiveShadow = true;
    this.s.add(m);
    return m;
  }
  resim(x, y, z, w, h, ry, ciz) {
    const m = this.yazi('', x, y, z, w, h, ry, '#ffffff', '#000', { ciz });
    return m;
  }
  urun(x, y, z, w, h, d, ry = 0) {
    this.ur.push([x, y, z, w, h, d, ry, (Math.random() * 64) | 0]);
  }
  // dolu raf: iki yüzlü gondol ya da duvar rafı
  raf(x, z, L, ry = 0, tek = false, o = {}) {
    const K = this.K,
      c = Math.cos(ry),
      s = Math.sin(ry),
      dn = tek ? 0.5 : 0.9,
      y = (a, b) => [x + a * c + b * s, z - a * s + b * c],
      H = o.h || 1.75;
    K.yer(x, 0, z, ry);
    K.mal(o.r || '#d9dbd9', 0.5, 0.25);
    K.kutu(0, 0.08, 0, L, 0.16, dn);
    K.kutu(0, H / 2, tek ? -dn / 2 + 0.03 : 0, L, H, 0.05);
    for (const q of [-L / 2, L / 2]) K.kutu(q, H / 2, 0, 0.04, H, dn);
    const kat = Math.max(3, Math.round(H / 0.42));
    for (let i = 1; i <= kat; i++) K.kutu(0, (i * (H - 0.1)) / kat, 0, L, 0.025, dn);
    K.mal('#c8352b', 0.5);
    for (let i = 0; i <= kat; i++) for (const q of tek ? [1] : [1, -1]) K.kutu(0, ((i || 0.3) * (H - 0.1)) / kat - 0.02, q * (dn / 2 + 0.006), L, 0.045, 0.012);
    K.donusum();
    if (!o.bos)
      for (let i = 0; i < kat; i++)
        for (const q of tek ? [1] : [1, -1]) {
          let a = -L / 2 + 0.1;
          const y0 = i ? (i * (H - 0.1)) / kat + 0.013 : 0.165;
          while (a < L / 2 - 0.1) {
            const w = 0.1 + Math.random() * 0.13,
              h = Math.min((H - 0.1) / kat - 0.06, 0.14 + Math.random() * 0.2),
              n = 1 + ((Math.random() * 4) | 0),
              t = (Math.random() * 64) | 0;
            for (let k = 0; k < n && a < L / 2 - w; k++) {
              if (Math.random() > 0.04) {
                const [X, Z] = y(a + w / 2, q * (tek ? 0.02 : dn / 4 + 0.06));
                this.ur.push([X, y0 + h / 2, Z, w * 0.94, h, dn * (tek ? 0.6 : 0.32), ry + (q < 0 ? Math.PI : 0), t]);
              }
              a += w;
            }
          }
        }
    const p = tek ? 0.06 : 0;
    void p;
    const [ax] = [0];
    void ax;
    if (Math.abs(s) > 0.5) this.engel(x, z, dn, L, 1.9);
    else this.engel(x, z, L, dn, 1.9);
  }
  tezgah(x, z, L, d = 0.75, ry = 0, r = '#7a5232', ust = '#d9d4c8', h = 1.02) {
    const K = this.K;
    K.yer(x, 0, z, ry);
    K.mal(r, 0.6, 0, D.ceviz).kutu(0, h / 2, 0, L, h, d);
    K.mal(ust, 0.25, 0, D.mermer).kutu(0, h + 0.025, 0, L + 0.08, 0.05, d + 0.1, 0.01);
    K.donusum();
    Math.abs(Math.sin(ry)) > 0.5 ? this.engel(x, z, d, L, 1.2) : this.engel(x, z, L, d, 1.2);
  }
  kasa(x, y, z, ry = 0) {
    const K = this.K;
    K.yer(x, y, z, ry);
    K.mal('#1d2023', 0.4, 0.2).kutu(0, 0.06, 0, 0.42, 0.12, 0.4, 0.02);
    K.kutu(0, 0.3, 0.02, 0.4, 0.28, 0.03, 0.01);
    K.mal('#9fd6e8', 0.3, 0, 0.8).kutu(0, 0.3, 0.04, 0.35, 0.23, 0.005);
    K.donusum();
  }
  masa(x, z, ry = 0, n = 4, dolu = 0.6, o = {}) {
    const S = (this.sand ||= []);
    const g = o.genis || 1.2,
      K = this.K;
    K.yer(x, 0, z, ry);
    K.mal(o.r || '#8a5a34', 0.45, 0, D.ceviz).kutu(0, 0.74, 0, g, 0.045, 0.75, 0.012);
    K.mal('#25282b', 0.4, 0.7);
    for (const a of [-1, 1]) {
      K.kutu(a * (g / 2 - 0.1), 0.37, 0, 0.05, 0.72, 0.05);
      K.kutu(a * (g / 2 - 0.1), 0.02, 0, 0.06, 0.04, 0.6);
    }
    K.donusum();
    this.engel(x, z, Math.abs(Math.sin(ry)) > 0.5 ? 0.7 : g, Math.abs(Math.sin(ry)) > 0.5 ? g : 0.7, 0.9);
    const c = Math.cos(ry),
      s = Math.sin(ry);
    for (let i = 0; i < n; i++) {
      const a = (i % 2 ? 1 : -1) * (n > 2 ? g / 4 : 0),
        b = i < n / 2 ? 0.68 : -0.68,
        X = x + a * c + b * s,
        Z = z - a * s + b * c,
        yn = ry + (b > 0 ? Math.PI : 0);
      this.esya(o.s || 'chair_dining', X, Z, yn);
      const y = { x: X, z: Z, yon: yn, mx: x, mz: z, dolu: false };
      S.push(y);
      if (Math.random() < dolu) {
        y.dolu = true;
        const t = ['erkek1', 'erkek2', 'kadin1', 'kadin2', 'dede', 'teyze', 'kadin3', 'erkek3'][(Math.random() * 8) | 0];
        this.kisi(t, X, Z, yn, Math.random() < 0.4 ? 'cay' : 'otur', { y: 0, ek: null });
      }
      if (Math.random() < 0.7) this.tabak(x + a * c + b * 0.42 * s, z - a * s + b * 0.42 * c);
    }
  }
  tabak(x, z, y = 0.765, tur = 0) {
    const K = this.K;
    K.mal('#f4f2ee', 0.2).torna(
      [
        [0, y],
        [0.09, y + 0.002],
        [0.12, y + 0.018],
        [0.115, y + 0.02]
      ],
      18,
      x,
      0,
      z
    );
    if (tur) {
      K.mal(['#8a4a22', '#c98a3a', '#6b3a1c', '#d9b27a'][tur % 4], 0.7).kure(x, y + 0.02, z, 0.075, 0.03, 0.075);
      K.mal('#5f8f3a', 0.7).kure(x + 0.05, y + 0.02, z + 0.03, 0.025);
      K.mal('#c8372a', 0.5).kure(x - 0.05, y + 0.02, z + 0.03, 0.022);
    }
  }
  bitir() {
    const m = new T.Mesh(this.K.geo(), this.ic.mal);
    m.castShadow = m.receiveShadow = true;
    this.s.add(m);
    if (this.uv.length) {
    }
    if (this.ur.length) {
      const g = new T.BoxGeometry(1, 1, 1),
        n = this.ur.length,
        h = new T.InstancedMesh(g, this.ic.urunM, n),
        a = new Float32Array(n * 2),
        M = new T.Matrix4(),
        q = new T.Quaternion(),
        e = new T.Euler(),
        p = new T.Vector3(),
        s = new T.Vector3();
      this.ur.forEach((u, i) => {
        h.setMatrixAt(i, M.compose(p.set(u[0], u[1], u[2]), q.setFromEuler(e.set(0, u[6], 0)), s.set(u[3], u[4], u[5])));
        a[i * 2] = u[7] % 8;
        a[i * 2 + 1] = 7 - (u[7] >> 3);
      });
      g.setAttribute('aU', new T.InstancedBufferAttribute(a, 2));
      h.receiveShadow = true;
      h.castShadow = n < 900;
      h.frustumCulled = false;
      this.s.add(h);
    }
    const L = this.isik.length ? this.isik : [[0, this.H + 0.6, 0, '#ffeed4', 20 + this.W * this.D * 0.1, Math.max(this.W, this.D) * 1.3]];
    for (const [x, y, z, r, g, u] of L) {
      const l = new T.PointLight(r, g, u || 14, 1.6);
      l.position.set(x, y, z);
      this.s.add(l);
    }
    const d = this.ic.gun;
    d.shadow.camera.left = d.shadow.camera.bottom = -Math.max(this.W, this.D) * 0.56;
    d.shadow.camera.right = d.shadow.camera.top = Math.max(this.W, this.D) * 0.56;
    d.shadow.camera.far = this.H * 6 + 40;
    d.shadow.camera.updateProjectionMatrix();
    d.position.set(this.W * 0.12, this.H * 2 + 12, this.D * 0.16);
  }
}
export class Ic {
  constructor(o) {
    this.o = o;
    o.icCikis = () => (this.yigin.length ? this.geri() : o.icCik());
    this.kisi = [];
    this.yigin = [];
    this.mal = null;
    this.poz = 1;
    this.t = 0;
    const g = this;
    this.dunya = {
      zemin: (x, z, y) => g.zemin(x, z, y),
      it: Dunya.prototype.it,
      isin: Dunya.prototype.isin,
      duvarlar(x, z, r, f) {
        const d = g.oda?.d || [];
        for (let i = 0; i < d.length; i += 7)
          if (Math.min(d[i], d[i + 2]) < x + r && Math.max(d[i], d[i + 2]) > x - r && Math.min(d[i + 1], d[i + 3]) < z + r && Math.max(d[i + 1], d[i + 3]) > z - r)
            f(d, i);
      },
      karoAl: () => null,
      esya: {},
      B: { tur: () => 0, h: () => 0, zemin: (x, z, y) => g.zemin(x, z, y) }
    };
  }
  tur2(t, ad) {
    return icTuru(t, ad) === 'avm' ? 'dukkan' : icTuru(t, ad);
  }
  zemin(x, z, y = 0) {
    const k = this.oda?.kat;
    return k ? k(x, z, y) : 0;
  }
  hazirla() {
    if (this.mal) return;
    this.mal = icMalzeme();
    const u = (this.urunM = new T.MeshStandardMaterial({ map: urunDoku(), roughness: 0.5 }));
    u.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 aU;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=(uv+aU)/8.;');
    };
    const s = new T.Scene();
    s.background = new T.Color('#cfc8ba');
    s.add(new T.Mesh(new T.BoxGeometry(10, 5, 10), new T.MeshBasicMaterial({ color: '#8f877a', side: T.BackSide })));
    for (let i = 0; i < 6; i++) {
      const m = new T.Mesh(new T.BoxGeometry(1.6, 0.1, 1), new T.MeshBasicMaterial({ color: new T.Color(6, 5.4, 4.6) }));
      m.position.set(((i % 3) - 1) * 3, 2.4, (i > 2 ? 1 : -1) * 2);
      s.add(m);
    }
    const z = new T.Mesh(new T.PlaneGeometry(10, 10).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#5b5148' }));
    z.position.y = -2.4;
    s.add(z);
    this.env = new T.PMREMGenerator(this.o.r).fromScene(s, 0.03).texture;
  }
  disGor() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const x = c.getContext('2d'),
      g = x.createLinearGradient(0, 0, 0, 64),
      gc = this.o.g.gece;
    g.addColorStop(0, gc > 0.5 ? '#0d1626' : '#bcd3e6');
    g.addColorStop(0.55, gc > 0.5 ? '#1c2233' : '#dfe6e6');
    g.addColorStop(0.56, gc > 0.5 ? '#15171b' : '#8b8a86');
    g.addColorStop(1, gc > 0.5 ? '#0c0d10' : '#6b6a68');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  }
  async ac(tur, ad, veri, yig) {
    this.hazirla();
    if (yig) this.yigin.push({ tur: this.tur, ad: this.ad, veri: this.veri, x: this.o.oy.x, z: this.o.oy.z, y: this.o.oy.y, yon: this.o.oy.yon });
    this.temizle();
    this.tur = tur;
    this.ad = ad;
    this.veri = veri;
    this.ugultu = 0.22;
    this.poz = 1;
    this.tavan = 3;
    const s = (this.sahne = new T.Scene());
    s.background = new T.Color(0x0b0b0c);
    s.environment = this.env;
    s.environmentIntensity = 0.75;
    s.add(new T.HemisphereLight(0xfff4e4, 0x8a7560, 0.85));
    const g = (this.gun = new T.DirectionalLight(0xfff1dc, 1.15));
    g.castShadow = true;
    g.shadow.mapSize.set(2048, 2048);
    g.shadow.bias = -0.0006;
    g.shadow.normalBias = 0.03;
    s.add(g, g.target);
    this.oda = null;
    const f = ODALAR[tur] || ODALAR.dukkan;
    const O = f(this, ad, veri);
    O.bitir();
    await Promise.all(O.bek);
    this.oda = O;
    this.guncel = O.guncelle;
    this.tavan = O.H;
    this.bas = O.bas;
    return O;
  }
  async alt(tur, ad, veri) {
    const o = this.o;
    o._km = true;
    await o.karart(1);
    await this.ac(tur, ad, veri, true);
    o.insan.tasi(this.sahne);
    o.oy.koy(this.bas[0], this.bas[1], this.bas[2], 0);
    await o.karart(0);
    o._km = false;
  }
  async geri() {
    const o = this.o;
    o._km = true;
    const q = this.yigin.pop();
    await o.karart(1);
    await this.ac(q.tur, q.ad, q.veri);
    o.insan.tasi(this.sahne);
    o.oy.koy(q.x, q.z, q.yon + Math.PI, q.y);
    await o.karart(0);
    o._km = false;
  }
  temizle() {
    for (const k of this.kisi) this.o.insan.sil(k);
    this.kisi = [];
    this.oda = null;
    if (this.sahne) {
      this.o.insan.tasi(this.o.sahne);
      this.sahne.traverse(m => {
        if (m.isMesh && m.material !== this.mal && m.material !== this.urunM && m.parent === this.sahne) {
          m.geometry.dispose();
          if (m.material.map && m.material !== this.urunM) m.material.map.dispose?.();
        }
      });
      this.gun?.shadow.map?.dispose();
    }
  }
  kapat() {
    this.yigin.length = 0;
    this.temizle();
  }
  etkilesim(x, z, yon) {
    const n = this.oda?.n;
    if (!n) return null;
    let en = null,
      b = 9;
    const y = this.o.oy.y;
    for (const q of n) {
      if (q.kosul && !q.kosul()) continue;
      if (q.y !== undefined && Math.abs(q.y - y) > 2) continue;
      const u = Math.hypot(q.x - x, q.z - z);
      if (u < q.r && u < b) {
        b = u;
        en = q;
      }
    }
    if (en) return { yazi: typeof en.yazi === 'function' ? en.yazi() : en.yazi, f: en.f };
    for (const k of this.kisi)
      if (Math.hypot(k.x - x, k.z - z) < 1.4 && k.soz)
        return {
          yazi: 'Konuş',
          f: () => {
            this.o.ui.balon(k, k.soz[(Math.random() * k.soz.length) | 0]);
          }
        };
    return null;
  }
  guncelle(dt) {
    this.t += dt;
    this.guncel?.(dt, this.t);
    for (const k of this.kisi) {
      if (k.is === 'sersem' || k.is === 'yat') {
        k.sure -= dt;
        k.poz = k.is === 'yat' ? 'yat' : 'sersem';
        if (k.sure < 0) {
          k.is = null;
          k.can = 80;
          k.poz = k.pz0 || 'dur';
        }
      }
      if (k.svur > 0) k.svur -= dt;
      if (k.rota) this.gez(k, dt);
      if (k.konusur && Math.random() < dt * 0.06 && Math.hypot(k.x - this.o.oy.x, k.z - this.o.oy.z) < 7)
        this.o.ui.balon(k, k.konusur[(Math.random() * k.konusur.length) | 0]);
    }
  }
  gez(k, dt) {
    const R = k.rota,
      h = R[(k.ri ||= 0)];
    if (k.dur > 0) {
      k.dur -= dt;
      k.poz = h?.[2] || 'dur';
      k.hiz = 0;
      return;
    }
    const a = h[0] - k.x,
      b = h[1] - k.z,
      u = Math.hypot(a, b),
      v = k.v0 || 1.15;
    if (u < 0.15) {
      if (h[3]) k.dur = h[3];
      if (h[4] !== undefined) k.yon = h[4];
      h[5]?.(k);
      k.ri = (k.ri + 1) % R.length;
      if (k.bir && k.ri === 0) {
        k.rota = null;
        k.poz = 'dur';
        k.sonra?.(k);
      }
      return;
    }
    k.x += (a / u) * v * dt;
    k.z += (b / u) * v * dt;
    let d = Math.atan2(a, b) - k.yon;
    d -= Math.round(d / 6.2832) * 6.2832;
    k.yon += d * Math.min(1, dt * 8);
    k.poz = k.yp || 'yuru';
    k.faz += dt * adimHiz(v);
  }
}
