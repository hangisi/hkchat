// Sultanbeyli merkezin iki ana yapısı, fotoğraflardan ölçülerek: Plato AVM ve belediye başkanlığı.
// Yerel eksen (atlas_saha.js): u güney cephesi boyunca doğuya, v güneye; y zemin kat kotundan.
import * as T from '../vendor/three/three.module.js';
import { U } from './malzeme.js';
import { doku, panelDoku, ton, zar, cepheKur } from './cephe.js';
import { malzemeler } from './atlaspark.js';
import { PLATO, BELEDIYE, icinde } from './atlas_saha.js';
const PI = Math.PI,
  R = Math.random,
  sec = a => a[(R() * a.length) | 0],
  PY = 134, // Plato zemin kotu
  BY = 128; // belediye giriş kotu
let DM;
function mal() {
  if (DM) return DM;
  const A = malzemeler(),
    std = o => new T.MeshStandardMaterial(o),
    beyaz = panelDoku(6, 12, 170, 85, 41, (i, j, z) => ton(238, 238, 234, 0.96 + z() * 0.05), 'rgba(150,154,156,.6)', 0.025),
    tugla = panelDoku(10, 20, 102, 51, 43, (i, j, z) => ton(182, 92, 60, 0.86 + z() * 0.22), 'rgba(88,34,20,.75)', 0.07),
    kose = doku(128, 256, (g, w, h) => {
      const z = zar(6);
      g.fillStyle = '#e6e4de';
      g.fillRect(0, 0, w, h);
      for (let q = 0; q < 1500; q++) {
        g.fillStyle = `rgba(${z() < 0.5 ? '255,255,255' : '120,116,108'},.10)`;
        g.fillRect(z() * w, z() * h, 5, 3);
      }
      for (let i = 0; i < 4; i++) {
        g.fillStyle = 'rgba(96,94,90,.75)';
        g.fillRect(0, i * 64, w, 5);
        g.fillStyle = 'rgba(255,255,255,.7)';
        g.fillRect(0, i * 64 + 5, w, 2);
      }
    }),
    koyuCam = doku(512, 512, (g, w, h) => {
      const z = zar(7);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          g.fillStyle = ton(40, 50, 58, 0.75 + z() * 0.5);
          g.fillRect(i * 128, j * 128, 128, 128);
        }
      g.fillStyle = '#0d1114';
      for (let i = 0; i <= 4; i++) {
        g.fillRect(i * 128 - 2, 0, 4, h);
        g.fillRect(0, i * 128 - 2, w, 4);
      }
    }),
    suCam = doku(512, 512, (g, w, h) => {
      const z = zar(8);
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          g.fillStyle = ton(44, 104, 104, 0.75 + z() * 0.5);
          g.fillRect(i * 128, j * 128, 128, 128);
        }
      g.fillStyle = '#c9cfcd';
      for (let i = 0; i <= 4; i++) {
        g.fillRect(i * 128 - 3, 0, 6, h);
        g.fillRect(0, i * 128 - 3, w, 6);
      }
    }),
    cati = doku(256, 256, (g, w, h) => {
      g.fillStyle = '#e4e6e6';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        g.fillStyle = 'rgba(120,126,130,.55)';
        g.fillRect(i * 64, 0, 3, h);
        g.fillStyle = 'rgba(255,255,255,.8)';
        g.fillRect(i * 64 + 3, 0, 2, h);
      }
    }),
    mozaik = doku(512, 256, (g, w, h) => {
      // siyah zeminde beyaz moloz taş lekeleri
      const z = zar(15);
      g.fillStyle = '#26282b';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 13)
        for (let x = 0; x < w; x += 18) {
          const b = Math.sin(x * 0.031) + Math.sin(x * 0.0123 * 2 + y * 0.03) + Math.sin(y * 0.0245 * 2 - x * 0.0245) > -0.35;
          const k = 0.86 + z() * 0.18;
          g.fillStyle = b ? ton(228, 226, 218, k) : ton(58, 61, 66, k);
          g.fillRect(x + z() * 2, y + z() * 2, 15, 10);
        }
    }),
    arnavut = doku(1024, 1024, (g, w, h) => {
      // açık parke taşı üstünde koyu yay desenleri
      const z = zar(16);
      g.fillStyle = '#7d7b76';
      g.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 12)
        for (let x = 0; x < w; x += 12) {
          let d = 9;
          for (let j = -1; j < 5; j++)
            for (let i = -1; i < 4; i++) {
              const cx = i * 341.3 + (j % 2) * 170.6,
                cy = j * 256;
              if (y < cy) d = Math.min(d, Math.abs(Math.hypot(x - cx, y - cy) - 215));
            }
          const k = 0.88 + z() * 0.2;
          g.fillStyle = d < 9 ? ton(66, 66, 68, k) : ton(178, 173, 163, k);
          g.fillRect(x, y, 11, 11);
        }
    }),
    parke = doku(1024, 1024, (g, w, h) => {
      const z = zar(17);
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 6; x++) {
          const k = 0.88 + z() * 0.2;
          g.fillStyle = z() < 0.35 ? ton(92, 96, 102, k) : ton(142, 146, 150, k);
          g.fillRect(x * 171, y * 128, 170, 127);
        }
      g.fillStyle = 'rgba(50,52,54,.8)';
      for (let y = 0; y <= 8; y++) g.fillRect(0, y * 128 - 1, w, 2);
      for (let x = 0; x <= 6; x++) g.fillRect(x * 171 - 1, 0, 2, h);
    }),
    // ön cephedeki üç beyaz panoya yayılan sarı nilüfer
    nilufer = doku(
      1448,
      1312,
      (g, w, h) => {
        g.fillStyle = '#e9ecec';
        g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(150,158,160,.55)';
        g.lineWidth = 2;
        for (let x = 0; x < w; x += 72.4) g.strokeRect(x, -2, 72.4, h + 4);
        for (let y = 0; y < h; y += 109.3) g.strokeRect(-2, y, w + 4, 109.3);
        const yap = (x, y, rx, ry, a, r) => {
          g.save();
          g.translate(x, y);
          g.rotate(a);
          g.beginPath();
          g.moveTo(0, ry);
          g.bezierCurveTo(-rx * 1.35, ry * 0.45, -rx * 1.2, -ry * 0.75, 0, -ry);
          g.bezierCurveTo(rx * 1.2, -ry * 0.75, rx * 1.35, ry * 0.45, 0, ry);
          g.fillStyle = r;
          g.fill();
          g.restore();
        };
        const cic = (x, y, s) => {
          for (const k of [-1, 1]) {
            yap(x + k * 330 * s, y + 60 * s, 165 * s, 300 * s, k * 0.98, '#efb61d');
            yap(x + k * 215 * s, y - 60 * s, 150 * s, 330 * s, k * 0.52, '#f4c22b');
          }
          yap(x, y - 170 * s, 190 * s, 420 * s, 0, '#f7ca35');
          for (const a of [-0.95, -0.62, -0.3, 0, 0.3, 0.62, 0.95])
            yap(x + Math.sin(a) * 120 * s, y + 210 * s - Math.cos(a) * 170 * s, 22 * s, 175 * s * (1 - Math.abs(a) * 0.25), a, '#fbfaf2');
        };
        cic(w / 2, 720, 1.28);
        for (const x of [0.17, 0.5, 0.83]) cic(w * x, 1218, 0.2);
      },
      false
    ),
    bayrak = doku(
      384,
      256,
      (g, w, h) => {
        g.fillStyle = '#e30a17';
        g.fillRect(0, 0, w, h);
        const d = (x, r, c) => {
          g.fillStyle = c;
          g.beginPath();
          g.arc(x, h / 2, r, 0, 7);
          g.fill();
        };
        d(h * 0.5, h * 0.25, '#fff');
        d(h * 0.5625, h * 0.2, '#e30a17');
        g.fillStyle = '#fff';
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = PI + (i * PI) / 5,
            r = i % 2 ? h * 0.048 : h * 0.125;
          g.lineTo(h * 0.7833 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
        }
        g.fill();
      },
      false
    );
  DM = {
    ...A,
    beyaz: std({ map: beyaz, roughness: 0.42, metalness: 0.05 }),
    tugla: std({ map: tugla, roughness: 0.8 }),
    kose: std({ map: kose, roughness: 0.8 }),
    koyuCam: std({ map: koyuCam, roughness: 0.06, metalness: 0.75, emissive: 0xffc98a, emissiveIntensity: 0 }),
    suCam: std({ map: suCam, roughness: 0.07, metalness: 0.6, emissive: 0xffdca8, emissiveIntensity: 0 }),
    cati: std({ map: cati, roughness: 0.45, metalness: 0.25, side: T.DoubleSide }),
    mozaik: std({ map: mozaik, roughness: 0.85 }),
    arnavut: std({ map: arnavut, roughness: 0.85 }),
    parke: std({ map: parke, roughness: 0.6 }),
    nilufer: std({ map: nilufer, roughness: 0.45, metalness: 0.05, emissive: 0xffffff, emissiveMap: nilufer, emissiveIntensity: 0 }),
    bayrak: std({ map: bayrak, roughness: 0.8, side: T.DoubleSide }),
    cadir: std({ color: 0xefece4, roughness: 0.7, side: T.DoubleSide })
  };
  for (const k in DM) DM[k].ortak = true;
  return DM;
}
const grup = (e, F, y) => {
  const G = new T.Group();
  G.position.set(F.X, y, F.Z);
  G.rotation.y = F.yon;
  e.g.add(G);
  return G;
};
// yapının önündeki kaplama: araziye oturur, yol kenarında biter. S = [[u, v0], ...] kırık çizgi
function dosem(m, F, Y, S, enUz, al, ad, olc) {
  const B = m.B,
    M = [],
    u0 = S[0][0],
    n = Math.round(S[S.length - 1][0] - u0),
    ilk = u => {
      for (let i = 1; i < S.length; i++) if (u <= S[i][0]) return S[i - 1][1] + ((S[i][1] - S[i - 1][1]) * (u - S[i - 1][0])) / (S[i][0] - S[i - 1][0] || 1);
      return S[S.length - 1][1];
    };
  for (let i = 0; i <= n; i++) {
    const a = ilk(u0 + i);
    let b = a + 0.3;
    for (; b < a + enUz; b += 0.3) {
      const [x, z] = F.dunya(u0 + i, b),
        q = B.yakin(x, z, 12, e => B.y.s[e] <= 8);
      if (q && q.d < (B.y.w[q.e] + (q.yan > 0 ? B.y.kr[q.e] : B.y.kl[q.e])) / 10 + 0.2) break;
    }
    M.push([a, b]);
  }
  for (let t = 0; t < 2; t++) for (let i = 1; i < n; i++) M[i][1] = Math.min(M[i][1], (M[i - 1][1] + M[i][1] + M[i + 1][1]) / 3);
  const g = al(ad),
    h = (u, v) => B.h(...F.dunya(u, v)) - Y + 0.07,
    P = M.map(([a, b], i) =>
      Array.from({ length: 9 }, (_, j) => {
        const u = u0 + i,
          v = a + ((b - a) * j) / 8;
        return g.v(u, h(u, v), v, 0, 1, 0, u / olc, v / olc);
      })
    );
  for (let i = 1; i <= n; i++)
    for (let j = 0; j < 8; j++) {
      const A = P[i - 1],
        Q = P[i];
      g.i.push(A[j], A[j + 1], Q[j + 1], A[j], Q[j + 1], Q[j]);
    }
  return (u, v) => {
    const i = Math.floor(u - u0);
    return i >= 0 && i < n && v >= M[i][0] - 0.5 && v <= M[i][1] ? h(u, v) : null;
  };
}
// iğne yapraklı ağaç: üst üste etekler
function cam(K, u, y, v, h, z, r = 0.24) {
  K.mal('#4a3828', 0.95).boru([u, y - 0.3, v], [u, y + h * 0.3, v], 0.09 + h * 0.008, 0.07, 7);
  const n = Math.max(5, Math.round(h * 1.6));
  for (let i = 0; i < n; i++) {
    const t = i / n,
      b = h * r * (1 - t) ** 0.85 + 0.08,
      yy = y + h * (0.08 + 0.86 * t);
    K.mal(['#233a22', '#2a4428', '#1e331f'][(z() * 3) | 0], 0.95).boru(
      [u + (z() - 0.5) * 0.08, yy, v + (z() - 0.5) * 0.08],
      [u, yy + h * 0.17, v],
      b * (0.88 + z() * 0.24),
      0.02,
      9
    );
  }
}
const cali = (al, u, y, v, r, z) => al('yaprak').kure(u, y + r * 0.6, v, r * (0.9 + z() * 0.3), r * (0.8 + z() * 0.2), r * (0.9 + z() * 0.3), 9, 6);
const BAY = (G, D, K, u, y, v, h, ry = 0) => {
  K.mal('#d5d9db', 0.25, 0.85).boru([u, y, v], [u, y + h, v], 0.07, 0.04, 10);
  K.mal('#c9a94a', 0.3, 0.9).kure(u, y + h + 0.06, v, 0.09, 0.09, 0.09, 8, 6);
  const g = new T.PlaneGeometry(2.1, 1.4, 14, 1).translate(1.1, 0, 0),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setZ(i, Math.sin(x * 3.1) * 0.13 * Math.min(1, x));
    p.setY(i, p.getY(i) - x * x * 0.06);
  }
  g.computeVertexNormals();
  const q = new T.Mesh(g, D.bayrak);
  q.castShadow = true;
  q.position.set(u, y + h - 0.85, v);
  q.rotation.y = ry;
  G.add(q);
};
// kapı etkileşimi: K = [{p:[x,z], n:[nx,nz], ad, tur, r}]
const kapilar = (m, F, L) => {
  const o = m.o,
    Q = L.map(([u, v, ny, ad, tur, r]) => ({ p: F.dunya(u, v), n: [Math.sin(F.yon + ny), Math.cos(F.yon + ny)], ad, tur, r }));
  return (x, z) => {
    let en = null,
      b = 1e9;
    for (const k of Q) {
      const d = Math.hypot(x - k.p[0], z - k.p[1]);
      if (d < k.r && d < b) {
        b = d;
        en = k;
      }
    }
    return (
      en && {
        yazi: `Gir: ${en.ad}`,
        f: () => o.icGir(en.tur, en.ad, { x: en.p[0], z: en.p[1], nx: en.n[0], nz: en.n[1], al: en.tur === 'avm' ? 6400 : 260, tip: en.tur === 'avm' ? 1 : 2 })
      }
    );
  };
};
const duvarci = (e, F, Y) => {
  e.d = [];
  const dv = (P, Q, ust, alt = -9) => e.d.push(...F.dunya(...P), ...F.dunya(...Q), Y + ust, Y + alt, 0);
  return [
    dv,
    (P, ust, alt) => {
      for (let i = 0; i + 1 < P.length; i++) dv(P[i], P[i + 1], ust, alt);
    }
  ];
};

// ==================== PLATO AVM ====================
export function platoKur(m, e) {
  const D = mal(),
    F = PLATO,
    G = grup(e, F, PY),
    { al, K, yuz, dik, duzlem, kose4, levha, tabela, bitir } = cepheKur(m, G, D),
    z = zar(51),
    W = 59.25,
    DP = 35,
    cy = v => 27.4 - 5 * (Math.max(0, -v) / DP) ** 1.35, // çatı eğrisi
    BW = 7.2,
    BH = 7.2;
  // ana kütle
  dik('koyuCam', [0, 0], [W, 0], 0, 26, 6.4, 6.4);
  dik('beyaz', [0, 0.02], [W, 0.02], 26, 27.4, BW, BH);
  const N = 14;
  for (let i = 0; i < N; i++) {
    const v0 = (-DP * i) / N,
      v1 = (-DP * (i + 1)) / N,
      y0 = cy(v0),
      y1 = cy(v1);
    al('cati').dort([0, y0, v0], [W, y0, v0], [W, y1, v1], [0, y1, v1], [0, v0 / 3, W / 3, v0 / 3, W / 3, v1 / 3, 0, v1 / 3]);
    // kenar saçağı: dışarı taşan beyaz kuşak
    for (const [u, s] of [
      [0, -1],
      [W, 1]
    ]) {
      const a = u + s * 0.9,
        q = (p, r) => (s < 0 ? [p, r] : [r, p]);
      const [A, B] = q([v1, y1], [v0, y0]);
      K.mal('#eceeec', 0.4, 0.1);
      K.dort([a, A[1] - 1.5, A[0]], [a, B[1] - 1.5, B[0]], [a, B[1] + 0.1, B[0]], [a, A[1] + 0.1, A[0]]);
      K.dort([a, A[1] + 0.1, A[0]], [a, B[1] + 0.1, B[0]], [u, B[1] + 0.1, B[0]], [u, A[1] + 0.1, A[0]]);
      K.mal('#d9dcda', 0.6);
      K.dort([u, A[1] - 1.5, A[0]], [u, B[1] - 1.5, B[0]], [a, B[1] - 1.5, B[0]], [a, A[1] - 1.5, A[0]]);
      // yan duvar
      const cam1 = s < 0 && v0 > -13.6;
      yuz(cam1 ? 'koyuCam' : 'beyaz', [u, -6, A[0]], [u, -6, B[0]], [u, B[1] - 1.4, B[0]], [u, A[1] - 1.4, A[0]], cam1 ? 6.4 : BW, cam1 ? 6.4 : BH, s < 0 ? A[0] : -A[0]);
    }
  }
  dik('beyaz', [W, -DP], [0, -DP], -6, cy(-DP), BW, BH);
  // çatıdaki koyu tesisat şeridi ve kırmızı bacalar
  K.mal('#4b4f52', 0.7, 0.2);
  for (let u = 20; u < 57; u += 4.1) {
    K.mal('#33373a', 0.7).kutu(u + 2, cy(-3.6) + 0.12, -3.8, 4.1, 0.3, 4.2);
    K.mal('#8a7c70', 0.6, 0.2).kutu(u + 2, cy(-3.6) + 0.32, -3.8, 3.5, 0.22, 3.4);
  }
  for (const [u, v] of [
    [9, -9],
    [11, -9.4],
    [17, -8],
    [19.2, -8.3],
    [28, -10],
    [30, -10.2],
    [37, -11],
    [46, -12],
    [8, -22],
    [25, -24],
    [52, -20]
  ]) {
    const y = cy(v);
    K.mal('#8c4a3a', 0.6, 0.3).boru([u, y - 0.2, v], [u, y + 0.9, v], 0.34, 0.34, 12);
    K.kure(u, y + 0.95, v, 0.55, 0.3, 0.55, 12, 6);
  }
  // ---- dalgalı beyaz kanatlar
  const kanat = (P, Q, L, ara, bant, bos) => {
    const g = K.mal('#dfe2e1', 0.34, 0.22),
      x = (Q[0] - P[0]) / L,
      zz = (Q[1] - P[1]) / L,
      n = Math.floor(L / ara);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) * ara;
      for (const [f0, f1, boy, f] of bant) {
        const y0 = f0(t),
          y1 = f1(t);
        if (y1 - y0 < 1) continue;
        const nk = Math.max(6, Math.round((y1 - y0) / 0.85));
        let o = null;
        for (let k = 0; k <= nk; k++) {
          const y = y0 + ((y1 - y0) * k) / nk,
            uc = Math.max(0, Math.min(1, Math.min(y - y0, y1 - y) / 1.3)),
            w = (0.12 + 0.88 * Math.abs(Math.sin((PI * (y + f(t))) / boy)) ** 0.8) * Math.sqrt(uc),
            s = 0.52 * w * ara,
            d = 0.12 + 0.72 * w;
          const a = [P[0] + x * (t - s * 0.35) - zz * 0.1, y, P[1] + zz * (t - s * 0.35) + x * 0.1],
            b = [P[0] + x * (t + s) - zz * d, y, P[1] + zz * (t + s) + x * d];
          if (o && !bos?.(t, y)) {
            g.dort(o[0], o[1], b, a);
            g.dort(o[1], o[0], a, b);
          }
          o = [a, b];
        }
      }
    }
  };
  const dal = t => 1.7 * Math.sin(t * 0.21) + 0.9 * Math.sin(t * 0.083 + 1),
    logo = (t, y) => ((t - 20.5) / 6.6) ** 2 + ((y - 16.2 - (t - 20.5) * 0.06) / 2.9) ** 2 < 1 || ((t - 50) / 4) ** 2 + ((y - 18.4) / 2.3) ** 2 < 1;
  kanat(
    [0, 0],
    [W, 0],
    W,
    0.86,
    [
      [t => 5.4 + Math.sin(t * 0.3) * 0.5, t => 17 + dal(t) * 0.5, 5.4, t => dal(t) * 1.4],
      [t => 17.6 + dal(t) * 0.5, t => 24.8 + 0.4 * Math.sin(t * 0.17), 4.4, t => dal(t + 9) * 1.3]
    ],
    logo
  );
  kanat([0, -13.4], [0, 0], 13.4, 0.92, [
    [t => 4.4 - t * 0.08, t => 10.6 + t * 0.28, 4.6, t => t * 0.5],
    [t => 15.4 + Math.sqrt(t) * 1.1, t => 17.6 + Math.sqrt(t) * 1.75, 5.2, t => -t * 0.3]
  ]);
  // yazılar
  const plato = (P, Q, t, y, w, r, r2) => {
    for (const [of, c, i] of [
      [0.5, r2, false],
      [0.62, r, true]
    ]) {
      tabela(P, Q, t, y, w, w * 0.24, 'P·L·A·T·O', null, c, i, of);
      tabela(P, Q, t, y - w * 0.2, w, w * 0.13, 'ALIŞVERİŞ MERKEZİ', null, c, i, of);
    }
  };
  plato([0, 0], [W, 0], 20.5, 16.8, 10.4, '#f6f6f2', '#30363a');
  const susl = (P, Q, t, y, w, r) => {
    // çiçekli süs: iç içe kıvrımlar
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]),
      x = (Q[0] - P[0]) / L,
      zz = (Q[1] - P[1]) / L;
    K.mal(r, 0.35, 0.4);
    for (let i = 0; i < 7; i++) {
      const c = (i - 3) * w * 0.145,
        q = w * (i === 6 ? 0.13 : 0.075 + 0.02 * (i % 2));
      let o = null;
      for (let k = 0; k <= 20; k++) {
        const a = k * 0.42 + i,
          s = q * (1 - (i === 6 ? 0 : k / 26)),
          tt = t + c + Math.cos(a) * s,
          p = [P[0] + x * tt - zz * 0.3, y + Math.sin(a) * s, P[1] + zz * tt + x * 0.3];
        if (o) K.boru(o, p, w * 0.009, w * 0.009, 5);
        o = p;
      }
    }
  };
  susl([0, 0], [W, 0], 50, 18.4, 6.4, '#eef0ee');

  // ---- batıdaki kademeli beyaz kule
  const KU = [
    // [u, v0(kuzey), v1(güney), yükseklik, panjur eni]
    [-4.2, -18.7, -13.5, 25.6, 3.5],
    [-6.8, -27.2, -18.7, 24.2, 5.2],
    [-9.3, -31.6, -27.2, 22, 0]
  ];
  KU.forEach(([u, v0, v1, h, pj], i) => {
    const bu = i ? KU[i - 1][0] : 0;
    yuz('beyaz', [u, -6, v0], [u, -6, v1], [u, h + 0.9, v1], [u, h, v0], BW, BH);
    yuz('beyaz', [u, -6, v1], [bu, -6, v1], [bu, h + 0.4, v1], [u, h + 0.9, v1], BW, BH);
    al('beyaz').dort([u, h + 0.9, v1], [0, h, v1], [0, h - 0.4, v0], [u, h, v0]);
    if (pj)
      for (let k = 0; k < 6; k++) {
        const y = 1.3 + k * 3.75,
          t0 = (v1 - v0 - pj) / 2,
          P = [u, v0],
          Q = [u, v1];
        K.mal('#141a1e', 0.1, 0.6);
        K.dort(...kose4(P, Q, t0, t0 + pj, y, y + 2.7, 0.04));
        for (let q = 0; q < 6; q++) {
          K.mal('#5e4a3e', 0.55, 0.2);
          K.kutu(u - 0.22, y + 0.2 + q * 0.46, v0 + t0 + pj / 2, 0.36, 0.13, pj + 0.35);
        }
      }
  });
  dik('beyaz', [0, -DP], [-9.3, -31.6], -6, 22, BW, BH);
  K.mal('#20262a', 0.3, 0.4);
  for (let k = 0; k < 5; k++) K.dort(...kose4([-9.3, -31.6], [-9.3, -27.2], 1.9, 2.5, 3 + k * 3.7, 5 + k * 3.7, 0.04));
  // kule yüzündeki tabelalar
  const TP = [-4.2, -13.5],
    TQ = [0, -13.5];
  plato(TP, TQ, 2.1, 23.4, 3.7, '#20262b', '#8f9599');
  susl(TP, TQ, 2.1, 21.4, 3.4, '#23292e');
  tabela(TP, TQ, 2.1, 18.9, 3.5, 0.75, 'LC WAIKIKI', '#f7f7f4', '#1660b8', true, 0.12);
  tabela(TP, TQ, 2.1, 16.6, 2.8, 1.4, 'HUZUR', '#a8181f', '#ffffff', true, 0.12);
  tabela(TP, TQ, 2.1, 14, 3.4, 1.0, 'MAKRO', '#f7f7f4', '#23303c', true, 0.12);
  tabela(TP, TQ, 2.1, 11.6, 3.2, 1.3, 'Köfteci\nRamiz', '#1a3f86', '#ffffff', true, 0.12);
  tabela(TP, TQ, 2.1, 9, 3.2, 1.2, 'Prestige\nCINEMA', '#f7f7f4', '#2a2d31', true, 0.12);
  // kule dibindeki küçük cam giriş
  K.mal('#dfe5e6', 0.1, 0.3).kutu(-2.1, 3.0, -12.4, 3.6, 0.07, 2.2);
  al('suCam').dort([-3.6, 0, -13.42], [-0.6, 0, -13.42], [-0.6, 2.7, -13.42], [-3.6, 2.7, -13.42], [0, 0, 0.5, 0, 0.5, 0.5, 0, 0.5]);

  // ---- kuzeydeki alçak çarşı bloğu ve gergi çadırlar
  const AN = [
      [1.8, -34],
      [1.6, -77.3],
      [6, -85],
      [11.2, -87.9],
      [17.1, -88.7],
      [22, -87.5],
      [29.9, -83.4],
      [32.3, -83.5],
      [31.7, -94.4],
      [48.6, -95.5],
      [51.6, -42],
      [51.4, -34]
    ],
    AH = 1.6;
  for (let i = 1; i < AN.length; i++) {
    const P = AN[i],
      Q = AN[i - 1],
      L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    dik('beyaz', P, Q, -8, AH, BW, BH);
    if (i < 6 || i === 10) {
      K.mal('#1d2327', 0.12, 0.5);
      K.dort(...kose4(P, Q, 0.4, L - 0.4, -6, -0.9, 0.05));
      for (let q = 0; q < 6; q++) {
        K.mal('#7b5a44', 0.6);
        const a = kose4(P, Q, 0, L, AH - 1.7 + q * 0.3, AH - 1.52 + q * 0.3, 0.3);
        K.dort(...a);
      }
    }
    al('korkuluk').dort(...kose4(P, Q, 0, L, AH, AH + 1.1, -0.2));
  }
  duzlem(AN, AH, false, 'granit', 5, 5);
  for (const [u, v] of [
    [12, -46],
    [12, -62],
    [14, -77],
    [34, -50],
    [35, -68]
  ]) {
    const n = 12,
      s = 7.4,
      y = (a, b) => AH + 2.6 + 3.6 * Math.max(0, 1 - Math.hypot(a, b) * 0.98) ** 1.9 + 0.55 * (Math.abs(a) * Math.abs(b)) ** 2;
    const g = al('cadir');
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const a = q => (q / n) * 2 - 1,
          p = (i, j) => [u + a(i) * s * (1 - 0.16 * (1 - a(j) ** 2)), y(a(i), a(j)), v + a(j) * s * (1 - 0.16 * (1 - a(i) ** 2))];
        g.dort(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j));
      }
    K.mal('#e4e6e6', 0.35, 0.6);
    K.boru([u, AH, v], [u, AH + 6.4, v], 0.12, 0.08, 10);
    for (const a of [-1, 1]) for (const b of [-1, 1]) K.boru([u + a * s, AH, v + b * s], [u + a * s, AH + 3.2, v + b * s], 0.08, 0.07, 8);
  }
  // doğu yan kapı kütlesi
  dik('beyaz', [W, -35.2], [61.9, -35.4], -5, 9, BW, BH);
  dik('beyaz', [61.9, -35.4], [61.6, -42.6], -5, 9, BW, BH);
  dik('beyaz', [61.6, -42.6], [51.6, -42], -5, 9, BW, BH);
  duzlem(
    [
      [W, -35.2],
      [61.9, -35.4],
      [61.6, -42.6],
      [51.6, -42],
      [51.6, -35]
    ],
    9,
    false,
    'cati',
    3,
    3
  );

  // ---- cephe dibindeki kafe ve cam kubbe
  const yay = (cu, cv, r, a0, a1, n) =>
    Array.from({ length: n + 1 }, (_, i) => [cu + Math.cos(a0 + ((a1 - a0) * i) / n) * r, cv + Math.sin(a0 + ((a1 - a0) * i) / n) * r]);
  const S1 = [...yay(11.5, 0.2, 8.4, PI, PI / 2, 10), [24, 8.6], [24, 0.1]],
    S2 = [
      [32, 0.1],
      [32.5, 2.6],
      [34.9, 5.2],
      [40.6, 7.2],
      [45.4, 7.6],
      [49.9, 7],
      [53.9, 5.4],
      [59.2, 0.4]
    ];
  const kafe = (P, h, kal, ust, rim, tas) => {
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1],
        b = P[i],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      al('vitrinCam').dort(...kose4(a, b, 0, L, 0.3, h, 0));
      K.mal('#3a3f42', 0.6).dort(...kose4(a, b, 0, L, -1.5, 0.3, 0.05));
      K.mal('#23282b', 0.4, 0.6);
      for (let t = 0; t <= L + 0.01; t += Math.max(1.3, L / Math.max(1, Math.round(L / 2.2)))) K.dort(...kose4(a, b, t - 0.05, t + 0.05, 0.3, h, 0.03));
      K.mal(rim, 0.4, 0.2).dort(...kose4(a, b, -tas * 0.4, L + tas * 0.4, h, h + kal, tas));
    }
    const cx = P.reduce((q, p) => q + p[0], 0) / P.length,
      G2 = P.map(([u, v]) => [u + Math.sign(u - cx) * tas * 0.75, v + (v > 0.6 ? tas : 0)]);
    duzlem(G2, h + kal, false, ust, 3, 3);
    duzlem(G2, h, true);
    K.mal('#a98f6e', 0.4);
    duzlem(P, 0.05, false);
  };
  K.mal('#e9e4d8', 0.8);
  kafe(S1, 3.7, 0.55, 'granit', '#7c1b20', 0.8);
  K.mal('#e9e4d8', 0.8);
  kafe(S2, 5.8, 1.5, 'cati', '#eef0ee', 1.1);
  // kafe tavanındaki kahverengi paneller
  for (let u = 6.5; u < 23; u += 4.2) for (const v of [2.2, 5.9]) if ((u - 11.5) ** 2 + v ** 2 < 58 || u > 11.5) K.mal('#8a7566', 0.7).kutu(u + 2, 4.3, v, 3.9, 0.1, 3.4);
  tabela([0, 9.4], [24, 9.4], 16.5, 3.98, 6, 0.5, 'Plato Café', null, '#fff1d8', true, 0.06);
  dik('ic1', [3.6, 0.12], [24, 0.12], 0, 4.2, 17, 4.2);
  dik('ic1', [32, 0.12], [W, 0.12], 0, 5.8, 23, 5.8);
  e.masa = [];
  const masa = (u, v) => {
    K.mal('#5b3d26', 0.55).kutu(u, 0.76, v, 0.75, 0.04, 0.75, 0.01);
    K.mal('#33383b', 0.4, 0.7).boru([u, 0.05, v], [u, 0.76, v], 0.035, 0.035, 8);
    for (const s of [-1, 1]) {
      K.mal('#6d4c30', 0.6).kutu(u + s * 0.8, 0.47, v, 0.44, 0.05, 0.44, 0.015);
      K.kutu(u + s * 1.0, 0.74, v, 0.04, 0.5, 0.42, 0.012);
      K.mal('#2b2e30', 0.5, 0.5);
      for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) K.boru([u + s * 0.8 + a, 0.05, v + b], [u + s * 0.8 + a, 0.45, v + b], 0.014, 0.014, 6);
    }
    e.masa.push([u, v]);
  };
  for (let u = 7; u < 23; u += 3.2) {
    masa(u, 2.4);
    if (u > 9) masa(u, 5.8);
  }
  for (let u = 36; u < 56; u += 3.4) masa(u, 2.6);
  // ana giriş: beşik cam kubbe
  for (let i = 0; i < 12; i++) {
    const p = k => [28 - Math.cos((PI * k) / 12) * 3.7, 3 + Math.sin((PI * k) / 12) * 3.1],
      a = p(i),
      b = p(i + 1);
    al('vitrinCam').dort([a[0], a[1], 9.4], [b[0], b[1], 9.4], [b[0], b[1], 0.2], [a[0], a[1], 0.2]);
    K.mal('#e2e5e5', 0.3, 0.7);
    for (const v of [0.4, 3.4, 6.4, 9.3]) K.boru([a[0], a[1], v], [b[0], b[1], v], 0.07, 0.07, 6);
    K.boru([a[0], a[1], 0.3], [a[0], a[1], 9.3], 0.035, 0.035, 5);
  }
  for (const u of [24.3, 31.7]) for (const v of [3.4, 6.4, 9.3]) K.mal('#e2e5e5', 0.3, 0.7).boru([u, -0.5, v], [u, 3, v], 0.09, 0.09, 8);
  K.mal('#fff0d2', 0.5, 0, 1.2).kutu(28, 3.6, 0.2, 7, 0.12, 0.1);
  al('suCam').dort([24.6, 0, 0.15], [31.4, 0, 0.15], [31.4, 3.4, 0.15], [24.6, 3.4, 0.15], [0, 0, 1, 0, 1, 0.5, 0, 0.5]);
  tabela([0, 0], [W, 0], 28, 4.6, 5.4, 0.9, 'PLATO · ANA GİRİŞ', '#2a2f33', '#ffffff', true, 0.3);

  // ---- meydan, taş işlemeli çiçek yatakları, bayrak direkleri
  const yer = dosem(
      m,
      F,
      PY,
      [
        [-4, -13.4],
        [-0.6, -13.4],
        [0, 0],
        [W, 0],
        [63, -30]
      ],
      34,
      al,
      'arnavut',
      7
    ),
    ky = (u, v) => m.B.h(...F.dunya(u, v)) - PY;
  const yatak = (P, h, bit) => {
    for (let i = 0; i < P.length; i++) {
      const a = P[i],
        b = P[(i + 1) % P.length],
        y = Math.max(ky(...a), ky(...b));
      dik('mozaik', a, b, y - 0.6, y + h, 3.4, 1.7, i * 1.3);
    }
    const k = P.map(p => ky(...p) + h);
    duzlem(P, Math.min(...k) + 0.02, false, 'yaprak', 2, 2);
    for (const [u, v, t, r] of bit) t === 'c' ? cam(K, u, ky(u, v) + h * 0.8, v, r, z) : cali(al, u, ky(u, v) + h * 0.8, v, r, z);
  };
  const Y1 = [
      [2, 10.6],
      [6, 13.2],
      [12, 14],
      [21, 13.6],
      [22.4, 12],
      [21, 10.8],
      [10, 10.6]
    ],
    Y2 = [
      [33.6, 11.4],
      [35, 13.4],
      [46, 13.6],
      [47, 12],
      [45, 10.4],
      [36, 10.2]
    ];
  yatak(Y1, 0.75, [
    [5, 11.9, 'c', 3.4],
    [9, 12.4, 'b', 0.55],
    [12, 12.2, 'c', 2.6],
    [15, 12.8, 'b', 0.6],
    [17.4, 11.8, 'b', 0.45],
    [20, 12.2, 'c', 8.6]
  ]);
  yatak(Y2, 0.75, [
    [36.4, 11.8, 'c', 9.4],
    [39.4, 12, 'b', 0.6],
    [42, 11.8, 'c', 10],
    [45, 12, 'b', 0.55]
  ]);
  const cb = zar(9);
  for (let i = 0; i < 40; i++) {
    const s = i % 2,
      u = s ? 34.6 + cb() * 11 : 5 + cb() * 16,
      v = s ? 10.9 + cb() * 1.9 : 11.2 + cb() * 1.9;
    K.mal(['#b5273a', '#e8d9d4', '#d46a8c', '#d9a62a'][i % 4], 0.8).kure(u, ky(u, v) + 0.86, v, 0.12, 0.1, 0.12, 6, 4);
  }
  for (const [u, v] of [
    [-1.4, 1.8],
    [25, 11.6],
    [31.4, 11.6]
  ])
    BAY(G, D, K, u, ky(u, v), v, 9.5, 0.3);
  const DIR = [];
  for (const [u, v] of [
    [0.8, 7.6],
    [24, 13.8],
    [48.6, 13.2],
    [57, 12.4]
  ]) {
    const y = ky(u, v);
    K.mal('#3c4246', 0.4, 0.6).boru([u, y - 0.2, v], [u, y + 5, v], 0.08, 0.06, 8);
    K.boru([u, y + 5, v], [u + 1.1, y + 5.25, v], 0.05, 0.05, 6);
    K.mal('#fff0cf', 0.4, 0, 2).kutu(u + 0.9, y + 5.17, v, 0.7, 0.06, 0.3);
    DIR.push([u, v]);
  }
  bitir(['arnavut']);

  // ---- çarpışma, zemin, kapılar
  const [dv, yol] = duvarci(e, F, PY);
  yol(
    [
      [0, 0],
      [0, -13.5],
      [-4.2, -13.5],
      [-4.2, -18.7],
      [-6.8, -18.7],
      [-6.8, -27.2],
      [-9.3, -27.2],
      [-9.3, -31.6],
      [1.8, -34],
      ...AN.slice(1, 11),
      [61.6, -42.6],
      [61.9, -35.4],
      [W, -35],
      [W, 0]
    ],
    27
  );
  yol(S1, 4.2);
  yol(S2, 7);
  yol(
    [
      [24, 0.2],
      [32, 0.2]
    ],
    27
  );
  yol([...Y1, Y1[0]], 1);
  yol([...Y2, Y2[0]], 1);
  e.e = [...DIR, [-1.4, 1.8], [25, 11.6], [31.4, 11.6], [24.3, 9.3], [31.7, 9.3]].map(([u, v]) => [...F.dunya(u, v), 0.12]);
  const GOV = [
    [0, 0],
    [W, 0],
    [W, -DP],
    [0, -DP]
  ];
  e.zf = (x, zz, y) => {
    const [u, v] = F.yerel(x, zz);
    if (u < -12 || u > 66 || v < -98 || v > 22) return null;
    if (y > PY + 18 && y < 1e8 && icinde(GOV, u, v)) return PY + cy(v);
    if (y > PY + AH - 1 && y < 1e8 && icinde(AN, u, v)) return PY + AH;
    const h = yer(u, v);
    return h === null ? null : PY + h;
  };
  e.et = kapilar(m, F, [
    [28, 1.6, 0, 'Plato AVM', 'avm', 3.6],
    [-2.1, -12.2, 0, 'Plato AVM', 'avm', 2.6],
    [15, 9.2, 0, 'Plato Café', 'kafe', 2.6],
    [45, 8.4, 0, 'Köfteci Ramiz', 'yemek', 3]
  ]);
  gece(m, e, G);
}
// gece ışıkları (malzemeler ortak olduğundan yakın yapı günceller)
function gece(m, e, G) {
  let son = -1;
  e.gun = () => {
    G.visible = m.o.dis.hazir(e.x, e.z);
    const g = U.uGece.value;
    if (e.u > 500 || Math.abs(g - son) < 0.01) return;
    son = g;
    const D = mal();
    D.koyuCam.emissiveIntensity = g * 0.05;
    D.suCam.emissiveIntensity = g * 0.32;
    D.nilufer.emissiveIntensity = g * 0.55;
    D.ic1.emissiveIntensity = 0.3 + g * 0.75;
  };
  e.gun();
}
const HALK = ['erkek1', 'erkek2', 'erkek3', 'dede', 'kadin1', 'kadin2', 'kadin3', 'teyze'];
// F ekseninde kişi ve araç yerleştirme kısaltmaları
const yasam = (m, e, F) => {
  const kisi = (tip, u, v, yon, poz, o) => m.insan(e, tip, ...F.dunya(u, v), F.yon + yon, poz, o),
    tur = (tip, P, bas, o = {}) => {
      const k = kisi(tip, ...P[bas], 0, 'yuru', o);
      k.rota = P.map(([u, v, poz, s, y]) => [...F.dunya(u, v), poz || 'dur', s ?? (R() < 0.35 ? 2 + R() * 5 : 0), y === undefined ? undefined : F.yon + y]);
      k.ri = (bas + 1) % P.length;
      k.v0 = 0.95 + R() * 0.45;
      return k;
    },
    arac = (tip, u, v, yon) => m.arac(e, tip, ...F.dunya(u, v), F.yon + yon);
  return { kisi, tur, arac };
};
export function platoYasam(m, e) {
  const { kisi, tur, arac } = yasam(m, e, PLATO),
    y = u => (u > 0 ? PY + 0.05 : undefined),
    SOZ = ['Plato’da indirim başlamış.', 'Sinemaya bilet aldın mı?', 'Üst katta yemek yiyelim.', 'Girişte buluşuruz.', 'Çarşıdan sonra pazara uğrarız.'];
  for (let u = 7; u < 23; u += 3.2) for (const s of [-1, 1]) if (R() < 0.5) kisi(sec(HALK), u + s * 0.8, 2.4, (-s * PI) / 2, 'otur', { y: y(1) + 0.03 }).soz = SOZ;
  for (let u = 36; u < 56; u += 3.4)
    for (const s of [-1, 1]) if (R() < 0.45) kisi(sec(HALK), u + s * 0.8, 2.6, (-s * PI) / 2, R() < 0.5 ? 'cay' : 'otur', { y: y(1) + 0.03 });
  const Y = [
    [
      [28, 5],
      [28, 12],
      [24.4, 15],
      [6, 15.2],
      [0.2, 9],
      [6, 15],
      [26.6, 13],
      [28.6, 7]
    ],
    [
      [60.6, 12],
      [49, 15],
      [30, 14.4],
      [28.4, 6],
      [27.6, 11],
      [48, 9.4],
      [60.4, 6]
    ],
    [
      [-1.9, -10],
      [-0.8, 2.4],
      [0.6, 9.4],
      [8, 15.2],
      [27.6, 14],
      [29, 8],
      [23.8, 14.6],
      [0.4, 8.4]
    ]
  ];
  for (let i = 0; i < 11; i++) {
    const p = Y[i % 3],
      k = tur(sec(HALK), p, (R() * p.length) | 0);
    if (R() < 0.5) k.soz = SOZ;
    if (R() < 0.35) k.ek = ['canta'];
  }
  // fotoğraftaki gibi kaldırım kenarında polis otosu ve minibüs, girişte güvenlik
  arac('polis', 51.5, 14.3, PI / 2);
  arac('minibus', 57.6, 14.0, PI / 2);
  kisi('polis', 48.4, 14.4, 0.5, 'telsiz', { ek: ['sapka', 'telsiz'] }).soz = ['Merkez, Plato önü sakin.', 'Anlaşıldı, devam ediyoruz.'];
  kisi('polis', 49.4, 13.6, -2.4, 'konus', { ek: ['sapka'] });
  kisi('koruma', 25.2, 7.4, 0.2, 'koruma', { ek: ['kulaklik', 'rozet'] }).soz = ['Hoş geldiniz.', 'Çantanızı açar mısınız?'];
}

// ==================== BELEDİYE ====================
export function belediyeKur(m, e) {
  const D = mal(),
    F = BELEDIYE,
    G = grup(e, F, BY),
    { al, K, dik, duzlem, kose4, levha, tabela, bitir } = cepheKur(m, G, D),
    z = zar(71),
    TW = 6,
    TH = 6,
    ky = (u, v) => m.B.h(...F.dunya(u, v)) - BY,
    A0 = -3.8,
    A1 = 23.4,
    C0 = 2.6,
    C1 = 28.9,
    H = 24.2;
  const kutuBina = (u0, u1, v0, v1, h, alt = -6) =>
    [
      [
        [u1, v0],
        [u0, v0]
      ],
      [
        [u0, v0],
        [u0, v1]
      ],
      [
        [u0, v1],
        [u1, v1]
      ],
      [
        [u1, v1],
        [u1, v0]
      ]
    ].map(([P, Q]) => {
      const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      dik('tugla', P, Q, alt, h, TW, TH);
      for (const t of [0, L - 1.1]) levha('kose', P, Q, t - (t ? 0 : 0.07), t + 1.1 + (t ? 0.07 : 0), alt, h, 0.07, 1.1, 2.4);
      return [P, Q, L];
    });
  // beyaz çerçeveli, su yeşili camlı pencere
  const pen = (P, Q, t, y, w, h) => {
    levha(null, P, Q, t - w / 2, t + w / 2, y - h / 2, y + h / 2, 0.1);
    K.mal('#2b6b69', 0.07, 0.6);
    K.dort(...kose4(P, Q, t - w / 2 + 0.2, t + w / 2 - 0.2, y - h / 2 + 0.2, y + h / 2 - 0.2, 0.115));
    K.mal('#eceae4', 0.6);
  };
  // geniş saçaklı kırma çatı
  const cati = (u0, u1, v0, v1, y, tas, yuk, ic) => {
    const a = [u0 - tas, v0 - tas, u1 + tas, v1 + tas],
      b = [u0 + ic, v0 + ic, u1 - ic, v1 - ic];
    duzlem(
      [
        [a[0], a[1]],
        [a[2], a[1]],
        [a[2], a[3]],
        [a[0], a[3]]
      ],
      y,
      true,
      'beyaz',
      5,
      5
    );
    K.mal('#eceae4', 0.6);
    for (const [P, Q] of [
      [
        [a[2], a[1]],
        [a[0], a[1]]
      ],
      [
        [a[0], a[1]],
        [a[0], a[3]]
      ],
      [
        [a[0], a[3]],
        [a[2], a[3]]
      ],
      [
        [a[2], a[3]],
        [a[2], a[1]]
      ]
    ])
      K.dort(...kose4(P, Q, 0, Math.hypot(Q[0] - P[0], Q[1] - P[1]), y, y + 0.35, 0));
    K.mal('#4a4f55', 0.55, 0.35);
    const q = (p, yy) => [p[0], yy, p[1]],
      A = [
        [a[0], a[1]],
        [a[2], a[1]],
        [a[2], a[3]],
        [a[0], a[3]]
      ],
      B = [
        [b[0], b[1]],
        [b[2], b[1]],
        [b[2], b[3]],
        [b[0], b[3]]
      ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      K.dort(q(A[j], y + 0.35), q(A[i], y + 0.35), q(B[i], y + yuk), q(B[j], y + yuk));
      // kenet çizgileri
      const n = 16;
      for (let k = 1; k < n; k++) {
        const t = k / n,
          p0 = [A[i][0] + (A[j][0] - A[i][0]) * t, y + 0.4, A[i][1] + (A[j][1] - A[i][1]) * t],
          p1 = [B[i][0] + (B[j][0] - B[i][0]) * t, y + yuk + 0.05, B[i][1] + (B[j][1] - B[i][1]) * t];
        K.boru(p0, p1, 0.05, 0.05, 4);
      }
    }
    duzlem(B, y + yuk, false);
  };
  // çıkma: beyaz bantlı camlı balkon
  const cikma = (P, Q, t0, t1) => {
    const d = 2.5;
    levha(null, P, Q, t0, t1, 19.4, 20.8, d);
    K.mal('#eceae4', 0.55);
    levha(null, P, Q, t0, t1, 23.7, H, d);
    const n = Math.round((t1 - t0) / 1.15);
    for (const [a, b, of] of [[t0, t1, d - 0.12]]) {
      K.mal('#2c5557', 0.07, 0.6);
      K.dort(...kose4(P, Q, a, b, 20.8, 23.7, of));
    }
    for (const t of [t0, t1]) {
      const a = kose4(P, Q, t, t, 20.8, 23.7, 0),
        b = kose4(P, Q, t, t, 20.8, 23.7, d - 0.1);
      K.mal('#2c5557', 0.07, 0.6);
      t === t0 ? K.dort(a[0], b[0], b[3], a[3]) : K.dort(b[0], a[0], a[3], b[3]);
    }
    K.mal('#eceae4', 0.55);
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n,
        w = i % 2 ? 0.07 : 0.2;
      levhaOn(P, Q, t - w, t + w, 20.8, 23.7, d);
    }
    for (let i = 0; i < 4; i++) {
      const t = t0 + 0.3 + ((t1 - t0 - 0.6) * i) / 3,
        a = kose4(P, Q, t, t, 17.4, 17.4, 0.1)[0],
        b = kose4(P, Q, t, t, 19.5, 19.5, d - 0.3)[0];
      K.boru(a, b, 0.09, 0.09, 8);
    }
  };
  const levhaOn = (P, Q, a, b, y0, y1, of) => K.dort(...kose4(P, Q, a, b, y0, y1, of - 0.04));
  const KAT = [18.3, 14.3, 10.3, 6.2, 2.2];
  const [KZ, BT, GN, DG] = kutuBina(A0, A1, C0, C1, H);
  K.mal('#eceae4', 0.6);
  for (const [P, Q, L] of [KZ, GN]) {
    const on = P === KZ[0];
    for (const t of [2.95, L - 2.45]) {
      for (const y of KAT) pen(P, Q, t, y, 1.9, 1.9);
      for (const s of [-0.65, 0.65]) pen(P, Q, t + s, 22.1, 0.6, 2.3);
    }
    for (const t of [6.5, 8.9, 12.7, 15.1, 18.9, 21.3]) pen(P, Q, t, 18.3, 1.9, 1.9);
    [
      [4.9, 10.4],
      [11.3, 16.7],
      [17.5, 22.9]
    ].forEach(([a, b]) => {
      K.mal('#eceae4', 0.5);
      levha(null, P, Q, a - 0.2, b + 0.2, on ? -1.6 : 0, 15.9, 0.12);
      const k = kose4(P, Q, a, b, on ? -1.4 : 0.2, 15.7, 0.15);
      if (on) al('nilufer').dort(...k, [(a - 4.9) / 18, 0, (b - 4.9) / 18, 0, (b - 4.9) / 18, 1, (a - 4.9) / 18, 1]);
      else al('suCam').dort(...k, [0, 0, 1, 0, 1, 3, 0, 3]);
    });
    K.mal('#eceae4', 0.55);
    cikma(P, Q, 4.9, 23.1);
    for (const [of, c, i] of [
      [0.16, '#54231a', false],
      [0.3, '#f3f2ee', true]
    ])
      tabela(P, Q, 13.9, 16.75, 17.4, 1.05, 'T.C.  SULTANBEYLİ BELEDİYE BAŞKANLIĞI', null, c, i, of);
  }
  K.mal('#eceae4', 0.6);
  for (const [P, Q, L] of [BT, DG]) {
    for (const t of [2.4, 5.2, L - 5.2, L - 2.4]) for (const y of KAT) pen(P, Q, t, y, 1.7, 1.9);
    for (const t of [8.2, L - 8.2]) for (const y of KAT.slice(0, 2)) pen(P, Q, t, y, 1.7, 1.9);
    levha(null, P, Q, L / 2 - 4.2, L / 2 + 4.2, 1, 17, 0.12);
    al('suCam').dort(...kose4(P, Q, L / 2 - 4, L / 2 + 4, 1.2, 16.8, 0.15), [0, 0, 1.4, 0, 1.4, 2.8, 0, 2.8]);
    K.mal('#eceae4', 0.55);
    cikma(P, Q, 3.8, L - 3.8);
  }
  cati(A0, A1, C0, C1, H, 3.1, 3.2, 6.6);
  // çatı kulesi ve altın nilüfer
  const cu = (A0 + A1) / 2,
    cv = (C0 + C1) / 2;
  K.mal('#e9e8e3', 0.6);
  K.kutu(cu, H + 4, cv, 12, 2.4, 11.4, 0.05);
  K.kutu(cu - 1, H + 5.9, cv, 8.4, 1.6, 8, 0.05);
  for (const s of [-1, 1]) K.kutu(cu + s * 4.9, H + 5.6, cv, 1, 1.2, 9, 0.05);
  const NY = H + 7.2;
  for (const s of [-1, 1]) {
    const vv = cv + s * 1.1;
    for (const [a, r, h, c] of [
      [-1.15, 0.85, 2.9, '#dd9a14'],
      [1.15, 0.85, 2.9, '#dd9a14'],
      [-0.6, 0.95, 3.5, '#eba91c'],
      [0.6, 0.95, 3.5, '#eba91c'],
      [0, 1.1, 4.1, '#f6bd2a']
    ]) {
      K.yer(cu, NY, vv + s * (0.25 - Math.abs(a) * 0.15), 0, 0, -a);
      K.mal(c, 0.35, 0.25, a ? 0.12 : 0.18).kure(0, h * 0.52, 0, r, h * 0.52, 0.16, 18, 12);
      K.donusum();
    }
    for (const a of [-0.8, -0.4, 0, 0.4, 0.8]) {
      K.yer(cu, NY, vv + s * 0.55, 0, 0, -a);
      K.mal('#fff6da', 0.5, 0, 0.3).kure(0, 0.95, 0, 0.13, 0.95, 0.1, 8, 8);
      K.donusum();
    }
  }
  K.mal('#b9bdbf', 0.4, 0.7);
  for (const s of [-2.2, 2.2]) K.boru([cu + s, NY - 0.6, cv], [cu + s * 0.3, NY + 1.4, cv], 0.08, 0.08, 6);

  // ---- doğu blok
  const E0 = 32.75,
    E1 = 58.45,
    V0 = 4.85,
    V1 = 30.55,
    EH = 12.4;
  const EB = kutuBina(E0, E1, V0, V1, EH);
  K.mal('#eceae4', 0.6);
  EB.forEach(([P, Q, L], i) => {
    if (i % 2 === 0) {
      levha(null, P, Q, L / 2 - 6.4, L / 2 + 6.4, i ? 0 : -1.4, 8.6, 0.12);
      al('suCam').dort(...kose4(P, Q, L / 2 - 6.1, L / 2 + 6.1, i ? 0.2 : -1.2, 8.4, 0.15), [0, 0, 2, 0, 2, 1.6, 0, 1.6]);
      K.mal('#eceae4', 0.6);
    }
    for (const t of [2.9, 5.4, L - 5.4, L - 2.9]) for (const y of [2.2, 6.3, 10.3]) pen(P, Q, t, y, 1.7, 1.8);
    for (let t = 8; t < L - 7; t += 2.45) pen(P, Q, t, 10.3, 1.6, 1.8);
  });
  cati(E0, E1, V0, V1, EH, 2, 2.4, 6);
  // ---- iki blok arasındaki giriş
  const G0 = A1,
    G1 = E0;
  dik('tugla', [G0, 22.5], [G1, 22.5], 7.2, 8.6, TW, TH);
  dik('tugla', [G0, 22.5], [G0 + 1.1, 22.5], -3, 7.2, TW, TH);
  dik('tugla', [G1 - 1.1, 22.5], [G1, 22.5], -3, 7.2, TW, TH);
  dik('suCam', [G0 + 1.1, 22.1], [G1 - 1.1, 22.1], 0, 7.2, 5.2, 5.2);
  K.mal('#8f3a20', 0.8);
  K.dort([G0 + 1.1, 7.2, 22.1], [G1 - 1.1, 7.2, 22.1], [G1 - 1.1, 7.2, 22.5], [G0 + 1.1, 7.2, 22.5]);
  K.mal('#55595d', 0.7);
  duzlem(
    [
      [G0, 12],
      [G1, 12],
      [G1, 22.5],
      [G0, 22.5]
    ],
    8.6,
    false
  );
  dik('tugla', [G1, 12.1], [G0, 12.1], -5, 8.6, TW, TH);
  tabela([G1, 12.1], [G0, 12.1], 4.7, 0.6, 8, 2.6, 'ÇÖZÜM İÇİN\nBURADAYIZ', '#1583a8', '#ffffff', true, 0.2);
  for (const [t, y, w, h] of [
    ['T.C.', 8.25, 1.3, 0.5],
    ['SULTANBEYLİ BELEDİYE BAŞKANLIĞI', 7.7, 7.6, 0.55]
  ])
    tabela([G0, 22.5], [G1, 22.5], (G1 - G0) / 2, y, w, h, t, null, '#f4f3ee', true, 0.12);
  // cam rüzgârlık ve otomatik kapı
  const O = (G0 + G1) / 2;
  for (const [P, Q] of [
    [
      [O - 1.9, 22.2],
      [O - 1.9, 25]
    ],
    [
      [O - 1.9, 25],
      [O - 0.8, 25]
    ],
    [
      [O + 0.8, 25],
      [O + 1.9, 25]
    ],
    [
      [O + 1.9, 25],
      [O + 1.9, 22.2]
    ]
  ]) {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    al('vitrinCam').dort(...kose4(P, Q, 0, L, 0, 3.1, 0));
    K.mal('#d07a2c', 0.5).dort(...kose4(P, Q, 0, L, 1.25, 1.38, 0.02));
  }
  al('vitrinCam').dort([O - 1.9, 3.1, 25], [O + 1.9, 3.1, 25], [O + 1.9, 3.1, 22.2], [O - 1.9, 3.1, 22.2]);
  K.mal('#aeb4b7', 0.3, 0.8);
  for (const u of [-1.9, -0.8, 0.8, 1.9]) K.kutu(O + u, 1.55, 25, 0.09, 3.1, 0.09);
  K.kutu(O, 2.5, 25, 3.9, 0.14, 0.12);
  K.kutu(O, 3.12, 25, 3.9, 0.08, 0.12);
  tabela([E0, 30], [E0, 22.5], 3.2, 5.6, 3.2, 0.7, 'DANIŞMA', null, '#f4f3ee', true, 0.14);
  // sahanlık, basamaklar, rampalar
  const yer = dosem(
    m,
    F,
    BY,
    [
      [-3.8, C1],
      [A1, C1],
      [A1 + 0.1, 27.2],
      [E0 - 0.1, 27.2],
      [E0, V1],
      [60, V1]
    ],
    12,
    al,
    'parke',
    5.4
  );
  duzlem(
    [
      [G0, 22],
      [G1, 22],
      [G1, 27.2],
      [G0, 27.2]
    ],
    0,
    false,
    'parke',
    5.4,
    5.4
  );
  const y27 = ky(O, 28.4) + 0.07;
  for (let i = 0; i < 3; i++) {
    K.mal('#4c5054', 0.6).kutu(O, (y27 * (i + 0.5)) / 3 - 0.2, 27.2 + i * 0.36 + 0.18, 5.4, 0.4, 0.36);
  }
  for (const s of [-1, 1]) {
    const u = O + s * 3.65,
      yy = ky(u, 31.6) + 0.08;
    K.mal('#8a8f93', 0.8).dort([u - 0.75, yy, 31.6], [u + 0.75, yy, 31.6], [u + 0.75, 0, 27.2], [u - 0.75, 0, 27.2]);
    K.mal('#c3c8ca', 0.25, 0.85);
    for (const k of [-0.8, 0.8])
      for (const h of [0.5, 0.95]) {
        K.boru([u + k, h, 25.8], [u + k, h, 27.2], 0.025, 0.025, 7);
        K.boru([u + k, h, 27.2], [u + k, yy + h, 31.8], 0.025, 0.025, 7);
        for (let i = 0; i < 4; i++) {
          const v = 27.2 + (i * 4.5) / 3,
            b = (yy * i) / 3;
          K.boru([u + k, b - 0.1, v], [u + k, b + 0.95, v], 0.025, 0.025, 7);
        }
      }
  }
  // sarı kılavuz yol
  K.mal('#e3b322', 0.8);
  K.kutu(O, 0.012, 26.3, 0.5, 0.02, 1.4);
  for (let v = 28.6; v < 34.6; v += 0.5) K.kutu(O, ky(O, v) + 0.085, v, 0.5, 0.02, 0.44);

  // ---- kültür merkezi: kemerli çatı
  const kem = [-50, -14],
    KM = -32,
    ke = u => 8.4 + 4.8 * Math.max(0, Math.cos(((u - KM) / 18) * (PI / 2))) ** 0.8;
  for (let i = 0; i < 20; i++) {
    const a = kem[0] + (36 * i) / 20,
      b = a + 36 / 20,
      ya = ke(a + 1e-4),
      yb = ke(b - 1e-4);
    for (const [v, s] of [
      [-7.6, -1],
      [29.4, 1]
    ]) {
      const [l, r, yl, yr] = s > 0 ? [a, b, ya, yb] : [b, a, yb, ya];
      al('tugla').dort([l, -7, v], [r, -7, v], [r, yr, v], [l, yl, v], [l / TW, -7 / TH, r / TW, -7 / TH, r / TW, yr / TH, l / TW, yl / TH]);
      K.mal('#e9e7e0', 0.6).dort([l, yl - 0.1, v + s * 0.35], [r, yr - 0.1, v + s * 0.35], [r, yr + 0.35, v + s * 0.35], [l, yl + 0.35, v + s * 0.35]);
    }
    K.mal('#565b60', 0.5, 0.35).dort([a, ya + 0.35, 29.8], [b, yb + 0.35, 29.8], [b, yb + 0.35, -8], [a, ya + 0.35, -8]);
  }
  dik('tugla', [-50, -7.6], [-50, 29.4], -7, 8.6, TW, TH);
  dik('tugla', [-14, 29.4], [-14, -7.6], -7, 8.6, TW, TH);
  const alcak = (u0, u1, v0, v1, h, camli) => {
    kutuBina(u0, u1, v0, v1, h, -7).forEach(([P, Q, L]) => {
      if (camli) {
        K.mal('#eceae4', 0.6);
        for (let t = 2; t + 2.6 < L - 1; t += 3.4) {
          levha(null, P, Q, t, t + 2.6, -1.6, h - 1.4, 0.1);
          al('suCam').dort(...kose4(P, Q, t + 0.15, t + 2.45, -1.45, h - 1.55, 0.13), [0, 0, 0.5, 0, 0.5, 1, 0, 1]);
        }
      }
      K.mal('#eceae4', 0.6);
      levha(null, P, Q, -0.7, L + 0.7, h - 0.2, h + 0.55, 0.75);
    });
    K.mal('#70757a', 0.7);
    duzlem(
      [
        [u0 - 0.7, v0 - 0.7],
        [u1 + 0.7, v0 - 0.7],
        [u1 + 0.7, v1 + 0.7],
        [u0 - 0.7, v1 + 0.7]
      ],
      h + 0.5,
      false
    );
  };
  alcak(-14, -6.4, 6.3, 16.3, 5.4, true);
  alcak(-65.8, -50, -1.8, 29.8, 6.4, true);
  alcak(-30, -15, -10.6, -7.6, 4.6, true);
  tabela([-15, -10.6], [-30, -10.6], 7.5, 3.8, 11, 0.8, 'KÜLTÜR MERKEZİ', null, '#f4f3ee', true, 0.95);
  K.mal('#eceae4', 0.6);
  for (let t = 5; t < 32; t += 4.4) pen([-50, 29.4], [-14, 29.4], t, 4.6, 2, 2.4);

  // ---- otoyol tarafında servi sırası, çit ve bahçe duvarı
  for (let u = -12; u < 60; u += 2.7) {
    if (ky(u, -13) > 0.5) continue;
    const v = -13.4 + Math.sin(u) * 0.15;
    cam(K, u, ky(u, v), v, 4.2 + z() * 1.6, z, 0.17);
  }
  for (let u = -14; u < 60; u += 0.75) cali(al, u, ky(u, -12.2) - 0.1, -12.2, 0.55, z);
  K.mal('#b9b6ae', 0.9);
  for (let u = -14; u < 60; u += 4) {
    const y = Math.max(ky(u, -14.6), ky(u + 4, -14.6));
    K.dort([u + 4, y - 1, -14.8], [u, y - 1, -14.8], [u, y + 0.5, -14.8], [u + 4, y + 0.5, -14.8]);
    K.dort([u, y + 0.5, -14.5], [u + 4, y + 0.5, -14.5], [u + 4, y + 0.5, -14.8], [u, y + 0.5, -14.8]);
  }
  for (const u of [22.2, 34, 36.2]) BAY(G, D, K, u, ky(u, 32.6), 32.6, 8.5, 0.2);
  // protokol bariyerleri
  e.e = [];
  for (let u = 17.4; u < 26; u += 1.5) {
    K.mal('#24282b', 0.4, 0.5).boru([u, ky(u, 35.4), 35.4], [u, ky(u, 35.4) + 0.85, 35.4], 0.07, 0.07, 8);
    K.mal('#d9b23c', 0.4, 0.6).kure(u, ky(u, 35.4) + 0.88, 35.4, 0.085, 0.085, 0.085, 8, 6);
    e.e.push([...F.dunya(u, 35.4), 0.09]);
  }
  bitir(['parke']);

  const [dv, yol] = duvarci(e, F, BY);
  yol(
    [
      [O - 1.9, 22.3],
      [G0, 22.3],
      [A1, C1],
      [A0, C1],
      [A0, C0],
      [A1, C0],
      [A1, 12.1],
      [E0, 12.1],
      [E0, V0],
      [E1, V0],
      [E1, V1],
      [E0, V1],
      [E0, 22.3],
      [O + 1.9, 22.3]
    ],
    31
  );
  yol(
    [
      [O - 0.9, 25],
      [O - 1.9, 25],
      [O - 1.9, 22.3],
      [O + 1.9, 22.3],
      [O + 1.9, 25],
      [O + 0.9, 25]
    ],
    3.2
  );
  yol(
    [
      [-50, 29.4],
      [-14, 29.4],
      [-14, 16.3],
      [-6.4, 16.3],
      [-6.4, 6.3],
      [-14, 6.3],
      [-14, -7.6],
      [-15, -10.6],
      [-30, -10.6],
      [-30, -7.6],
      [-50, -7.6],
      [-50, -1.8],
      [-65.8, -1.8],
      [-65.8, 29.8],
      [-50, 29.8]
    ],
    13
  );
  for (const s of [-1, 1]) for (const k of [-0.8, 0.8]) dv([O + s * 3.65 + k, 25.8], [O + s * 3.65 + k, 31.6], 1);
  for (const u of [22.2, 34, 36.2]) e.e.push([...F.dunya(u, 32.6), 0.1]);
  const GOV = [
      [A0, C0],
      [A1, C0],
      [A1, C1],
      [A0, C1]
    ],
    DO = [
      [E0, V0],
      [E1, V0],
      [E1, V1],
      [E0, V1]
    ];
  e.zf = (x, zz, y) => {
    const [u, v] = F.yerel(x, zz);
    if (u < -10 || u > 62 || v < 0 || v > 44) return null;
    if (y > BY + 22 && y < 1e8 && icinde(GOV, u, v)) return BY + H + 3.2;
    if (y > BY + 11 && y < 1e8 && icinde(DO, u, v)) return BY + EH + 2.4;
    if (u > G0 && u < G1 && v > 21 && v <= 27.2) return BY;
    const h = yer(u, v);
    if (h === null) return null;
    if (u > G0 && u < G1 && v < 31.6) {
      const t = Math.min(1, (v - 27.2) / (Math.abs(u - O) > 2.8 ? 4.4 : 1.1));
      return BY + h * t;
    }
    return BY + h;
  };
  e.et = kapilar(m, F, [[O, 24.4, 0, 'Sultanbeyli Belediyesi', 'belediye', 2.8]]);
  gece(m, e, G);
}
// belediye önü: yakın korumalar, polis, özel harekât, makam aracı, işini görmeye gelenler
export function belediyeYasam(m, e) {
  const { kisi, tur, arac } = yasam(m, e, BELEDIYE),
    O = 28.1,
    KS = ['Merkez, giriş temiz.', 'Anlaşıldı, başkan bey çıkıyor.', 'Aracı kapıya yanaştırın.', 'Çevre güvenliği tamam.'],
    KK = ['kulaklik', 'gozluk', 'rozet'];
  // kapının iki yanında elleri kavuşturulmuş korumalar
  for (const [u, a] of [
    [O - 2.6, 0.12],
    [O + 2.6, -0.12]
  ])
    kisi('koruma', u, 25.6, a, 'koruma', { ek: KK }).soz = ['Buyurun, danışma sol tarafta.', 'Lütfen beklemeyin.', 'Çantanızı cihaza bırakın.'];
  // telsizle konuşanlar
  kisi('koruma', 23.4, 33.4, 0.6, 'telsiz', { ek: [...KK, 'telsiz'] }).soz = KS;
  kisi('koruma', 34.6, 31.7, -0.8, 'telsiz', { ek: ['kulaklik', 'rozet', 'telsiz'] }).soz = KS;
  // makam aracının başında ve devriyede
  kisi('koruma', O + 1.6, 34.4, PI, 'koruma', { ek: KK });
  tur(
    'koruma',
    [
      [24, 31.4],
      [O, 30.4, 'telsiz', 5, 0],
      [33, 33],
      [O, 33, 'dur', 4, 0]
    ],
    0,
    { ek: [...KK, 'telsiz'] }
  ).soz = KS;
  // özel harekât
  const OZ = ['Bölge kontrol altında.', 'Geçebilirsiniz.', 'Kimliğinizi hazırlayın.'];
  for (const [u, v, a] of [
    [20.6, 33.2, 0.2],
    [37.8, 32.2, -0.2],
    [41.4, 32.0, 0.3],
    [47.6, 32.2, -0.5]
  ])
    kisi('ozelharekat', u, v, a, 'nobet', { ek: ['celik', 'miğfer'] }).soz = OZ;
  tur(
    'ozelharekat',
    [
      [38, 32.4],
      [50, 32.6, 'dur', 5, 0.4],
      [57, 32.4],
      [50, 31.8]
    ],
    0,
    { ek: ['celik', 'miğfer'] }
  );
  // polis
  kisi('polis', 13.6, 32.6, 0.4, 'telsiz', { ek: ['sapka', 'telsiz'] }).soz = ['Merkez 4512, belediye önündeyiz.', 'Asayiş berkemal.'];
  kisi('polis', 11.8, 32.4, 1.4, 'konus', { ek: ['sapka'] });
  kisi('polis', 12.7, 31.9, -1.6, 'dur', { ek: ['sapka'] });
  kisi('polis', 4.6, 32.2, 0, 'nobet', { ek: ['sapka'] });
  // araçlar kaldırım kenarında yola paralel
  const y = PI / 2;
  arac('polis', 2.4, 34.2, y);
  arac('polis', 9.2, 34.2, y);
  arac('polis', 15.4, 34.0, y);
  arac('luks', O, 35.6, y).boya = [0.012, 0.013, 0.016];
  arac('ozelharekat', 43.6, 34.0, y);
  arac('ozelharekat', 52.2, 34.0, y);
  // vatandaşlar
  const SOZ = ['Emlak vergisini yatırdım.', 'Nikâh salonu nerede acaba?', 'Sıra çok, erken gelmek lazım.', 'Ruhsat işi uzadı.'];
  const Y = [
    [
      [O, 26.4],
      [O, 29],
      [O - 0.6, 34],
      [36, 33.4],
      [56, 32.8],
      [36, 33],
      [O, 33]
    ],
    [
      [O + 0.5, 26.6],
      [O, 30.6],
      [22, 32],
      [2, 31.8],
      [-2, 32.4],
      [22, 31.4],
      [O - 0.4, 29]
    ]
  ];
  for (let i = 0; i < 6; i++) {
    const p = Y[i % 2];
    tur(sec(HALK), p, (R() * p.length) | 0).soz = SOZ;
  }
}
