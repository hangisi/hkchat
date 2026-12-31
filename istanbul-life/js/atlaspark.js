// Atlaspark AVM (Sultanbeyli): kullanıcının verdiği iki fotoğraftan ölçülerek kurulan özel yapı.
// Yerel eksen: u meydan cephesi boyunca doğuya, v meydana (güneye) doğru; başlangıç LED ekranlı kanadın köşesi.
import * as T from '../vendor/three/three.module.js';
import { doku, panelDoku, ton, zar, cepheKur } from './cephe.js';
import { U } from './malzeme.js';
import { OX, OZ, C, S, yerel, dunya, icinde } from './atlas_saha.js';
const Y0 = 124.4, // meydan kotu
  UST = 25.3, // çatı
  ALT = 23.4, // saçak altı
  TER = 14.6, // teras
  PI = Math.PI,
  R = Math.random,
  sec = a => a[(R() * a.length) | 0];
export const ATLAS = { x: -868.7, z: -240.8, ad: 'Atlaspark' };
const YON = Math.atan2(S, C); // yerel +v yönünün dünya açısı
// taban köşeleri (u,v)
const p0 = [20.5, -88.7],
  p1 = [19.4, -71.2],
  p2 = [36.6, -69.7],
  p3 = [36.7, -79.2],
  p4 = [147.6, -69],
  p5 = [159.7, -42.9],
  p9 = [165.9, -17.1],
  p13 = [-16.9, 14.2],
  p14 = [-56.6, -29],
  p15 = [-43.9, -95],
  W1 = [1, -2],
  H0 = [3, -13],
  H1 = [24, -13],
  L0 = [24, -8],
  L1 = [36, -2],
  L2 = [98, -1],
  L3 = [122, 2.5],
  SU = [-1, 5.5], // saçağın sivri ucu
  SK = [97, 1.9],
  SE = [124.5, 5.2],
  SA = [26.5, -48];
const BATI = [p0, p15, p14, p13, W1, H0, p1],
  CATI = [SU, SK, SE, [124.5, 1.5], p9, p5, p4, p3, p2, SA],
  SACAK = [SU, SK, SE, [124.5, 1.5], [122, -6], [98, -9], [37, -10], [24, -16], SA];
// delikli, mavi ışıklı panel cephesi: [renk, ışıma]
function delikli(nx, ny, pw, ph, tohum, dolu) {
  const z = zar(tohum),
    D = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D.push([dolu(i, j, z), z()]);
  const ciz = isik =>
    doku(
      nx * pw,
      ny * ph,
      (g, w, h) => {
        if (isik) {
          g.fillStyle = '#000';
          g.fillRect(0, 0, w, h);
        }
        for (let j = 0; j < ny; j++)
          for (let i = 0; i < nx; i++) {
            const [[d, mavi], s] = D[j * nx + i],
              x = i * pw,
              y = j * ph;
            if (!isik) {
              g.fillStyle = ton(196, 203, 208, 0.93 + s * 0.12);
              g.fillRect(x, y, pw, ph);
            }
            if (d) {
              const kx = 9,
                ky = 5;
              g.fillStyle = isik
                ? mavi > 0.3
                  ? `rgba(40,130,255,${Math.min(1, mavi)})`
                  : 'rgba(40,110,220,.12)'
                : mavi > 0.3
                  ? ton(58, 116, 196, 0.75 + mavi * 0.35)
                  : '#39424b';
              for (let b = 0; b < ky; b++)
                for (let a = 0; a < kx; a++) {
                  g.beginPath();
                  g.arc(x + ((a + 0.5) / kx) * pw, y + ((b + 0.5) / ky) * ph, d * (ph / ky) * 0.46, 0, 7);
                  g.fill();
                }
            }
          }
        if (!isik) {
          g.fillStyle = 'rgba(70,78,84,.8)';
          for (let i = 0; i <= nx; i++) g.fillRect(i * pw - 1, 0, 2, h);
          for (let j = 0; j <= ny; j++) g.fillRect(0, j * ph - 1, w, 2);
        }
      },
      false
    );
  return [ciz(false), ciz(true)];
}
// amblem: elle çizilmiş, iki kıvrımlı alev küresi (resmî dosya kullanılmaz)
const amblem = () =>
  doku(
    512,
    512,
    g => {
      const c = 256;
      g.translate(c, c);
      g.beginPath();
      g.arc(0, 0, 250, 0, 7);
      g.clip();
      g.fillStyle = '#5c1710';
      g.fillRect(-c, -c, 512, 512);
      const alev = (yol, a, b, x0, y0, x1, y1) => {
        const q = g.createLinearGradient(x0, y0, x1, y1);
        q.addColorStop(0, a);
        q.addColorStop(1, b);
        g.fillStyle = q;
        g.beginPath();
        yol();
        g.closePath();
        g.fill();
      };
      // sol büyük kıvrım
      alev(
        () => {
          g.moveTo(-60, -243);
          g.bezierCurveTo(60, -262, 130, -200, 40, -120);
          g.bezierCurveTo(-40, -50, -110, 20, -60, 232);
          g.bezierCurveTo(-200, 190, -262, 60, -246, -50);
          g.bezierCurveTo(-190, -130, -100, -110, -80, -180);
          g.bezierCurveTo(-78, -210, -100, -225, -60, -243);
        },
        '#f0713a',
        '#d8431f',
        -80,
        -240,
        -120,
        220
      );
      alev(
        () => {
          g.moveTo(-238, -80);
          g.bezierCurveTo(-190, -190, -130, -235, -96, -232);
          g.bezierCurveTo(-90, -160, -160, -140, -238, -80);
        },
        '#c93a1c',
        '#ef7a45',
        -230,
        -80,
        -90,
        -230
      );
      // ortadaki açık S
      alev(
        () => {
          g.moveTo(128, -205);
          g.bezierCurveTo(212, -90, 190, 10, 100, 80);
          g.bezierCurveTo(40, 130, 60, 200, 110, 222);
          g.bezierCurveTo(40, 256, -40, 246, -34, 190);
          g.bezierCurveTo(-60, 40, 20, -20, 84, -72);
          g.bezierCurveTo(140, -120, 138, -165, 128, -205);
        },
        '#ffb45e',
        '#ffd58c',
        130,
        -200,
        20,
        230
      );
      // sağ hilal
      alev(
        () => {
          g.moveTo(168, -178);
          g.bezierCurveTo(262, -90, 268, 60, 190, 160);
          g.bezierCurveTo(150, 205, 90, 190, 104, 140);
          g.bezierCurveTo(130, 100, 236, 60, 168, -178);
        },
        '#b5301a',
        '#e8602c',
        180,
        -170,
        140,
        190
      );
      const q = g.createRadialGradient(-70, -90, 20, 0, 0, 255);
      q.addColorStop(0, 'rgba(255,235,200,.34)');
      q.addColorStop(0.55, 'rgba(255,200,140,0)');
      q.addColorStop(1, 'rgba(60,8,4,.55)');
      g.fillStyle = q;
      g.fillRect(-c, -c, 512, 512);
    },
    false
  );
// iç mekân görünümü: ışıklı mağaza duvarı
const vitrinDoku = (tohum, sicak) =>
  doku(1024, 256, (g, w, h) => {
    const z = zar(tohum),
      q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, sicak ? '#5a3d22' : '#6a7074');
    q.addColorStop(1, sicak ? '#8a6238' : '#9aa0a2');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const x = i * 114 + 8;
      g.fillStyle = sicak ? '#3a2616' : '#3c4144';
      g.fillRect(x, 60, 98, 120);
      for (let r = 0; r < 4; r++) {
        g.fillStyle = sicak ? '#e9b469' : '#e8eef0';
        g.fillRect(x + 4, 84 + r * 27, 90, 2);
        for (let k = 0; k < 11; k++) {
          g.fillStyle = `hsl(${sicak ? 18 + z() * 34 : z() * 360},${45 + z() * 30}%,${34 + z() * 34}%)`;
          const b = 8 + z() * 12;
          g.fillRect(x + 6 + k * 8, 84 + r * 27 - b, 6, b);
        }
      }
    }
    for (let i = 0; i < 26; i++) {
      const x = z() * w,
        y = 26 + z() * 16,
        p = g.createRadialGradient(x, y, 1, x, y, 26);
      p.addColorStop(0, 'rgba(255,240,205,1)');
      p.addColorStop(0.2, 'rgba(255,214,140,.7)');
      p.addColorStop(1, 'rgba(255,190,110,0)');
      g.fillStyle = p;
      g.fillRect(x - 26, y - 26, 52, 52);
    }
  });

let DK; // dokular bir kez üretilir
export function malzemeler() {
  if (DK) return DK;
  const std = o => new T.MeshStandardMaterial(o);
  const beton = panelDoku(
    12,
    10,
    150,
    90,
    11,
    (i, j, z) => {
      const k = z();
      return ton(198, 205, 203, k < 0.1 ? 0.74 + z() * 0.08 : k < 0.32 ? 0.86 + z() * 0.05 : 0.95 + z() * 0.09);
    },
    'rgba(96,106,108,.75)'
  );
  const gri = panelDoku(8, 8, 160, 84, 5, (i, j, z) => ton(196, 203, 208, 0.93 + z() * 0.12), 'rgba(74,82,88,.85)', 0.03);
  const kir = panelDoku(12, 10, 128, 80, 21, (i, j, z) => ton(186, 24, 30, z() < 0.2 ? 0.8 + z() * 0.08 : 0.94 + z() * 0.12), 'rgba(92,8,12,.55)', 0.04);
  const sof = panelDoku(8, 10, 200, 90, 33, (i, j, z) => ton(150, 26, 24, 0.66 + z() * 0.5), 'rgba(48,6,6,.9)', 0.05);
  const granit = doku(1024, 1024, (g, w, h) => {
    const z = zar(9),
      nx = 8,
      ny = 16;
    for (let j = 0; j < ny; j++)
      for (let i = -1; i < nx; i++) {
        const k = 0.86 + z() * 0.24;
        g.fillStyle = ton(92, 98, 108, k);
        g.fillRect((i + (j % 2) * 0.5) * 128, j * 64, 128, 64);
      }
    for (let q = 0; q < 26000; q++) {
      g.fillStyle = z() < 0.5 ? 'rgba(210,216,226,.13)' : 'rgba(10,12,16,.16)';
      g.fillRect(z() * w, z() * h, 2, 2);
    }
    g.fillStyle = 'rgba(38,41,46,.9)';
    for (let j = 0; j <= ny; j++) {
      g.fillRect(0, j * 64 - 1, w, 2);
      for (let i = 0; i <= nx; i++) g.fillRect((i + (j % 2) * 0.5) * 128 - 1, j * 64, 2, 64);
    }
  });
  const asfalt = doku(512, 512, (g, w, h) => {
    const z = zar(4);
    g.fillStyle = '#4b4d50';
    g.fillRect(0, 0, w, h);
    for (let q = 0; q < 22000; q++) {
      const k = 50 + z() * 70;
      g.fillStyle = `rgba(${k},${k},${k + 3},.35)`;
      g.fillRect(z() * w, z() * h, 2, 2);
    }
  });
  const camK = doku(512, 512, (g, w, h) => {
    const z = zar(3);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4; i++) {
        g.fillStyle = ton(168, 62, 56, 0.8 + z() * 0.35);
        g.fillRect(i * 128, j * 128, 128, 128);
      }
    g.fillStyle = '#3a1210';
    for (let i = 0; i <= 4; i++) {
      g.fillRect(i * 128 - 2, 0, 4, h);
      g.fillRect(0, i * 128 - 2, w, 4);
    }
  });
  const yaprak = doku(256, 256, (g, w, h) => {
    const z = zar(8);
    g.fillStyle = '#24391c';
    g.fillRect(0, 0, w, h);
    for (let q = 0; q < 2600; q++) {
      g.fillStyle = `hsl(${88 + z() * 34},${34 + z() * 22}%,${15 + z() * 24}%)`;
      g.beginPath();
      g.ellipse(z() * w, z() * h, 3 + z() * 4, 1.6 + z() * 2, z() * 3.1, 0, 7);
      g.fill();
    }
  });
  // A yüzü: fotoğraftaki delikli panel dizilimi (7. sütun köşenin eğik payı)
  const A = ['0001111', '0000101', '0000111', '0000320', '0000011', '0000220', '0000003', '0000010', '0000000'];
  const la = delikli(7, 9, 150, 78, 17, (i, j, z) => {
    const q = +A[j][i];
    return q ? [0.45 + q * 0.13, j < 4 ? 0.6 + z() * 0.4 : z() < 0.4 ? 0.5 : 0.1] : [0, 0];
  });
  const lb = delikli(28, 9, 132, 70, 19, (i, j, z) => {
    const ol = i < 14 ? 0.86 - j * 0.06 - i * 0.012 : 0.62 - j * 0.07 - (i - 14) * 0.045;
    if (z() > ol) return [0, 0];
    return [0.42 + z() * 0.42, z() < 0.95 - j * 0.12 - i * 0.012 ? 0.5 + z() * 0.5 : 0.1];
  });
  DK = {
    beton: std({ map: beton, roughness: 0.72, metalness: 0.02 }),
    gri: std({ map: gri, roughness: 0.38, metalness: 0.3 }),
    kirmizi: std({ map: kir, roughness: 0.42, metalness: 0.1 }),
    sof: std({ map: sof, roughness: 0.3, metalness: 0.35, emissive: 0xffffff, emissiveMap: sof, emissiveIntensity: 0 }),
    camK: std({ map: camK, roughness: 0.07, metalness: 0.82, emissive: 0x5a1a10, emissiveIntensity: 0 }),
    granit: std({ map: granit, roughness: 0.34, metalness: 0.04 }),
    asfalt: std({ map: asfalt, roughness: 0.95 }),
    yaprak: std({ map: yaprak, roughness: 0.9 }),
    ledA: std({ map: la[0], roughness: 0.36, metalness: 0.3, emissive: 0xffffff, emissiveMap: la[1], emissiveIntensity: 0 }),
    ledB: std({ map: lb[0], roughness: 0.36, metalness: 0.3, emissive: 0xffffff, emissiveMap: lb[1], emissiveIntensity: 0 }),
    korkuluk: std({ color: 0xa9d0d4, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.26, side: T.DoubleSide, depthWrite: false }),
    vitrinCam: std({ color: 0x8fa6ab, roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false }),
    ic1: std({ map: vitrinDoku(31, true), roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.3 }),
    ic2: std({ map: vitrinDoku(47, false), roughness: 0.8, emissive: 0xffffff, emissiveIntensity: 0.3 }),
    su: std({ color: 0x16323b, roughness: 0.05, metalness: 0.25 }),
    kopuk: std({ color: 0xe6f3f7, roughness: 0.3, transparent: true, opacity: 0.55, depthWrite: false, emissive: 0x9fc4d6, emissiveIntensity: 0.1 }),
    amblem: null
  };
  const am = amblem();
  DK.amblem = std({ map: am, roughness: 0.25, metalness: 0.05, emissive: 0xffffff, emissiveMap: am, emissiveIntensity: 0.35 });
  DK.ic1.emissiveMap = DK.ic1.map;
  DK.ic2.emissiveMap = DK.ic2.map;
  for (const k in DK) DK[k].ortak = true; // sahne temizliğinde dokular silinmez
  return DK;
}

// meydan: yol kenarına kadar uzanan düz döşeme; kenarlarda araziye kavuşur
let MY;
function meydanKur(B) {
  const u0 = -17,
    n = 142,
    M = [];
  for (let i = 0; i <= n; i++) {
    const u = u0 + i,
      a = u < 0 ? 14.2 + ((u + 16.9) / 17.9) * -16.2 : u < 3 ? -2 - (u / 3) * 11 : u < 24 ? -13 : u < 36 ? -8 + (u - 24) / 2 : u < 98 ? -2 : -1 + ((u - 98) / 24) * 3.5;
    let b = Math.max(a, 0) + 1;
    for (; b < 38; b += 0.4) {
      const [x, z] = dunya(u, b),
        q = B.yakin(x, z, 12, e => B.y.s[e] <= 8);
      if (q) {
        const w = (B.y.w[q.e] + (q.yan > 0 ? B.y.kr[q.e] : B.y.kl[q.e])) / 10;
        if (q.d < w + 0.35) break;
      }
    }
    M.push([a - 1, b, B.h(...dunya(u, b)) + 0.12]);
  }
  // kenarı yumuşat
  for (let t = 0; t < 3; t++) for (let i = 1; i < n; i++) M[i][1] = Math.min(M[i][1], (M[i - 1][1] + M[i][1] + M[i + 1][1]) / 3);
  MY = { u0, n, M, B };
}
function meydan(u, v) {
  const f = u - MY.u0;
  if (f < 0 || f > MY.n) return null;
  const i = Math.min(MY.n - 1, f | 0),
    k = f - i,
    A = MY.M[i],
    D = MY.M[i + 1],
    b = A[1] + (D[1] - A[1]) * k;
  if (v > b + 0.02 || v < A[0] + (D[0] - A[0]) * k - 1) return null;
  const h = MY.B.h(...dunya(u, v)) + 0.07,
    kn = A[2] + (D[2] - A[2]) * k,
    t = Math.max(0, Math.min(1, (b - v) / 9)),
    s = t * t * (3 - 2 * t),
    uc = Math.max(0, Math.min(1, (u - 108) / 14));
  const d = kn + (Y0 - kn) * s;
  return Math.max(h, d + (h - d) * uc);
}

export function atlasKur(m, e) {
  const D = malzemeler(),
    B = m.B,
    G = new T.Group();
  meydanKur(B);
  G.position.set(OX, Y0, OZ);
  G.rotation.y = YON;
  e.g.add(G);
  const { al, K, yuz, dik, duzlem, kose4, levha, pencere, tabela, kay, bitir } = cepheKur(m, G, D);
  const BW = 30,
    BH = 15, // beton panel dokusu: 2,5 × 1,5 m
    GW = 17.8,
    GH = 9.2; // metal panel: 2,2 × 1,15 m

  // ---------- doğu kütlesi ----------
  const dik3 = (ad, a0, b0, y0, b1, a1, y1, W, H, us) => yuz(ad, [a0[0], y0, a0[1]], [b0[0], y0, b0[1]], [b1[0], y1, b1[1]], [a1[0], y1, a1[1]], W, H, us);
  {
    const L0a = [21.9, -7.6], // köşe altta dışarı açılır
      G0a = [20.8, -17],
      A = 4.3;
    // yan yüz (girişe bakan), amblemli yüz, uzun yüz
    dik3('gri', G0a, L0a, A, L0, [23.6, -17], TER, GW, GH);
    yuz('ledA', [L0a[0], A, L0a[1]], [L1[0], A, L1[1]], [L1[0], TER, L1[1]], [L0[0], TER, L0[1]], 15.75, TER - A, 0, -A);
    dik('ledB', L1, L2, A, TER, 62, TER - A);
    al('ledB').u.splice(-8, 8, 0, 0, 1, 0, 1, 1, 0, 1);
    dik('gri', L2, L3, A, TER, GW, GH);
    dik('gri', L3, p9, 1.4, UST, GW * 1.3, GH * 1.3);
    dik('beton', p9, p5, 1.4, UST, BW, BH);
    // kuzeydoğu köşesi: üstte dışarı taşan eğik kenar
    const p4a = kay(p4, p3, 7);
    dik3('beton', p5, [148, -60], 1.4, p4, p5, UST, BW, BH);
    yuz('beton', [148, 1.4, -60], [p4a[0], -0.2, p4a[1]], [p4[0], UST, p4[1]], [p4[0], UST, p4[1]], BW, BH, 6);
    const p3a = [p3[0] + 0.4, p3[1]];
    dik3('beton', p4a, p3a, -0.2, p3, p4, UST, BW, BH, 7);
    dik('beton', p3, p2, -0.2, UST, BW, BH);
    dik('beton', p2, SA, 16, UST, BW, BH);
    // kırmızı bant ve mağaza tabelaları (E-80 cephesi)
    const N = [p4, p3];
    levha('kirmizi', ...N, 20.4, 89.6, 13.2, 19.8, 0.3, 30, 15);
    levha('kirmizi', ...N, 89.6, 111.2, 9.6, 19.8, 0.3, 30, 15);
    for (const [a, b] of [
      [64.3, 67.4],
      [68.2, 75.6],
      [77.2, 84.4],
      [85.4, 89.5]
    ])
      pencere(...N, a, b, 10.8, 13.15, 0.08, 1.8);
    tabela(...N, 25.6, 16.2, 6.4, 4.2, 'H&M', '#f4f4f2', '#cf1020');
    tabela(...N, 34.4, 17, 6, 2, '5M', '#f4f4f2', '#0c8a4a');
    tabela(...N, 40.4, 17, 6.2, 2, 'MİGROS', '#f4f4f2', '#e8601c');
    tabela(...N, 49, 17, 9.2, 2, 'cineatlas', '#f4f4f2', '#8e2430');
    tabela(...N, 57.6, 17.2, 6.4, 1.5, 'JoyPark', '#f4f4f2', '#3b2a20');
    tabela(...N, 80.4, 17.2, 7.4, 1.9, 'Kelebek', '#f2f2f0', '#1c1c20');
    // zemin kat: geri çekilmiş camlı mağazalar
    const n0 = [p4a[0] - 0.6, p4a[1] + 1.5],
      n1 = [p3[0] + 1, p3[1] + 1.5];
    K.mal('#24292c', 0.5, 0.2);
    K.dort(...kose4(n0, n1, 0, 103, -8, 0, 0));
    for (let t = 6; t < 100; t += 7.4) {
      if (t > 68 && t < 92) continue;
      K.mal('#31565a', 0.06, 0.55);
      K.dort(...kose4(n0, n1, t, t + 6, -4.6, -0.7, 0.08));
      K.mal('#8c9699', 0.35, 0.7);
      for (let i = 0; i < 5; i++) K.dort(...kose4(n0, n1, t + i * 1.5 - 0.04, t + i * 1.5 + 0.04, -4.6, -0.7, 0.14));
    }
    for (let i = 0; i < 4; i++) {
      const q = new T.Mesh(new T.PlaneGeometry(5.2, 3.3), afis(i)),
        a = kose4(n0, n1, 69 + i * 6, 74 + i * 6, -4.4, -1, 0.12);
      q.position.set((a[0][0] + a[1][0]) / 2, -2.7, (a[0][2] + a[1][2]) / 2);
      q.rotation.y = PI - 0.0917;
      G.add(q);
    }
    K.mal('#8f9693', 0.8);
    K.dort([n0[0], -0.2, n0[1]], [n1[0], -0.2, n1[1]], [p3a[0], -0.2, p3a[1]], [p4a[0], -0.2, p4a[1]]);
  }
  // koyu kaide (arazi eğimi boyunca)
  K.mal('#3a3f42', 0.7, 0.1);
  for (const [P, Q, y] of [
    [L2, L3, 4.3],
    [L3, p9, 1.4],
    [p9, p5, 1.4],
    [p5, [148, -60], 1.4],
    [[148, -60], kay(p4, p3, 7), 1.4]
  ])
    K.dort(...kose4(P, Q, 0, Math.hypot(Q[0] - P[0], Q[1] - P[1]), -8, y, -0.35));
  // doğu cam giriş
  pencere(L2, L3, 1, 11, 0, 4.1, 0.05, 2);
  K.mal('#c9ced1', 0.3, 0.6).yer(104, 4.6, 1.8, -0.145).kutu(0, 0, 0, 15, 0.3, 5);
  K.donusum();

  // ---------- teras, üst kat, saçak ----------
  const S1 = [
      [24, -16],
      [37, -10],
      [98, -9],
      [122, -6]
    ],
    S2 = [
      [23.6, -13],
      [36.6, -6.8],
      [98, -5.8],
      [122, -3]
    ];
  duzlem([L0, L1, L2, L3, S1[3], S1[2], S1[1], S1[0]], TER, false, 'granit', 4.8, 4.8);
  for (let i = 0; i < 3; i++) {
    const L = Math.hypot(S1[i + 1][0] - S1[i][0], S1[i + 1][1] - S1[i][1]);
    pencere(S1[i], S1[i + 1], 0, L, TER, 17.6, 0, 2.4);
    K.mal('#3c1112', 0.16, 0.55);
    K.dort(...kose4(S1[i], S1[i + 1], 0, L, 19.2, ALT, 0));
    K.mal('#c5cbce', 0.5, 0.2);
    K.dort(...kose4(S2[i], S2[i + 1], 0, Math.hypot(S2[i + 1][0] - S2[i][0], S2[i + 1][1] - S2[i][1]), 17.5, 19.2, 0));
    al('korkuluk').dort(...kose4(S2[i], S2[i + 1], 0, Math.hypot(S2[i + 1][0] - S2[i][0], S2[i + 1][1] - S2[i][1]), 19.2, 20.3, -0.1));
  }
  K.mal('#7d8487', 0.7);
  duzlem([...S2, ...[...S1].reverse()], 19.2, false);
  duzlem([...S2, ...[...S1].reverse()], 17.5, true);
  for (const [P, Q] of [
    [L0, L1],
    [L1, L2],
    [L2, L3],
    [[23.6, -17], L0]
  ]) {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    al('korkuluk').dort(...kose4(P, Q, 0, L, TER, 15.75, -0.12));
    K.mal('#aeb6ba', 0.25, 0.85);
    K.dort(...kose4(P, Q, 0, L, 15.72, 15.78, -0.1));
    K.dort(...kose4(P, Q, 0, L, TER - 0.02, TER + 0.1, 0.03));
  }
  // pembe-beyaz ışık çizgileri
  K.mal('#ffd9e6', 0.5, 0, 1.4);
  K.dort(...kose4(S1[1], S1[2], 4, 27, 21.9, 22.1, 0.12));
  K.dort(...kose4(S1[1], S1[2], 1, 9, 17.0, 17.15, 0.2));
  K.mal('#ff8f9c', 0.5, 0, 1.2);
  K.dort(...kose4(S1[2], S1[3], 4, 24, 21.6, 21.8, 0.12));
  duzlem(SACAK, ALT, true, 'sof', 25.6, 14.4);
  duzlem(CATI, UST, false, 'beton', BW, BH);
  dik('gri', SU, SK, ALT, UST, 26, 13.5);
  dik('gri', SK, SE, ALT, UST, 26, 13.5);
  dik('gri', SE, [124.5, 1.5], ALT, UST, 26, 13.5);
  dik('gri', SA, SU, ALT, UST, 26, 13.5);
  K.mal('#9aa2a6', 0.5, 0.3);
  for (const [P, Q] of [
    [SU, SK],
    [SK, SE],
    [SA, SU]
  ])
    K.dort(...kose4(P, Q, 0, Math.hypot(Q[0] - P[0], Q[1] - P[1]), UST - 0.02, UST + 0.16, 0.04));
  // kırmızı çelik ayaklar
  K.mal('#9c1a20', 0.34, 0.25);
  const ayak = (a, b, r) => K.boru(a, b, r, r * 0.86, 16);
  ayak([8.4, -0.3, -6.2], [21.8, ALT, -1.3], 0.46);
  ayak([3.9, -0.3, -4], [4.9, ALT, -2.3], 0.4);
  ayak([10.5, -0.3, -11.4], [11.4, ALT, -12.2], 0.34);
  ayak([22.8, ALT, -13.3], [24.6, TER, -8.8], 0.24);
  ayak([21.8, ALT, -1.3], [24.9, TER, -7], 0.24);
  for (const u of [30.5, 44.5, 58.8, 73, 87.2, 101.5, 115.5]) {
    const v = u < 36 ? -5.6 : u < 98 ? -3 : -1.6;
    ayak([u, TER, v], [u, ALT, v + 1.2], 0.26);
    ayak([u + 0.8, TER, v - 1.4], [u + 0.1, ALT, v + 1], 0.2);
    ayak([u - 7.4, TER, u < 36 ? -8.4 : v - 0.4], [u, ALT, v + 1.2], 0.22);
  }

  // ---------- batı kütlesi ----------
  {
    // kenar başına içeri kayma ile alt kesit (eğik çene)
    const ic = (P, d) =>
      P.map((q, i) => {
        const a = P[(i + P.length - 1) % P.length],
          b = P[(i + 1) % P.length],
          n = (s, t) => {
            const l = Math.hypot(t[0] - s[0], t[1] - s[1]);
            return [-(t[1] - s[1]) / l, (t[0] - s[0]) / l, l];
          },
          n1 = n(a, q),
          n2 = n(q, b),
          d1 = d[(i + P.length - 1) % P.length],
          d2 = d[i],
          D = n1[0] * n2[1] - n1[1] * n2[0];
        if (Math.abs(D) < 0.05) return [q[0] - n1[0] * d1, q[1] - n1[1] * d1];
        const c1 = n1[0] * q[0] + n1[1] * q[1] - d1,
          c2 = n2[0] * q[0] + n2[1] * q[1] - d2;
        return [(c1 * n2[1] - c2 * n1[1]) / D, (n1[0] * c2 - n2[0] * c1) / D];
      });
    // kenarlar: p0-p15 kuzey, p15-p14 batı, p14-p13 yol, p13-W1 ekran, W1-H0, H0-p1 avlu, p1-p0
    const X = ic(BATI, [0, 0, 2.6, 2.4, 1.2, 0, 0]);
    let us = 0;
    for (const i of [2, 3, 4]) {
      const P = BATI[i],
        Q = BATI[i + 1];
      dik('gri', P, Q, 12, UST, 26, 13.5, us);
      us = dik3('gri', X[i], X[i + 1], 5, Q, P, 12, 26, 13.5, us);
    }
    dik('beton', H0, p1, 5, UST, BW, BH);
    // batı ve kuzey cepheleri; kuzey köşeler altta içeri çekilir
    const p0a = [p0[0] - 4.6, p0[1] - 0.45],
      p15a = [p15[0] + 2.5, p15[1] + 0.25],
      p1a = [p1[0] - 2.6, p1[1]];
    dik3('beton', p15a, p14, 0.6, p14, p15, UST, BW, BH);
    dik3('beton', p0a, p15a, -4.9, p15, p0, UST, BW, BH);
    dik3('beton', p1a, p0a, -4.9, p0, p1, UST, BW, BH);
    K.mal('#33383b', 0.7, 0.1);
    K.dort(...kose4(p15a, p14, 0, 66, -9, 0.6, -0.3));
    K.dort(...kose4(p0a, p15a, 0, 60, -9, -4.9, -0.3));
    const N = [p0, p15];
    pencere(...N, 0.2, 38.8, 19.8, 22.1, 0.08, 2.6);
    levha('kirmizi', ...N, -0.3, 46.5, 11, 19.6, 0.3, 30, 15);
    pencere(...N, 4, 12, 7.7, 10.9, 0.08, 2);
    pencere(...N, 12.9, 21, 7.7, 10.9, 0.08, 2);
    pencere(p1, p0, 1, 17.4, 19.8, 22.1, 0.08, 2.6);
    levha('kirmizi', p1, p0, 1, 17.8, 11, 19.6, 0.3, 30, 15);
    pencere(p1, p0, 6, 15.4, 7.7, 10.9, 0.08, 2);
    tabela(...N, 27.8, 18.2, 8, 1.5, 'U.S. POLO ASSN.', null, '#16224a');
    tabela(...N, 36.6, 18.2, 6.6, 1.7, 'KOTON', null, '#ffffff');
    tabela(...N, 43.6, 18.2, 4, 1.7, 'FLO', null, '#ffffff');
    tabela(...N, 27.6, 15.9, 8, 1.6, 'Collezione', null, '#2f62d8');
    tabela(...N, 36.6, 15.9, 6.6, 1.5, 'DeFacto', null, '#ffffff');
    tabela(...N, 25.6, 13.5, 5, 1.5, 'adidas', null, '#ffffff');
    tabela(...N, 37.4, 13.5, 6.6, 1.7, "COLIN'S", null, '#ffffff');
    // kuzeybatı köşesindeki otopark girişi
    K.mal('#14181a', 0.7);
    K.dort(...kose4(...N, 37, 59.4, -7, 1.2, 0.05));
    K.mal('#4a5054', 0.6, 0.3);
    for (const t of [44.4, 52]) K.dort(...kose4(...N, t, t + 0.6, -7, 1.2, 0.1));
    // koyu cam bant ve LED ekran (meydana bakan yüz)
    const E = [p13, W1],
      EL = Math.hypot(W1[0] - p13[0], W1[1] - p13[1]);
    pencere(...E, 0.2, EL - 0.1, 19.2, 21.4, 0.06, 3);
    pencere(p14, p13, 22, 58, 19.2, 21.4, 0.06, 3);
    pencere(p14, p13, 6, 16, 13, 17, 0.06, 2.5);
    levha(null, ...E, 5.4, 19.6, 7.6, 18.2, 0.35);
    e.ekran = ekranYap();
    const q = new T.Mesh(new T.PlaneGeometry(13.6, 10), e.ekran.m),
      a = kose4(...E, 5.7, 19.3, 7.9, 17.9, 0.42);
    q.position.set((a[0][0] + a[1][0]) / 2, 12.9, (a[0][2] + a[1][2]) / 2);
    q.rotation.y = Math.atan2(-(W1[1] - p13[1]), W1[0] - p13[0]);
    G.add(q);
    // çatı ve üstündeki geri çekilmiş kat
    duzlem(BATI, UST, false, 'beton', BW, BH);
    const T1 = [
      [12, -78],
      [-34, -82],
      [-44, -34],
      [-22, -14],
      [-4, -22],
      [8, -62]
    ];
    for (let i = 0; i < T1.length; i++) {
      const P = T1[i],
        Q = T1[(i + 1) % T1.length],
        L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      dik('beton', P, Q, UST, UST + 3.8, BW, BH);
      if (i === 0 || i === 5) pencere(P, Q, 1, L - 1, UST + 0.8, UST + 2.9, 0.06, 1.8);
    }
    duzlem(T1, UST + 3.8, false, 'beton', BW, BH);
    // zemin kat (yol ve meydan tarafı)
    const Z = ic(BATI, [0, 0, 5, 4.6, 3, 0, 0]);
    duzlem([X[2], X[3], X[4], X[5], Z[5], Z[4], Z[3], Z[2]], 5, true, 'gri', 26, 13.5);
    for (const i of [2, 3]) {
      const P = Z[i],
        Q = Z[i + 1],
        L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      dik('ic1', P, Q, 0, 5, 26, 5);
      K.mal('#2d3134', 0.6, 0.2);
      K.dort(...kose4(P, Q, 0, L, -6, 0, 0));
      for (let t = 0; t < L; t += 3.2) K.dort(...kose4(P, Q, t, t + 0.14, 0, 5, 0.06));
      K.dort(...kose4(P, Q, 0, L, 3.7, 4.2, 0.08));
    }
    const s = tabela(Z[3], Z[4], 8, 4.4, 6.4, 0.9, 'STARBUCKS', '#0b4a36', '#ffffff', true, 0.2);
    void s;
    e.dStar = kose4(Z[3], Z[4], 12, 12, 0, 0, 1.4)[0];
  }

  // ---------- kırmızı cam giriş holü ----------
  dik('camK', H0, H1, 5, 16.6, 10, 10);
  levha(null, H0, H1, 0, 21, 16.6, 18.6, 0.5);
  K.mal('#8a3c1c', 0.4, 0.3);
  K.dort(...kose4(H0, H1, 0, 21, 16.7, 18.5, 0.55));
  K.mal('#ffb469', 0.5, 0, 1.5);
  K.dort(...kose4(H0, H1, 0.2, 20.8, 18.42, 18.6, 0.62));
  duzlem([H0, H1, [24, -20], p2, p1], 18.6, false, 'beton', BW, BH);
  duzlem([H0, H1, [24, -20], p2, p1], 4.3, true, 'gri', GW, GH);
  // balkon
  K.mal('#b9bfc2', 0.5, 0.2);
  K.kutu(12.6, 4.65, -10.6, 21.4, 0.8, 4.8);
  al('korkuluk').dort([2, 5.05, -8.3], [23.2, 5.05, -8.3], [23.2, 6.15, -8.3], [2, 6.15, -8.3]);
  // giriş boşluğu
  dik('ic2', [3, -19], [24, -19], 0, 4.4, 21, 4.4);
  dik('ic2', [24, -13], [24, -19], 0, 4.4, 21, 4.4);
  dik('ic2', [3.4, -19], [3.4, -13], 0, 4.4, 21, 4.4);
  K.mal('#b9b4aa', 0.2);
  duzlem(
    [
      [3, -13],
      [24, -13],
      [24, -19],
      [3, -19]
    ],
    0.03,
    false
  );
  K.mal('#fff1d8', 0.5, 0, 0.9);
  for (const u of [6, 10, 14, 18, 22]) K.kutu(u, 4.24, -15.6, 0.3, 0.06, 4.6);
  al('vitrinCam').dort([3, 0, -13], [24, 0, -13], [24, 4.2, -13], [3, 4.2, -13]);
  K.mal('#6a1a1c', 0.35, 0.4);
  for (let u = 3; u <= 24.1; u += 3) K.kutu(u, 2.1, -13, 0.14, 4.2, 0.18);
  K.kutu(13.5, 3.05, -13, 21, 0.14, 0.16);
  const gt = m.yazi('ATLASPARK · ANA GİRİŞ', 8, 0.8, '#3a1214', '#ffe9d0', true);
  gt.position.set(13.5, 3.62, -12.86);
  G.add(gt);
  // kuzeydeki koyu yüz: amblem ve yazı
  K.mal('#322f32', 0.35, 0.35);
  K.dort(...kose4(p2, p1, 0, 17.3, -0.6, 18.6, 0));
  K.mal('#16191b', 0.6);
  K.dort(...kose4(p2, p1, 0, 17.3, -8, -0.6, -2.4));
  K.mal('#26282b', 0.5);
  for (let i = 1; i < 6; i++) K.dort(...kose4(p2, p1, i * 2.9 - 0.02, i * 2.9 + 0.02, -0.6, 18.6, 0.02));
  const amb = (P, Q, t, y, r, yt, yw, renk) => {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]),
      x = (Q[0] - P[0]) / L,
      z = (Q[1] - P[1]) / L,
      ry = Math.atan2(-z, x),
      g = new T.SphereGeometry(1, 36, 14, 0, PI * 2, 0, PI / 2).rotateX(PI / 2),
      p = g.attributes.position,
      uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) * 0.49, 0.5 + p.getY(i) * 0.49);
    const q = new T.Mesh(g, D.amblem);
    q.scale.set(r, r, r * 0.2);
    q.position.set(P[0] + x * t - z * 0.3, y, P[1] + z * t + x * 0.3);
    q.rotation.y = ry;
    G.add(q);
    K.mal('#3b0f0c', 0.4, 0.4)
      .yer(P[0] + x * t - z * 0.12, y, P[1] + z * t + x * 0.12, ry, PI / 2)
      .torna(
        [
          [0, -0.12],
          [r * 1.03, -0.12],
          [r * 1.03, 0.2],
          [0, 0.2]
        ],
        36
      );
    K.donusum();
    // yazı: koyu gövde + açık ön yüz
    for (const [of, c, i] of [
      [0.14, renk[0], false],
      [0.3, renk[1], true]
    ])
      tabela(P, Q, t - 0.5, yt, yw, yw * 0.27, 'atlaspark', null, c, i, of);
  };
  amb([21.9, -7.6], L1, 5.9, 9.9, 2.25, 6.3, 7.4, ['#dfe5e8', '#2b3138']);
  amb(p2, p1, 8.6, 11.5, 2.5, 7.4, 8, ['#1b1a1c', '#dfe0e2']);
  // kuzey girişindeki alçak saçak
  K.mal('#4c5357', 0.5, 0.5);
  for (const u of [22.4, 28, 33.6]) for (const v of [-73, -84]) K.boru([u, -7, v], [u, -1.6, v], 0.09);
  for (let v = -86; v < -71; v += 1.1) K.kutu(28, -1.5, v, 13, 0.12, 0.3);

  // ---------- meydan zemin katı: kafeler ----------
  const F0 = [22.6, -8.4],
    F1 = [35.4, -3.1],
    F2 = [98, -2.2],
    B0 = [24, -15],
    B1 = [36.5, -9.6],
    B2 = [98, -8.7];
  duzlem([[21.9, -7.6], L1, L2, B2, B1, B0], 4.3, true, 'gri', GW, GH);
  K.mal('#a08a6c', 0.4);
  duzlem([F0, F1, F2, B2, B1, B0], 0.04, false);
  dik('ic1', B0, B1, 0, 4.3, 15, 4.3);
  dik('ic1', B1, B2, 0, 4.3, 17, 4.3);
  dik('ic1', B2, F2, 0, 4.3, 17, 4.3);
  dik('ic1', [21.5, -14], F0, 0, 4.3, 17, 4.3);
  for (const [P, Q] of [
    [F0, F1],
    [F1, F2]
  ]) {
    const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    al('vitrinCam').dort(...kose4(P, Q, 0, L, 0, 3.1, 0));
    K.mal('#2a2f32', 0.45, 0.5);
    K.dort(...kose4(P, Q, 0, L, 3.1, 4.3, 0.02));
    for (let t = 0; t <= L; t += 2.6) K.dort(...kose4(P, Q, t - 0.05, t + 0.05, 0, 3.1, 0.03));
  }
  K.mal('#ffdf9e', 0.5, 0, 1.3);
  for (let u = 27; u < 97; u += 2.4) K.kure(u, 3.55, u < 36 ? -7.6 : -5.6, 0.13, 0.13, 0.13, 8, 6);
  // tezgâhlar
  K.mal('#4a2f1c', 0.5);
  K.kutu(42, 0.55, -7.4, 8, 1.1, 0.8);
  K.kutu(66, 0.55, -7.4, 10, 1.1, 0.8);
  K.kutu(88, 0.55, -7.4, 7, 1.1, 0.8);
  // pergolalı teras
  const PV = 3.6;
  K.mal('#83898c', 0.4, 0.55);
  for (let u = 24; u <= 98; u += 5.7) {
    const v = u < 36 ? -7.6 + (u - 24) * 0.46 : -1.9;
    K.boru([u, 0, PV], [u, 3.0, PV], 0.07, 0.07, 8);
    K.boru([u, 3.0, PV], [u, 3.9, v], 0.06, 0.06, 8);
  }
  K.kutu(61, 3.0, PV, 75, 0.14, 0.12);
  K.mal('#b8b2a4', 0.75);
  for (let i = 0; i < 13; i++) {
    const a = 24 + i * 5.7,
      b = a + 5.5,
      w = u => (u < 36 ? -7.6 + (u - 24) * 0.46 : -1.9);
    if (i === 12) break;
    K.dort([a, 3.08, PV], [b, 3.08, PV], [b, 3.97, w(b)], [a, 3.97, w(a)]);
    K.dort([a, 3.94, w(a)], [b, 3.94, w(b)], [b, 3.05, PV], [a, 3.05, PV]);
  }
  tabela([24, PV], [98, PV], 9.5, 2.72, 8, 0.75, 'KAHVE DÜNYASI', '#17140c', '#ffd21c', true, 0.1);
  tabela([24, PV], [98, PV], 31, 2.7, 4.2, 0.95, 'MADO', '#0a1420', '#37b4ff', true, 0.1);
  tabela([24, PV], [98, PV], 62, 2.7, 3.4, 0.85, 'MADO', '#0a1420', '#37b4ff', true, 0.1);
  e.masa = [];
  const masaKur = (u, v, y = 0) => {
    K.mal('#5b3d26', 0.55).torna(
      [
        [0, 0.72],
        [0.42, 0.72],
        [0.42, 0.76],
        [0, 0.76]
      ],
      18,
      u,
      y,
      v
    );
    K.mal('#33383b', 0.4, 0.7).boru([u, y, v], [u, y + 0.72, v], 0.035, 0.035, 8);
    K.kutu(u, y + 0.02, v, 0.46, 0.03, 0.46);
    for (const s of [-1, 1]) {
      K.mal('#6d4c30', 0.6);
      K.kutu(u + s * 0.78, y + 0.44, v, 0.44, 0.05, 0.44, 0.015);
      K.kutu(u + s * 0.99, y + 0.72, v, 0.04, 0.5, 0.42, 0.012);
      K.mal('#2b2e30', 0.5, 0.5);
      for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) K.boru([u + s * 0.78 + a, y, v + b], [u + s * 0.78 + a, y + 0.43, v + b], 0.014, 0.014, 6);
    }
    e.masa.push([u, v]);
  };
  for (let u = 27.5; u < 96; u += 3.4) {
    masaKur(u, 2.2);
    if (u > 38) masaKur(u + 1.6, -0.2);
  }
  // bordo güneş şemsiyesi (girişin yanında)
  for (const [u, v] of [
    [20.4, -3.4],
    [24.6, 0.6]
  ]) {
    K.mal('#d8d8d6', 0.4, 0.4).boru([u, 0, v], [u, 3.1, v], 0.04, 0.04, 8);
    K.mal('#6b1c20', 0.85);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2 + 0.39,
        b = ((i + 1) / 8) * PI * 2 + 0.39,
        A = [u + Math.cos(a) * 2.1, 2.55, v + Math.sin(a) * 2.1],
        E = [u + Math.cos(b) * 2.1, 2.55, v + Math.sin(b) * 2.1];
      K.dort(E, A, [u, 3.15, v], [u, 3.15, v]);
      K.dort(A, E, [u, 3.12, v], [u, 3.12, v]);
    }
    masaKur(u + 0.9, v + 0.5);
  }
  // çit ve çiçekler
  const z = zar(77),
    cit = (P, Q, w, h) => {
      const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      for (let t = 0; t < L; t += 0.46) {
        const u = P[0] + ((Q[0] - P[0]) * t) / L,
          v = P[1] + ((Q[1] - P[1]) * t) / L;
        for (const k of [-1, 1]) {
          const r = 0.4 + z() * 0.14;
          al('yaprak').kure(u + (z() - 0.5) * 0.2, h * (0.55 + z() * 0.12), v + k * w * 0.26, r, h * 0.5, r, 8, 6);
        }
        if (z() < 0.8) {
          K.mal(sec2(z, ['#c22a3a', '#e8e4e0', '#d84a7a', '#e2a12a']), 0.7).kure(u + z() * 0.3, 0.22 + z() * 0.12, v + w * 0.62 + z() * 0.25, 0.08, 0.07, 0.08, 6, 4);
        }
      }
      K.mal('#50565a', 0.6);
      const ry = Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]);
      K.yer((P[0] + Q[0]) / 2, 0, (P[1] + Q[1]) / 2, ry).kutu(0, 0.1, w * 0.25, L + 0.6, 0.24, w * 1.75);
      K.donusum();
      K.mal('#33291f', 1);
      K.yer((P[0] + Q[0]) / 2, 0, (P[1] + Q[1]) / 2, ry).kutu(0, 0.225, w * 0.25, L + 0.4, 0.02, w * 1.6);
      K.donusum();
      return [P, Q];
    };
  const CIT = [cit([27, 5.4], [54, 5.4], 1.1, 1.15), cit([58, 5.4], [94, 5.4], 1.1, 1.15), cit([-13.5, 17.6], [-2.6, 8.6], 1.1, 1.1)];

  // ---------- süs havuzu ----------
  const hc = [14.3, 13.2],
    hy = -1.0427,
    hr = [0.504, 0.864],
    hp = [0.864, -0.504];
  K.yer(hc[0], 0, hc[1], hy);
  K.mal('#33373c', 0.32, 0.1);
  for (const s of [-1, 1]) {
    K.kutu(0, 0.36, s * 5.25, 14, 0.76, 0.5);
    K.kutu(s * 6.75, 0.36, 0, 0.5, 0.76, 10);
  }
  K.mal('#565c62', 0.25, 0.1);
  for (const s of [-1, 1]) {
    K.kutu(0, 0.76, s * 5.25, 14.1, 0.06, 0.6);
    K.kutu(s * 6.75, 0.76, 0, 0.6, 0.06, 10.1);
  }
  K.mal('#23272b', 0.4, 0.5);
  const FI = [-5, -2.5, 0, 2.5, 5].flatMap(a => [
    [a, -1.8],
    [a, 1.8]
  ]);
  for (const [a, b] of FI) K.kutu(a, 0.56, b, 0.5, 0.22, 0.3);
  K.donusum();
  const su = new T.Mesh(new T.PlaneGeometry(13.1, 10.1).rotateX(-PI / 2), D.su);
  su.position.set(hc[0], 0.6, hc[1]);
  su.rotation.y = hy;
  su.receiveShadow = true;
  G.add(su);
  const fg = new T.CylinderGeometry(0.02, 0.09, 1, 7, 1, true).translate(0, 0.5, 0),
    fis = (e.fis = new T.InstancedMesh(fg, D.kopuk, FI.length * 3));
  fis.frustumCulled = false;
  fis.konum = FI.map(([a, b]) => [hc[0] + hr[0] * a + hp[0] * b, hc[1] + hr[1] * a + hp[1] * b]);
  G.add(fis);

  // ---------- kırmızı Y aydınlatma direkleri ----------
  const direk = (u, v, ry) => {
    const [x, zz] = dunya(u, v),
      y = (meydan(u, v) ?? B.h(x, zz)) - Y0;
    K.yer(u, y, v, ry);
    K.mal('#a3191f', 0.4, 0.2);
    K.boru([0, 0, 0], [0, 5.4, 0], 0.11, 0.08, 10);
    K.boru([0, 3.7, 0], [1.05, 4.75, 0], 0.07, 0.06, 8);
    K.boru([0, 4.2, 0], [-0.95, 5.25, 0], 0.07, 0.06, 8);
    K.boru([0, 5.4, 0], [0.85, 5.55, 0], 0.06, 0.05, 8);
    K.mal('#1d2022', 0.5, 0.3).kutu(0.02, 3.3, 0.12, 0.2, 0.34, 0.2);
    K.mal('#ffe7b8', 0.4, 0, 2);
    for (const [a, b] of [
      [1.1, 4.72],
      [-1, 5.22],
      [0.92, 5.5]
    ])
      K.kure(a, b, 0, 0.12, 0.09, 0.12, 8, 6);
    K.donusum();
    return [u, v, 0.14];
  };
  const YUV = [];
  for (const u of [26, 38, 51, 64, 77, 90, 103]) YUV.push(direk(u, 7.8, 0.2));
  YUV.push(direk(-11.4, 18.4, 0.9), direk(-6, 13.6, 0.9), direk(-1.5, 9.6, 0.9), direk(19.6, 0.4, 0.5));

  // ---------- meydan döşemesi ----------
  {
    const g = al('granit'),
      nv = 14,
      S0 = [];
    for (let i = 0; i <= MY.n; i++) {
      const u = MY.u0 + i,
        [a, b] = MY.M[i],
        s = [];
      for (let j = 0; j <= nv; j++) {
        const v = a + (b - a) * (j / nv),
          y = (meydan(u, v) ?? Y0) - Y0,
          e1 = (meydan(Math.min(u + 1, MY.u0 + MY.n), v) ?? Y0 + y) - (meydan(Math.max(u - 1, MY.u0), v) ?? Y0 + y),
          e2 = (meydan(u, Math.min(v + 0.8, b)) ?? Y0 + y) - (meydan(u, v - 0.8) ?? Y0 + y);
        const l = Math.hypot(e1 / 2, 1, e2 / 1.6);
        s.push(g.v(u, y, v, -e1 / 2 / l, 1 / l, -e2 / 1.6 / l, u / 9.6, v / 9.6));
      }
      S0.push(s);
      if (i)
        for (let j = 0; j < nv; j++) {
          const A = S0[i - 1],
            Q = S0[i];
          g.i.push(A[j], A[j + 1], Q[j + 1], A[j], Q[j + 1], Q[j]);
        }
      // yol kenarında ince bordür eteği
      if (i) {
        const q = MY.M[i - 1],
          t = u - 1;
        K.mal('#8b8f92', 0.8);
        K.dort([t, q[2] - Y0 - 0.8, q[1]], [u, MY.M[i][2] - Y0 - 0.8, b], [u, (meydan(u, b) ?? Y0) - Y0, b], [t, (meydan(t, q[1]) ?? Y0) - Y0, q[1]]);
      }
    }
    // zemine gömülü ışık çizgileri
    K.mal('#fff4dc', 0.5, 0, 2.2);
    const r = zar(12);
    for (let i = 0; i < 46; i++) {
      const u = -8 + r() * 112,
        q = MY.M[Math.round(u - MY.u0)],
        v = 8.6 + r() * (q[1] - 10.4);
      if (v > q[1] - 0.8 || (Math.abs((u - hc[0]) * hr[0] + (v - hc[1]) * hr[1]) < 8 && Math.abs((u - hc[0]) * hp[0] + (v - hc[1]) * hp[1]) < 6.4)) continue;
      const y = Math.max(meydan(u, v), meydan(u + 0.6, v), meydan(u - 0.6, v)) - Y0 + 0.012;
      K.kutu(u, y, v, 1.2, 0.012, 0.09, 0, 4);
    }
  }

  // ---------- çatı donanımı ----------
  K.mal('#a9b0b2', 0.6, 0.3);
  const cr = zar(5);
  for (const [u, v, a, b, h] of [
    [60, -50, 9, 5, 2.6],
    [84, -56, 6, 4, 2],
    [112, -44, 12, 6, 3],
    [130, -58, 5, 5, 1.8],
    [70, -30, 5, 3, 1.6],
    [100, -26, 8, 4, 2.2],
    [-20, -50, 10, 6, 3.2 + 3.8],
    [-8, -70, 5, 4, 1.8 + 3.8]
  ]) {
    K.kutu(u, UST + h / 2, v, a, h, b, 0.05);
    K.boru([u - a / 4, UST + h, v], [u - a / 4, UST + h + 0.5 + cr() * 0.4, v], 0.6, 0.6, 14);
  }

  // ---------- E-80 tarafındaki açık otopark ----------
  otopark(m, e, G, al('asfalt'), K);

  bitir(['granit', 'asfalt']);

  // ---------- çarpışma ----------
  const DV = (e.d = []),
    dv = (P, Q, ust, alt = -9) => {
      const a = dunya(...P),
        b = dunya(...Q);
      DV.push(a[0], a[1], b[0], b[1], Y0 + ust, Y0 + alt, 0);
    },
    yol = (P, ust, alt) => {
      for (let i = 0; i + 1 < P.length; i++) dv(P[i], P[i + 1], ust, alt);
    };
  yol([H0, H1, [21.6, -9], F0, F1, F2, L3, p9, p5, [148, -60], kay(p4, p3, 7), [36.8, -77.6], p2, [36.6, -67.4], [19.6, -69], p1, [15.9, -89], [-41.4, -94.8], p14], UST);
  yol([p14, [-53, -30.4], [-16.6, 8.4], [-2.4, -4], H0], UST);
  dv(L1, L2, UST, 4.3);
  dv([21.9, -7.6], L1, UST, 4.3);
  dv(p13, W1, UST, 6);
  dv(p14, p13, UST, 6);
  dv(p4, p3, UST, 2);
  yol([S1[0], S1[1], S1[2], S1[3]], UST, TER);
  for (const [P, Q] of CIT) dv(P, Q, 1.1);
  {
    const k = [
      [-7, -5.5],
      [7, -5.5],
      [7, 5.5],
      [-7, 5.5],
      [-7, -5.5]
    ].map(([a, b]) => [hc[0] + hr[0] * a + hp[0] * b, hc[1] + hr[1] * a + hp[1] * b]);
    yol(k, 0.8);
  }
  e.e = [...YUV, [8.6, -6.1, 0.5], [3.95, -3.9, 0.45], [10.5, -11.4, 0.4], ...e.masa.map(q => [q[0], q[1], 0.42])].map(([u, v, r]) => [...dunya(u, v), r]);
  for (let u = 24; u <= 98; u += 5.7) e.e.push([...dunya(u, PV), 0.12]);

  // zemin: meydan ve (yukarıdan gelene) çatı
  e.zf = (x, zz, y) => {
    const [u, v] = yerel(x, zz);
    if (u < -60 || u > 170 || v < -100 || v > 40) return null;
    if (y > Y0 + ALT - 2 && y < 1e8 && (icinde(CATI, u, v) || icinde(BATI, u, v))) return Y0 + UST;
    if (y > Y0 + TER - 1 && y < 1e8 && v > -16 && icinde([L0, L1, L2, L3, S1[3], S1[2], S1[1], S1[0]], u, v)) return Y0 + TER;
    if (v < -14) return null;
    return meydan(u, v);
  };
  // girişler
  const o = m.o,
    kapi = (u, v, ny, ad, tur, r = 2.6) => ({ p: dunya(u, v), n: [Math.sin(YON + ny), Math.cos(YON + ny)], ad, tur, r });
  const KP = [
    kapi(13.5, -11.4, 0, 'Atlaspark AVM', 'avm', 6),
    kapi(28, -73, PI, 'Atlaspark AVM', 'avm', 4),
    kapi(104, 2.4, 0, 'Atlaspark AVM', 'avm', 4),
    kapi(37.6, -1.2, 0, 'Kahve Dünyası', 'kafe'),
    kapi(56, -1.2, 0, 'Mado', 'kafe'),
    kapi(85, -1.2, 0, 'Mado', 'kafe'),
    kapi(...[e.dStar[0], e.dStar[2]], 0.7, 'Starbucks', 'kafe')
  ];
  e.et = (x, zz) => {
    let en = null,
      b = 1e9;
    for (const k of KP) {
      const d = Math.hypot(x - k.p[0], zz - k.p[1]);
      if (d < k.r && d < b) {
        b = d;
        en = k;
      }
    }
    return (
      en && {
        yazi: `Gir: ${en.ad}`,
        f: () => o.icGir(en.tur, en.ad, { x: en.p[0], z: en.p[1], nx: en.n[0], nz: en.n[1], al: en.tur === 'avm' ? 16409 : 260, tip: en.tur === 'avm' ? 1 : 2 })
      }
    );
  };
  // ışık, fıskiye, ekran
  const M4 = new T.Matrix4();
  let son = -1,
    sayac = 0;
  e.gun = (dt, t) => {
    G.visible = o.dis.hazir(e.x, e.z);
    if (e.u > 420) return;
    const g = U.uGece.value;
    if (Math.abs(g - son) > 0.01) {
      son = g;
      D.ledA.emissiveIntensity = D.ledB.emissiveIntensity = 0.12 + g * 1.5;
      D.sof.emissiveIntensity = g * 0.3;
      D.camK.emissiveIntensity = g * 0.75;
      D.ic1.emissiveIntensity = 0.3 + g * 0.75;
      D.ic2.emissiveIntensity = 0.35 + g * 0.6;
      D.amblem.emissiveIntensity = 0.3 + g * 0.75;
      D.kopuk.emissiveIntensity = 0.08 + g * 0.35;
    }
    if (e.u < 160) {
      fis.konum.forEach(([u, v], i) => {
        const h = 0.9 + 0.65 * Math.sin(t * 1.1 + i * 1.3) + 0.12 * Math.sin(t * 9 + i);
        for (let k = 0; k < 3; k++) {
          const s = 1 - k * 0.22;
          M4.makeScale(1 + k * 1.1, Math.max(0.15, h * s), 1 + k * 1.1).setPosition(u, 0.62, v);
          fis.setMatrixAt(i * 3 + k, M4);
        }
      });
      fis.instanceMatrix.needsUpdate = true;
      sayac -= dt;
      if (sayac < 0) {
        sayac = 7;
        e.ekran.ciz();
      }
    }
  };
  e.gun(1, 0);
}
const sec2 = (z, a) => a[(z() * a.length) | 0];

// afişler: marka taşımayan moda görselleri
const AF = [];
function afis(i) {
  if (AF[i]) return AF[i];
  const z = zar(60 + i),
    t = doku(
      384,
      256,
      (g, w, h) => {
        const r = [
          ['#c9dceb', '#7aa4c8'],
          ['#1b2f63', '#3f63b0'],
          ['#e9e4dc', '#c9bba8'],
          ['#20242c', '#5a6272']
        ][i];
        const q = g.createLinearGradient(0, 0, w, h);
        q.addColorStop(0, r[0]);
        q.addColorStop(1, r[1]);
        g.fillStyle = q;
        g.fillRect(0, 0, w, h);
        for (let k = 0; k < 5; k++) {
          const x = 40 + k * 74 + z() * 14,
            b = 178 + z() * 30,
            y = h - b;
          g.fillStyle = `hsl(${z() * 360},${20 + z() * 40}%,${25 + z() * 50}%)`;
          g.beginPath();
          g.roundRect(x - 23, y + 42, 46, b, 16);
          g.fill();
          g.fillStyle = ['#d9a583', '#c48e6c', '#e2b797', '#a9744f'][(z() * 4) | 0];
          g.beginPath();
          g.ellipse(x, y + 24, 13, 17, 0, 0, 7);
          g.fill();
          g.fillStyle = ['#2a1c14', '#4a2f1e', '#1a1614', '#7a5230'][(z() * 4) | 0];
          g.beginPath();
          g.ellipse(x, y + 15, 15, 12, 0, 0, 7);
          g.fill();
        }
      },
      false
    );
  AF[i] = new T.MeshStandardMaterial({ map: t, roughness: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12 });
  AF[i].ortak = true;
  return AF[i];
}
// LED ekran: dönüşümlü etkinlik duyuruları
let EK;
function ekranYap() {
  if (EK) return EK;
  const c = document.createElement('canvas');
  c.width = 816;
  c.height = 600;
  const g = c.getContext('2d'),
    t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  const S = [
    ['#8c2f1e', '#c9562c', 'Ramazan Eğlencesi', ['Çarşamba · Çocuk atölyesi', 'Perşembe · Karagöz ve Hacivat', 'Cuma · Tasavvuf musikisi'], '#fff2d8'],
    ['#14264e', '#2f62b0', 'Hafta Sonu Konseri', ['Cumartesi 20.00', 'Meydan sahnesi', 'Giriş ücretsiz'], '#ffffff'],
    ['#5c1240', '#b0356e', 'Sezon İndirimi', ['Yüzlerce üründe', '%50’ye varan indirim', 'Tüm katlarda'], '#ffe6f0']
  ];
  let i = 0;
  const ciz = () => {
    const [a, b, bas, L, r] = S[i++ % S.length],
      q = g.createLinearGradient(0, 0, 816, 600);
    q.addColorStop(0, a);
    q.addColorStop(1, b);
    g.fillStyle = q;
    g.fillRect(0, 0, 816, 600);
    g.strokeStyle = 'rgba(255,220,170,.16)';
    g.lineWidth = 7;
    for (let k = 0; k < 40; k++) {
      const x = (k % 8) * 108 + 30,
        y = ((k / 8) | 0) * 130 + 40;
      g.beginPath();
      g.arc(x, y, 26, k, k + 4.4);
      g.stroke();
    }
    g.textAlign = 'center';
    g.fillStyle = r;
    g.font = '700 92px "Barlow Condensed",sans-serif';
    g.fillText(bas, 408, 138);
    L.forEach((s, k) => {
      g.fillStyle = 'rgba(255,255,255,.93)';
      g.beginPath();
      g.roundRect(78, 196 + k * 122, 660, 96, 26);
      g.fill();
      g.fillStyle = a;
      g.font = '700 54px "Barlow Condensed",sans-serif';
      g.fillText(s, 408, 262 + k * 122);
    });
    t.needsUpdate = true;
  };
  ciz();
  EK = { m: new T.MeshStandardMaterial({ color: 0x111111, roughness: 0.4, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.85 }), ciz };
  EK.m.ortak = true;
  return EK;
}

// ---- otopark: asfalt, çizgiler, aydınlatma; araçlar yaşam katmanında
const SIRA = [];
function otopark(m, e, G, g, K) {
  const B = m.B,
    y = (u, v) => B.h(...dunya(u, v)) - Y0,
    on = u => (u < 20.5 ? -95 + ((u + 43.9) / 64.4) * 6.3 : u < 36.7 ? -88.7 + ((u - 20.5) / 16.2) * 9.5 : -79.2 + ((u - 36.7) / 110.9) * 10.2),
    ar = u => {
      let v = on(u) - 2;
      for (; v > -118; v -= 0.6) {
        const [x, z] = dunya(u, v),
          q = B.yakin(x, z, 16, a => B.y.s[a] <= 8);
        if (q && q.d < B.y.w[q.e] / 10 + 5.5) break;
      }
      return Math.max(v, on(u) - 34);
    };
  const N = 48,
    P = [];
  for (let i = 0; i <= N; i++) {
    const u = -43 + (i / N) * 188,
      a = on(u) + (u > 20.5 && u < 36.7 ? 8 : 1.6),
      b = ar(u),
      s = [];
    for (let j = 0; j <= 9; j++) {
      const v = a + ((b - a) * j) / 9;
      s.push(g.v(u, y(u, v) + 0.06, v, 0, 1, 0, u / 6, v / 6));
    }
    P.push(s);
    if (i)
      for (let j = 0; j < 9; j++) {
        const A = P[i - 1],
          Q = P[i];
        g.i.push(A[j], Q[j + 1], A[j + 1], A[j], Q[j], Q[j + 1]);
      }
  }
  const cizgi = (a, b, w = 0.1) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      x = ((b[0] - a[0]) / L) * w * 0.5,
      z = ((b[1] - a[1]) / L) * w * 0.5,
      q = (p, s) => [p[0] - z * s, y(p[0], p[1]) + 0.09, p[1] + x * s];
    K.dort(q(a, 1), q(b, 1), q(b, -1), q(a, -1));
  };
  K.mal('#dcdedb', 0.8);
  SIRA.length = 0;
  for (let u = 40; u < 138; u += 2.55)
    for (const [k, d] of [
      [7, 0],
      [18.5, PI],
      [23.7, 0]
    ]) {
      const v = on(u) - k;
      if (v - 2.6 < ar(u) + 1.5) continue;
      cizgi([u, v + 2.5], [u, v - 2.5]);
      SIRA.push([u + 1.27, v, d]);
    }
  for (let u = -36; u < 12; u += 2.55) {
    const v = on(u) - 9;
    if (v - 2.6 < ar(u) + 1) continue;
    cizgi([u, v + 2.5], [u, v - 2.5]);
    SIRA.push([u + 1.27, v, 0]);
  }
  for (const u of [-20, 6, 48, 74, 100, 126]) {
    const v = on(u) - 13,
      k = y(u, v);
    K.mal('#7d8488', 0.4, 0.7).boru([u, k, v], [u, k + 9, v], 0.1, 0.06, 8);
    K.kutu(u, k + 9, v, 2.6, 0.1, 0.24);
    K.mal('#fff0cf', 0.4, 0, 2).kutu(u - 1, k + 8.93, v, 0.6, 0.05, 0.2);
    K.kutu(u + 1, k + 8.93, v, 0.6, 0.05, 0.2);
  }
}
// ---- yaşam: teras müşterileri, meydanda gezenler, otoparktaki araçlar
export function atlasYasam(m, e) {
  const KISI = ['erkek1', 'erkek2', 'erkek3', 'dede', 'kadin1', 'kadin2', 'kadin3', 'teyze'],
    ins = (u, v, yon, poz, o = {}) => m.insan(e, sec(KISI), ...dunya(u, v), YON + yon, poz, o),
    SOZ = ['Burada buluşalım mı?', 'Sinema kaçta başlıyordu?', 'Bir çay içelim.', 'Hava çok güzel bugün.', 'İndirim varmış içeride.', 'Çocuklar havuzu çok seviyor.'];
  for (let u = 27.5; u < 96; u += 3.4) {
    for (const s of [-1, 1])
      if (R() < 0.42) {
        const k = ins(u + s * 0.78, 2.2, -s * (PI / 2), 'otur');
        if (R() < 0.4) k.soz = SOZ;
      }
  }
  const tur = (P, bas) => {
    const k = ins(...P[bas], 0, 'yuru');
    k.rota = P.map(([u, v]) => [...dunya(u, v), 'dur', R() < 0.35 ? 2 + R() * 6 : 0]);
    k.ri = (bas + 1) % P.length;
    k.v0 = 0.9 + R() * 0.5;
    if (R() < 0.4) k.soz = SOZ;
  };
  const Y = [
    [
      [13.5, -11],
      [16.4, 1.6],
      [24.6, 9.4],
      [60, 10.4],
      [98, 9.4],
      [60, 9.2],
      [24.2, 8.4],
      [15.4, 1.2]
    ],
    [
      [-1.8, 12.6],
      [4.6, 7.4],
      [13, 1.4],
      [14.4, -10.6],
      [11.6, 1.2],
      [3.6, 8.2]
    ],
    [
      [100, 8.2],
      [70, 12.2],
      [30, 12.6],
      [26.4, 18.2],
      [40, 17.4],
      [80, 14.4]
    ],
    [
      [2.6, 12.6],
      [8.6, 23.0],
      [16, 23.4],
      [25.2, 18.4],
      [24.4, 11.4],
      [17, 2.4],
      [8, 7.2]
    ]
  ];
  for (let i = 0; i < 14; i++) {
    const p = Y[i % Y.length];
    tur(p, (R() * p.length) | 0);
  }
  for (const [u, v, a] of [
    [5.2, 8.4, 0.9],
    [4.4, 9.4, 1.4],
    [24.6, 13.2, -1.6],
    [33.4, 10.2, 2.4],
    [34.4, 9.4, -0.8]
  ])
    ins(u, v, a, 'dur').soz = SOZ;
  // otopark
  const TP = ['sedan', 'sedan', 'hatchback', 'hatchback', 'suv', 'suv', 'luks', 'panelvan'],
    H = SIRA.filter(() => R() < 0.62).slice(0, m.o.a?.tasitYakin ? 46 : 46);
  for (const [u, v, d] of H) m.arac(e, sec(TP), ...dunya(u, v), YON + d + (R() - 0.5) * 0.04);
}
