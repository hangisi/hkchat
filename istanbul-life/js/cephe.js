// Elle kurulan binaların ortak araçları: dokular, cephe levhaları, pencere, tabela
import * as T from '../vendor/three/three.module.js';
import { Kurucu } from './geo.js';
export const zar = t => () => {
  t = (t + 0x6d2b79f5) | 0;
  let q = Math.imul(t ^ (t >>> 15), 1 | t);
  q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q;
  return ((q ^ (q >>> 14)) >>> 0) / 4294967296;
};
export function doku(w, h, f, tekrar = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  if (tekrar) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
export const ton = (r, g, b, k) => `rgb(${(r * k) | 0},${(g * k) | 0},${(b * k) | 0})`;
// nx × ny panellik döşeme; renk(i,j,z) her panelin rengini verir
export const panelDoku = (nx, ny, pw, ph, tohum, renk, derz, leke = 0.05) =>
  doku(nx * pw, ny * ph, (g, w, h) => {
    const z = zar(tohum);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        g.fillStyle = renk(i, j, z);
        g.fillRect(i * pw, j * ph, pw, ph);
        for (let q = 0; q < 26; q++) {
          g.fillStyle = z() < 0.5 ? `rgba(255,255,255,${leke * z()})` : `rgba(0,0,0,${leke * z()})`;
          const a = z() * pw * 0.7,
            b = z() * ph * 0.7;
          g.fillRect(i * pw + a, j * ph + b, (pw - a) * z(), (ph - b) * z());
        }
        g.fillStyle = 'rgba(255,255,255,.22)';
        g.fillRect(i * pw + 2, j * ph + 2, pw - 4, 1);
      }
    g.fillStyle = derz;
    for (let i = 0; i <= nx; i++) g.fillRect(i * pw - 1.5, 0, 3, h);
    for (let j = 0; j <= ny; j++) g.fillRect(0, j * ph - 1.5, w, 3);
  });
// G: yapının yerel grubu; D: adlı malzemeler
export function cepheKur(m, G, D) {
  const kume = {},
    al = ad => (kume[ad] ||= new Kurucu()),
    K = new Kurucu(); // renkli parçalar
  // a,b alt sol/sağ; c,d üst sağ/sol (dışarıdan bakınca). W,H: dokunun metre karşılığı
  const yuz = (ad, a, b, c, d, W, H, us = 0, vs = 0) => {
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      L = Math.hypot(dx, dz) || 1,
      q = p => [(us + ((p[0] - a[0]) * dx + (p[2] - a[2]) * dz) / L) / W, (vs + p[1]) / H];
    al(ad).dort(a, b, c, d, [...q(a), ...q(b), ...q(c), ...q(d)]);
    return us + L;
  };
  const dik = (ad, P, Q, y0, y1, W, H, us = 0) => yuz(ad, [P[0], y0, P[1]], [Q[0], y0, Q[1]], [Q[0], y1, Q[1]], [P[0], y1, P[1]], W, H, us);
  const duzlem = (P, y, asagi, ad, W, H) => {
    const g = ad ? al(ad) : K,
      T3 = T.ShapeUtils.triangulateShape(
        P.map(p => new T.Vector2(p[0], p[1])),
        []
      ),
      k = P.map(p => g.v(p[0], y, p[1], 0, asagi ? -1 : 1, 0, p[0] / (W || 1), p[1] / (H || 1)));
    for (const t of T3) {
      const [a, b, c] = t,
        s = (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]);
      s > 0 !== !asagi ? g.i.push(k[a], k[b], k[c]) : g.i.push(k[a], k[c], k[b]);
    }
  };
  // cephe üzerinde dikdörtgen: P->Q kenarı, t0..t1 metre, dışa of
  const kose4 = (P, Q, t0, t1, y0, y1, of) => {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]),
      x = (Q[0] - P[0]) / L,
      z = (Q[1] - P[1]) / L,
      n = (t, y) => [P[0] + x * t - z * of, y, P[1] + z * t + x * of];
    return [n(t0, y0), n(t1, y0), n(t1, y1), n(t0, y1)];
  };
  const levha = (ad, P, Q, t0, t1, y0, y1, of, W = 1, H = 1) => {
    // kalınlığı olan cephe parçası
    const a = kose4(P, Q, t0, t1, y0, y1, of),
      b = kose4(P, Q, t0, t1, y0, y1, 0),
      g = ad ? al(ad) : K;
    if (ad) yuz(ad, ...a, W, H);
    else g.dort(...a);
    const uv = [0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02, 0.02];
    g.dort(b[0], a[0], a[3], b[3], uv);
    g.dort(a[1], b[1], b[2], a[2], uv);
    g.dort(a[3], a[2], b[2], b[3], uv);
    g.dort(b[0], b[1], a[1], a[0], uv);
  };
  const pencere = (P, Q, t0, t1, y0, y1, of = 0.07, ar = 3.2) => {
    K.mal('#141d22', 0.06, 0.65);
    K.dort(...kose4(P, Q, t0, t1, y0, y1, of));
    K.mal('#596166', 0.4, 0.7);
    const n = Math.max(1, Math.round((t1 - t0) / ar));
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      K.dort(...kose4(P, Q, Math.max(t0, t - 0.06), Math.min(t1, t + 0.06), y0, y1, of + 0.04));
    }
  };
  const tabela = (P, Q, t, y, w, h, s, zem, r, isik = true, of = 0.42) => {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]),
      x = (Q[0] - P[0]) / L,
      z = (Q[1] - P[1]) / L,
      q = m.yazi(s, w, h, zem, r, isik);
    q.position.set(P[0] + x * t - z * of, y, P[1] + z * t + x * of);
    q.rotation.y = Math.atan2(-z, x);
    G.add(q);
    return q;
  };
  const kay = (P, Q, t) => {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    return [P[0] + ((Q[0] - P[0]) * t) / L, P[1] + ((Q[1] - P[1]) * t) / L];
  };
  // örgüleri sahneye koyar; golgesiz: yalnız gölge alan zemin kümeleri
  const bitir = (golgesiz = []) => {
    for (const ad in kume) {
      if (!kume[ad].p.length) continue;
      const h = new T.Mesh(kume[ad].geo(), D[ad]),
        say = D[ad].transparent;
      h.castShadow = !say && !golgesiz.includes(ad);
      h.receiveShadow = !say;
      if (say) h.renderOrder = 4;
      G.add(h);
    }
    G.add(m.mesh(K));
  };
  return { al, K, yuz, dik, duzlem, kose4, levha, pencere, tabela, kay, bitir };
}
