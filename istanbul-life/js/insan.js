// İnsanlar: gerçekçi modeller, kemik dokusuyla toplu çizim, prosedürel canlandırma (yürüme, koşma, oturma, kavga, namaz, usta işleri, futbol...)
import * as T from '../vendor/three/three.module.js';
import { ilb } from './ilb.js';
import { Kurucu, modelMalzeme } from './geo.js';
import { U } from './malzeme.js';
export const TIPLER = [
  'oyuncu',
  'erkek1',
  'erkek2',
  'erkek3',
  'dede',
  'usta1',
  'usta2',
  'kadin1',
  'kadin2',
  'kadin3',
  'teyze',
  'polis',
  'jandarma',
  'asker',
  'ozelharekat',
  'futbolcu',
  'koruma'
];
export const KADIN = new Set(['kadin1', 'kadin2', 'kadin3', 'teyze']);
const MX = 160,
  KM = 22;
let KEM,
  B = {};
const sin = Math.sin,
  cos = Math.cos,
  PI = Math.PI;
// ---- pozlar: E = [x,y,z]*22 açı, P = kalça ötelemesi ----
const s = (E, k, x, y = 0, z = 0) => {
  const i = B[k] * 3;
  E[i] = x;
  E[i + 1] = y;
  E[i + 2] = z;
};
const kol = (E, y, ux, uz, dx, dz = 0, uy = 0) => {
  const i = y === 'l' ? 1 : -1;
  s(E, 'upperarm_' + y, ux, uy * i, uz * i);
  s(E, 'lowerarm_' + y, dx, 0, dz * i);
};
const bac = (E, y, ux, uz, dx, ax = 0) => {
  const i = y === 'l' ? 1 : -1;
  s(E, 'thigh_' + y, ux, 0, uz * i);
  s(E, 'calf_' + y, dx);
  s(E, 'foot_' + y, ax, 0, -uz * i); // taban yere düz bassın
};
export const POZ = {
  dur(E, P, t, f) {
    const n = sin(t * 1.6 + f) * 0.012;
    s(E, 'spine_02', n * 1.5 + 0.02);
    s(E, 'spine_03', n);
    s(E, 'neck_01', -0.02, sin(t * 0.37 + f) * 0.22);
    s(E, 'head', 0.02, sin(t * 0.37 + f) * 0.16);
    kol(E, 'l', 0.03, -0.01, -0.2);
    kol(E, 'r', 0.02, -0.01, -0.24);
    bac(E, 'l', -0.01, -0.045, 0.03, -0.02);
    bac(E, 'r', 0.02, -0.045, 0.03, -0.05);
    s(E, 'pelvis', 0, sin(t * 0.23 + f) * 0.04);
  },
  yuru(E, P, t, f, a, k) {
    yuruy(E, P, a, k?.hiz ? adimGen(k.hiz) : 1, false, 1, 0.045);
  },
  kos(E, P, t, f, a) {
    yuruy(E, P, a, 1, true, 1, 0.2);
  },
  sessiz(E, P, t, f, a) {
    yuruy(E, P, a, 0.8, false, 0.4, 0.3);
    bac(E, 'l', -0.75 - 0.45 * sin(a), 0.06, 1.15, -0.3);
    bac(E, 'r', -0.75 + 0.45 * sin(a), 0.06, 1.15, -0.3);
    P[1] = 0;
    s(E, 'spine_01', 0.35);
    s(E, 'neck_01', -0.3);
  },
  zipla(E, P, t, f) {
    bac(E, 'l', -0.7, 0.06, 1.0, 0.4);
    bac(E, 'r', 0.1, 0.06, 0.55, 0.5);
    kol(E, 'l', -0.6, 0.5, -0.7);
    kol(E, 'r', 0.5, 0.5, -0.6);
    s(E, 'spine_01', 0.12);
  },
  otur(E, P, t, f) {
    bac(E, 'l', -1.5, 0.1, 1.5, 0.02);
    bac(E, 'r', -1.48, 0.1, 1.48, 0.02);
    s(E, 'spine_01', -0.06);
    s(E, 'spine_02', 0.06 + sin(t * 1.4 + f) * 0.01);
    kol(E, 'l', -0.32, 0.06, -0.75);
    kol(E, 'r', -0.34, 0.06, -0.72);
    s(E, 'head', 0.05, sin(t * 0.5 + f) * 0.25);
  },
  cay(E, P, t, f) {
    POZ.otur(E, P, t, f);
    const u = Math.max(0, sin(t * 0.7 + f)) ** 3;
    kol(E, 'r', -0.55 - 0.5 * u, 0.15, -0.95 - 1.05 * u, 0, -0.35);
    s(E, 'head', -0.05 * u, 0.1);
  },
  sur(E, P, t, f, a) {
    bac(E, 'l', -1.32, 0.1, 1.0, 0.1);
    bac(E, 'r', -1.36, 0.08, 0.95, 0.15);
    s(E, 'spine_01', -0.14);
    s(E, 'spine_02', 0.08);
    const d = a || 0;
    kol(E, 'l', -1.02 + d * 0.25, 0.02, -0.62, 0, -0.1);
    kol(E, 'r', -1.02 - d * 0.25, 0.02, -0.62, 0, -0.1);
    s(E, 'head', 0.02, d * 0.3);
  },
  moto(E, P, t, f, a) {
    bac(E, 'l', -1.15, 0.28, 1.55, 0.1);
    bac(E, 'r', -1.15, 0.28, 1.55, 0.1);
    s(E, 'spine_01', 0.28);
    s(E, 'spine_02', 0.12);
    s(E, 'neck_01', -0.3);
    kol(E, 'l', -1.0, 0.22, -0.4, 0, -0.1);
    kol(E, 'r', -1.0, 0.22, -0.4, 0, -0.1);
  },
  konus(E, P, t, f) {
    POZ.dur(E, P, t, f);
    const a = sin(t * 2.1 + f),
      b = sin(t * 3.3 + f * 2);
    kol(E, 'r', -0.5 - 0.25 * a, 0.15, -1.15 - 0.3 * b, 0.2 * a);
    kol(E, 'l', -0.25 + 0.2 * b, 0.12, -0.8 + 0.25 * a);
    s(E, 'head', 0.04 * b, 0.12 * a, 0.03 * b);
    s(E, 'spine_03', 0, 0.08 * a);
  },
  telefon(E, P, t, f) {
    POZ.dur(E, P, t, f);
    kol(E, 'r', -0.62, 0.32, -2.25, 0.25);
    s(E, 'head', 0.04, -0.1, -0.1);
  },
  // telsizle konuşur; arada indirip çevreyi izler
  telsiz(E, P, t, f) {
    POZ.dur(E, P, t, f);
    const u = Math.min(1, Math.max(0, 1.4 * sin(t * 0.45 + f) + 0.4));
    kol(E, 'r', 0.02 - 0.86 * u, -0.01 + 0.1 * u, -0.24 - 1.9 * u, -0.42 * u);
    kol(E, 'l', 0.02, -0.01, -0.3);
    s(E, 'head', 0.03 + 0.05 * u, sin(t * 0.4 + f) * 0.4 * (1 - u));
  },
  // eller önde kavuşturulmuş koruma duruşu
  koruma(E, P, t, f) {
    POZ.dur(E, P, t * 0.5, f);
    kol(E, 'l', -0.2, -0.02, -0.52, -0.62, 0);
    kol(E, 'r', -0.18, -0.02, -0.52, -0.6, 0);
    bac(E, 'l', 0, 0.01, 0.02);
    bac(E, 'r', 0, 0.01, 0.02);
    const b = sin(t * 0.33 + f);
    s(E, 'head', 0.02, b * Math.abs(b) * 0.6);
  },
  mesaj(E, P, t, f) {
    POZ.dur(E, P, t, f);
    kol(E, 'r', -0.55, 0.02, -1.35, 0, -0.3);
    kol(E, 'l', -0.5, 0.02, -1.35, 0, -0.35);
    s(E, 'neck_01', 0.3);
    s(E, 'head', 0.28);
  },
  yumrukR(E, P, t, f, a) {
    gard(E);
    const u = sin(Math.min(1, a) * PI);
    kol(E, 'r', -0.7 - 0.85 * u, 0.1 + 0.1 * u, -1.9 + 1.75 * u);
    s(E, 'spine_02', 0.08, 0.45 * u);
    s(E, 'spine_03', 0, 0.35 * u);
  },
  yumrukL(E, P, t, f, a) {
    gard(E);
    const u = sin(Math.min(1, a) * PI);
    kol(E, 'l', -0.7 - 0.85 * u, 0.1 + 0.1 * u, -1.9 + 1.75 * u);
    s(E, 'spine_02', 0.08, -0.35 * u);
    s(E, 'spine_03', 0, -0.3 * u);
  },
  tekme(E, P, t, f, a) {
    gard(E);
    const u = sin(Math.min(1, a) * PI);
    bac(E, 'r', -1.55 * u, 0.1, 0.9 * (1 - u) * u * 3, -0.2);
    s(E, 'spine_01', -0.22 * u);
  },
  gard(E) {
    gard(E);
  },
  sersem(E, P, t, f, a) {
    POZ.dur(E, P, t, f);
    s(E, 'spine_01', -0.35 * sin(Math.min(1, a) * PI));
    s(E, 'head', -0.4 * sin(Math.min(1, a) * PI), 0.3);
    kol(E, 'l', -0.5, 0.6, -0.8);
    kol(E, 'r', -0.4, 0.6, -0.8);
  },
  yat(E, P, t, f) {
    s(E, 'pelvis', -PI / 2);
    P[1] = -0.8;
    kol(E, 'l', -0.1, 0.75, -0.3);
    kol(E, 'r', 0.1, 0.9, -0.6);
    bac(E, 'l', -0.12, 0.16, 0.25);
    bac(E, 'r', -0.4, 0.1, 0.75);
    s(E, 'head', 0, 0.4);
  },
  eller(E, P, t, f) {
    POZ.dur(E, P, t, f);
    kol(E, 'l', -0.3, 2.3, -0.4);
    kol(E, 'r', -0.3, 2.3, -0.4);
  },
  dizcok(E, P, t, f) {
    bac(E, 'l', -0.05, 0.1, 1.85, 0.9);
    bac(E, 'r', -0.05, 0.1, 1.85, 0.9);
    s(E, 'spine_01', 0.1);
    kol(E, 'l', 0.55, 0.1, -0.5);
    kol(E, 'r', 0.55, 0.1, -0.5);
    s(E, 'head', 0.3);
  },
  // Türk ustalar
  cekic(E, P, t, f) {
    const a = (t * 1.5 + f) % 1,
      u = a < 0.6 ? a / 0.6 : 1 - (a - 0.6) / 0.4;
    bac(E, 'l', -0.35, 0.12, 0.45, -0.1);
    bac(E, 'r', 0.2, 0.12, 0.3, -0.1);
    s(E, 'spine_01', 0.38 + 0.12 * (1 - u));
    s(E, 'spine_02', 0.12);
    kol(E, 'r', -0.55 - 1.25 * u, 0.2, -0.75 - 0.8 * u);
    kol(E, 'l', -0.75, 0.15, -0.75);
    s(E, 'neck_01', 0.1);
    s(E, 'head', 0.1);
  },
  kurek(E, P, t, f) {
    const a = ((t * 0.55 + f) % 1) * 2 * PI,
      u = 0.5 + 0.5 * sin(a),
      y = 0.5 * cos(a);
    bac(E, 'l', -0.5, 0.16, 0.75, -0.2);
    bac(E, 'r', 0.1, 0.16, 0.55, -0.2);
    s(E, 'pelvis', 0, y * 0.5);
    s(E, 'spine_01', 0.75 - 0.55 * u, y * 0.4);
    s(E, 'spine_02', 0.15, y * 0.3);
    kol(E, 'r', -0.55 - 0.25 * u, 0.12, -0.75);
    kol(E, 'l', -0.95 - 0.2 * u, 0.1, -0.35);
    s(E, 'head', -0.15);
  },
  mala(E, P, t, f) {
    const a = sin(t * 2.2 + f),
      b = cos(t * 1.1 + f);
    bac(E, 'l', -0.12, 0.1, 0.2);
    bac(E, 'r', 0.05, 0.1, 0.15);
    kol(E, 'r', -1.35 + 0.3 * b, 0.25 + 0.3 * a, -0.65 - 0.2 * b);
    kol(E, 'l', -0.6, 0.1, -1.25);
    s(E, 'spine_02', 0.06, 0.12 * a);
    s(E, 'head', -0.1 + 0.1 * b);
  },
  tasi(E, P, t, f, a) {
    yuruy(E, P, a, 0.85, false, 0, 0.04);
    kol(E, 'l', -0.62, 0.06, -1.0, 0, -0.1);
    kol(E, 'r', -0.62, 0.06, -1.0, 0, -0.1);
    s(E, 'spine_01', -0.1);
  },
  elarabasi(E, P, t, f, a) {
    yuruy(E, P, a, 0.9, false, 0, 0.22);
    kol(E, 'l', 0.12, 0.12, -0.28);
    kol(E, 'r', 0.12, 0.12, -0.28);
  },
  kaynak(E, P, t, f) {
    bac(E, 'l', -1.9, 0.22, 2.1, -0.35);
    bac(E, 'r', -1.0, 0.2, 1.95, 0.5);
    s(E, 'spine_01', 0.4);
    s(E, 'head', 0.3);
    kol(E, 'r', -0.95, 0.02, -0.75, 0, -0.25);
    kol(E, 'l', -0.8, 0.02, -0.95, 0, -0.25);
    P[1] = -0.02;
  },
  // cami
  kiyam(E, P, t, f) {
    POZ.dur(E, P, 0, 0);
    kol(E, 'l', -0.38, -0.02, -1.45, -0.65, 0);
    kol(E, 'r', -0.36, -0.02, -1.45, -0.7, 0);
    s(E, 'neck_01', 0.22);
    s(E, 'head', 0.22);
  },
  ruku(E) {
    s(E, 'pelvis', 1.3);
    bac(E, 'l', -1.3, 0.03, 0.02);
    bac(E, 'r', -1.3, 0.03, 0.02);
    s(E, 'spine_02', 0.15);
    kol(E, 'l', -1.1, 0.08, -0.12);
    kol(E, 'r', -1.1, 0.08, -0.12);
    s(E, 'neck_01', -0.1);
  },
  secde(E, P) {
    s(E, 'pelvis', 1.75);
    bac(E, 'l', -2.05, 0.06, 2.1, 0.7);
    bac(E, 'r', -2.05, 0.06, 2.1, 0.7);
    s(E, 'spine_01', 0.22);
    s(E, 'spine_02', 0.25);
    kol(E, 'l', -2.25, 0.35, -1.7);
    kol(E, 'r', -2.25, 0.35, -1.7);
    s(E, 'neck_01', -0.25);
    s(E, 'head', -0.2);
    P[1] = -0.0;
  },
  tahiyyat(E, P, t, f) {
    bac(E, 'l', -1.62, 0.1, 2.55, 0.8);
    bac(E, 'r', -1.62, 0.1, 2.55, 0.8);
    s(E, 'spine_01', 0.05);
    kol(E, 'l', -0.42, 0.06, -0.5);
    kol(E, 'r', -0.42, 0.06, -0.5);
    s(E, 'neck_01', 0.18);
    s(E, 'head', 0.15);
  },
  kuran(E, P, t, f) {
    POZ.tahiyyat(E, P, t, f);
    const u = sin(t * 1.7 + f) * 0.09;
    s(E, 'spine_01', 0.15 + u);
    kol(E, 'l', -0.7, 0.02, -0.85, 0, -0.2);
    kol(E, 'r', -0.7, 0.02, -0.85, 0, -0.2);
    s(E, 'head', 0.3);
  },
  // futbol
  sut(E, P, t, f, a) {
    const u = Math.min(1, a),
      g = u < 0.45 ? u / 0.45 : 1,
      v = u < 0.45 ? 0 : (u - 0.45) / 0.55;
    bac(E, 'r', 0.75 * g - 1.95 * sin((Math.min(1, v * 1.4) * PI) / 2), 0.1, 1.25 * g * (1 - v), 0.5);
    bac(E, 'l', -0.2, 0.06, 0.35, -0.1);
    kol(E, 'l', -0.8 * g, 0.7, -0.4);
    kol(E, 'r', 0.7 * g, 0.4, -0.4);
    s(E, 'spine_01', 0.12 - 0.2 * g + 0.4 * v, 0.3 * g - 0.5 * v);
  },
  esne(E, P, t, f) {
    const a = sin(t * 1.2 + f);
    bac(E, 'l', -0.05, 0.42, 0.02);
    bac(E, 'r', -0.05, 0.42, 0.02);
    s(E, 'spine_01', 0.3 + 0.3 * Math.abs(a), 0, a * 0.45);
    kol(E, 'l', -0.3, 1.0, -0.3);
    kol(E, 'r', -0.3, 1.0, -0.3);
  },
  selam(E, P, t, f) {
    POZ.dur(E, P, t, f);
    kol(E, 'r', -0.4, 2.4, -0.5 + sin(t * 7) * 0.35, 0.3);
  },
  nobet(E, P, t, f) {
    POZ.dur(E, P, t * 0.3, f);
    kol(E, 'l', 0.25, 0.12, -0.9, -0.5);
    kol(E, 'r', 0.25, 0.12, -0.9, -0.5);
    bac(E, 'l', 0, 0.13, 0);
    bac(E, 'r', 0, 0.13, 0);
  },
  makas(E, P, t, f) {
    const a = sin(t * 5 + f);
    POZ.dur(E, P, t, f);
    kol(E, 'r', -1.15, 0.25, -0.95 + 0.12 * a, 0, -0.2);
    kol(E, 'l', -1.05, 0.2, -0.95 - 0.08 * a, 0, -0.2);
    s(E, 'head', 0.22);
  },
  kasa(E, P, t, f) {
    POZ.dur(E, P, t, f);
    const a = sin(t * 1.7 + f);
    kol(E, 'r', -0.65 - 0.2 * a, 0.1, -0.95 + 0.3 * a);
    kol(E, 'l', -0.55 + 0.15 * a, 0.1, -1.0);
    s(E, 'head', 0.15, a * 0.15);
  }
};
const abs2 = a => {
  const q = cos(a);
  return q * q;
};
function gard(E) {
  bac(E, 'l', -0.32, 0.08, 0.35, -0.05);
  bac(E, 'r', 0.22, 0.12, 0.35, -0.05);
  s(E, 'spine_01', 0.1);
  kol(E, 'l', -0.85, 0.12, -1.75);
  kol(E, 'r', -0.7, 0.1, -1.9);
  s(E, 'head', 0.08);
}
// Yürüyüş çözümlemesi eğrileri (derece): çevrimin onda birlerinde kalça, diz ve bilek açısı; 0 = topuğun yere değdiği an
const DR = PI / 180,
  YUR = [
    [30, 25, 16, 6, -4, -10, -3, 14, 27, 32],
    [6, 16, 17, 11, 7, 11, 36, 60, 46, 17],
    [0, -5, 3, 8, 11, 6, -15, -7, 1, 2]
  ],
  KOS = [
    [40, 30, 13, -5, -17, -13, 10, 38, 54, 50],
    [20, 38, 38, 26, 20, 50, 92, 102, 70, 32],
    [6, 18, 22, 6, -18, -20, -8, 0, 5, 7]
  ];
// çevrimsel Catmull-Rom ara değeri
const egri = (d, p) => {
  const x = (p - Math.floor(p)) * 10,
    i = x | 0,
    t = x - i,
    a = d[(i + 9) % 10],
    b = d[i % 10],
    c = d[(i + 1) % 10],
    e = d[(i + 2) % 10];
  return (b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - e + t * (3 * (b - c) + e - a)))) * DR;
};
const DB = 2 * PI,
  UB = 0.43,
  BB = 0.42;
// a: adım fazı (2π = iki adım); g: adım genliği; ko: koşu; P[1] basan ayağı yere oturtur
function yuruy(E, P, a, g = 1, ko = false, kolSal = 1, eg = 0) {
  const C = ko ? KOS : YUR,
    p0 = a / DB;
  let dip = 1e9;
  for (const [y, p] of [
    ['l', p0],
    ['r', p0 + 0.5]
  ]) {
    const h = egri(C[0], p) * g,
      d = egri(C[1], p) * (0.4 + 0.6 * g),
      b = egri(C[2], p) * g;
    bac(E, y, -h, -0.075, Math.max(0.03, d), -b);
    const w = h - d + b, // tabanın yatayla açısı (+ uç yukarı)
      m = -(UB * cos(h) + BB * cos(h - d));
    dip = Math.min(dip, m - 0.075 * cos(w) - 0.06 * sin(w), m - 0.075 * cos(w) + 0.13 * sin(w));
  }
  const bas = -(UB + BB + 0.075) - dip; // basan ayak tam yerde
  P[1] = ko ? Math.max(bas, -0.055 - 0.04 * cos(2 * DB * (p0 - 0.17))) : bas;
  const c = cos(a - 0.35), // sol bacak öndeyken +1
    k = ko ? 0.12 : 0.06 * g;
  s(E, 'pelvis', 0, -k * c, (ko ? 0.035 : 0.03) * sin(a));
  s(E, 'spine_01', eg * 0.6, k * 0.8 * c, -0.02 * sin(a));
  s(E, 'spine_02', eg * 0.4, k * 0.7 * c);
  s(E, 'spine_03', 0, k * 0.5 * c);
  s(E, 'neck_01', -eg * 0.55, -k * 0.6 * c);
  s(E, 'head', -eg * 0.35, -k * 0.4 * c);
  if (kolSal)
    for (const [y, q] of [
      ['l', c],
      ['r', -c]
    ])
      if (ko) kol(E, y, 0.12 + 0.68 * q, 0.1, -1.62 + 0.28 * q, 0, -0.22);
      else kol(E, y, 0.04 + 0.4 * g * kolSal * q, -0.02, -0.2 - 0.16 * Math.max(0, -q) * g);
}
// saniyedeki faz artışı: ayak yerde kaymasın diye adım boyuyla bağlı
export const adimGen = v => Math.min(1.22, Math.max(0.62, 0.45 + v * 0.38));
export const adimHiz = v => (v > 2.6 ? (DB * v) / (1.5 + v * 0.33) : (DB * v) / (1.32 * adimGen(v)));

export class Kisi {
  constructor(tip) {
    this.tip = tip;
    this.x = this.y = this.z = 0;
    this.yon = 0;
    this.poz = 'dur';
    this.faz = 0;
    this.f = Math.random() * 6.28;
    this.E = new Float32Array(66);
    this.P = [0, 0, 0];
    this.H = new Float32Array(66);
    this.r1 = [1, 1, 1, 0];
    this.r2 = [1, 1, 1];
    this.hiz = 0;
    this.gec = 12;
    this.ek = null;
    this.yer = true;
    this.gizli = false;
    this.olcek = 1;
    this.eg = 0;
    this.can = 100;
  }
}
export class Insanlar {
  constructor(sahne, ayar) {
    this.s = sahne;
    this.l = [];
    this.m = {};
    this.ayar = ayar;
    this.K = new Float32Array(MX * KM * 3 * 4);
    this.kt = new T.DataTexture(this.K, KM * 3, MX, T.RGBAFormat, T.FloatType);
    this.kt.needsUpdate = true;
    this.u = { uKem: { value: this.kt } };
    this.W = new Float32Array(KM * 12);
    this.ekler = {};
    this.t = 0;
  }
  async yukle(tipler = TIPLER, il) {
    let n = 0;
    await Promise.all(
      tipler.map(async t => {
        await this.tip(t);
        il?.(++n / tipler.length);
      })
    );
    this.ekKur();
  }
  async tip(t) {
    if (this.m[t]) return;
    const d = await ilb(`assets/insan/${t}.ilb`),
      m = d.m;
    if (!KEM) {
      KEM = m.kemik;
      KEM.forEach((k, i) => (B[k] = i));
    }
    let b = await createImageBitmap(await (await fetch(`assets/insan/${t}.webp`)).blob(), {
      imageOrientation: 'flipY',
      ...(this.ayar.doku < 1024 ? { resizeWidth: 512, resizeHeight: 512, resizeQuality: 'high' } : {})
    });
    const tx = new T.Texture(b);
    tx.flipY = false;
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 4;
    tx.needsUpdate = true;
    const mt = this.malz(tx),
      dm = this.golgeM(tx),
      o = (this.m[t] = { j: m.j, eb: m.ebeveyn, boy: 0, lod: [] });
    for (const l of [0, 1]) {
      const p = d['p' + l],
        n = p.length / 3,
        P = new Float32Array(p.length);
      for (let i = 0; i < p.length; i++) P[i] = p[i] * m.olcek;
      const g = new T.InstancedBufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(P, 3));
      g.setAttribute('normal', new T.BufferAttribute(d['n' + l], 3, true));
      g.setAttribute('uv', new T.BufferAttribute(d['u' + l], 2, true));
      g.setAttribute('kj', new T.BufferAttribute(new Uint8Array(d['j' + l]), 4));
      g.setAttribute('kw', new T.BufferAttribute(new Uint8Array(d['w' + l]), 4, true));
      g.setIndex(new T.BufferAttribute(d['i' + l], 1));
      const q = {
        s: new T.InstancedBufferAttribute(new Float32Array(MX), 1),
        a: new T.InstancedBufferAttribute(new Float32Array(MX * 4), 4),
        b: new T.InstancedBufferAttribute(new Float32Array(MX * 3), 3)
      };
      g.setAttribute('iS', q.s);
      g.setAttribute('iA', q.a);
      g.setAttribute('iB', q.b);
      g.instanceCount = 0;
      const h = new T.Mesh(g, mt);
      h.frustumCulled = false;
      h.castShadow = true;
      h.receiveShadow = true;
      h.customDepthMaterial = dm;
      h.visible = false;
      this.s.add(h);
      o.lod.push({ g, h, q, n: 0 });
    }
    for (let i = 0; i < o.lod[0].g.attributes.position.count; i++) o.boy = Math.max(o.boy, o.lod[0].g.attributes.position.getY(i));
  }
  tasi(sahne) {
    for (const t in this.m) for (const l of this.m[t].lod) sahne.add(l.h);
    for (const e in this.ekler) sahne.add(this.ekler[e]);
    this.s = sahne;
  }
  _v(s) {
    s.uniforms.uKem = this.u.uKem;
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute float iS; attribute vec4 iA; attribute vec3 iB; attribute vec4 kj,kw; uniform sampler2D uKem; varying vec4 vA1; varying vec3 vB1; mat4 kemik(float j){int x=int(j+.5)*3,y=int(iS+.5);vec4 a=texelFetch(uKem,ivec2(x,y),0),b=texelFetch(uKem,ivec2(x+1,y),0),c=texelFetch(uKem,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}'
      )
      .replace(
        '#include <beginnormal_vertex>',
        'mat4 km=kemik(kj.x)*kw.x+kemik(kj.y)*kw.y+kemik(kj.z)*kw.z+kemik(kj.w)*kw.w; vec3 objectNormal=mat3(km)*normal; vA1=iA; vB1=iB;'
      )
      .replace('#include <begin_vertex>', 'mat4 km2=kemik(kj.x)*kw.x+kemik(kj.y)*kw.y+kemik(kj.z)*kw.z+kemik(kj.w)*kw.w;\nvec3 transformed=(km2*vec4(position,1.)).xyz;');
  }
  malz(tx) {
    const m = new T.MeshStandardMaterial({ map: tx, roughness: 0.82, alphaTest: 0.45, side: T.DoubleSide });
    m.onBeforeCompile = s => {
      this._v(s);
      s.uniforms.uIslak = U.uIslak;
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec4 vA1; varying vec3 vB1; uniform float uIslak;')
        .replace(
          '#include <map_fragment>',
          '#include <map_fragment>\nif(vMapUv.x<.625){ if(vA1.w>.5){vec3 q=diffuseColor.rgb;float k=max(q.b,0.);diffuseColor.rgb=q.r*vA1.rgb*1.05+q.g*vB1*1.05+k*.4;} else diffuseColor.rgb*=mix(vec3(1.),vA1.rgb,1.); } else if(vMapUv.y<.49&&vMapUv.y>.205&&vA1.w<.5) diffuseColor.rgb*=vB1;'
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMapUv.x>.625&&vMapUv.y>.49?.56:.88;');
    };
    return m;
  }
  golgeM(tx) {
    const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tx, alphaTest: 0.45, side: T.DoubleSide });
    m.onBeforeCompile = s => this._v(s);
    return m;
  }
  ekKur() {
    // aksesuarlar
    const G = f => {
        const K = new Kurucu();
        f(K);
        return K.geo();
      },
      m = modelMalzeme({}, { gece: U.uGece }),
      E = {
        baret: [
          'head',
          G(K => {
            K.mal('#f2b705', 0.35).kure(0, 0.13, 0.015, 0.118, 0.105, 0.138, 14, 6, 0, PI / 2);
            K.torna(
              [
                [0.118, 0.125],
                [0.15, 0.118],
                [0.15, 0.126],
                [0.118, 0.135]
              ],
              16,
              0,
              0,
              0.015
            );
            K.kutu(0, 0.125, 0.15, 0.17, 0.012, 0.08, 0.005);
            K.kutu(0, 0.235, 0.01, 0.035, 0.02, 0.2, 0.01);
          })
        ],
        baretk: [
          'head',
          G(K => {
            K.mal('#e9ecee', 0.35).kure(0, 0.13, 0.015, 0.118, 0.105, 0.138, 14, 6, 0, PI / 2);
            K.torna(
              [
                [0.118, 0.125],
                [0.15, 0.118],
                [0.15, 0.126],
                [0.118, 0.135]
              ],
              16,
              0,
              0,
              0.015
            );
          })
        ],
        sapka: [
          'head',
          G(K => {
            K.mal('#141c30', 0.8).torna(
              [
                [0.108, 0.1],
                [0.112, 0.15],
                [0.132, 0.195],
                [0.02, 0.212]
              ],
              16,
              0,
              -0.025,
              0.012
            );
            K.kutu(0, 0.09, 0.125, 0.17, 0.014, 0.1, 0.006);
            K.mal('#c9b26a', 0.4, 0.7).kutu(0, 0.17, 0.128, 0.035, 0.035, 0.01);
          })
        ],
        bere: [
          'head',
          G(K => {
            K.mal('#1d3d7a', 0.9).kure(0.02, 0.15, 0, 0.135, 0.07, 0.135, 14, 7);
          })
        ],
        kask: [
          'head',
          G(K => {
            K.mal('#f0f2f4', 0.2, 0.1).kure(0, 0.1, 0.01, 0.145, 0.16, 0.165, 16, 10);
            K.mal('#0d1116', 0.08, 0.3).kutu(0, 0.085, 0.135, 0.2, 0.09, 0.08, 0.03);
            K.mal('#16409a', 0.3).kutu(0, 0.2, 0.02, 0.06, 0.1, 0.26, 0.02);
          })
        ],
        miğfer: [
          'head',
          G(K => {
            K.mal('#3d4630', 0.85).kure(0, 0.11, 0, 0.135, 0.13, 0.155, 14, 7, 0, PI * 0.6);
          })
        ],
        takke: [
          'head',
          G(K => {
            K.mal('#f3f1ea', 0.9).torna(
              [
                [0.106, 0.1],
                [0.1, 0.165],
                [0.0, 0.178]
              ],
              14,
              0,
              0,
              0.0
            );
          })
        ],
        yelek: [
          'spine_02',
          G(K => {
            const Y = r => [
              [r * 0.98, -0.2],
              [r, -0.05],
              [r * 1.02, 0.1],
              [r * 0.86, 0.2]
            ];
            K.yer(0, 0, 0, 0, 0, 0, [1.12, 1, 0.82]);
            K.mal('#f06a12', 0.8).torna(Y(0.172), 18);
            K.mal('#e9edc8', 0.25, 0.5, 0.25);
            for (const y of [-0.12, 0.02])
              K.torna(
                [
                  [0.176, y],
                  [0.177, y + 0.045]
                ],
                18
              );
            K.donusum();
            for (const x of [0.1, -0.1]) K.kutu(x, 0.06, 0.147, 0.04, 0.28, 0.008);
          })
        ],
        celik: [
          'spine_02',
          G(K => {
            K.yer(0, 0, 0, 0, 0, 0, [1.12, 1, 0.86]);
            K.mal('#12151b', 0.85).torna(
              [
                [0.17, -0.2],
                [0.18, -0.05],
                [0.182, 0.1],
                [0.16, 0.19]
              ],
              18
            );
            K.donusum();
            K.mal('#0c0e12', 0.8);
            for (const x of [-0.1, 0, 0.1]) K.kutu(x, -0.12, 0.165, 0.075, 0.11, 0.04, 0.01);
          })
        ],
        telefon: [
          'hand_r',
          G(K => {
            K.mal('#0b0c0e', 0.2, 0.4).kutu(-0.0, -0.09, 0.03, 0.012, 0.15, 0.075, 0.004);
            K.mal('#8fc7ff', 0.3, 0, 0.9).kutu(0.0065, -0.09, 0.03, 0.001, 0.13, 0.066);
          })
        ],
        // yakın koruma: şeffaf kablolu kulaklık, gözlük, el telsizi, yaka rozeti
        kulaklik: [
          'head',
          G(K => {
            K.mal('#e9dccb', 0.4).kure(-0.078, 0.062, 0.012, 0.011, 0.013, 0.011, 10, 8);
            K.mal('#14161a', 0.4).kutu(-0.083, 0.07, -0.008, 0.01, 0.03, 0.014, 0.004);
            K.mal('#d8dde0', 0.25, 0.1);
            let a = [-0.082, 0.056, -0.012];
            for (let i = 1; i <= 26; i++) {
              const t = i / 26,
                b = [-0.082 + 0.018 * t + Math.cos(i * 2.1) * 0.004, 0.056 - 0.135 * t, -0.012 - 0.052 * t + Math.sin(i * 2.1) * 0.004];
              K.boru(a, b, 0.0022, 0.0022, 5);
              a = b;
            }
          })
        ],
        gozluk: [
          'head',
          G(K => {
            K.mal('#07080a', 0.06, 0.5);
            for (const x of [-0.033, 0.033]) K.kutu(x, 0.052, 0.112, 0.056, 0.038, 0.01, 0.004);
            K.kutu(0, 0.062, 0.114, 0.03, 0.006, 0.006);
            for (const x of [-0.074, 0.074]) K.kutu(x, 0.062, 0.05, 0.004, 0.007, 0.125);
          })
        ],
        telsiz: [
          'hand_r',
          G(K => {
            K.mal('#15181b', 0.5, 0.1).kutu(0.03, -0.085, 0.03, 0.04, 0.14, 0.062, 0.008);
            K.mal('#0c0e10', 0.6).boru([0.034, -0.02, 0.05], [0.034, 0.12, 0.055], 0.007, 0.005, 8);
            K.mal('#2f3a3e', 0.3).kutu(0.051, -0.06, 0.03, 0.002, 0.03, 0.04);
            K.mal('#ff3a2a', 0.4, 0, 1.4).kutu(0.03, -0.012, 0.02, 0.008, 0.006, 0.008);
          })
        ],
        rozet: [
          'spine_03',
          G(K => {
            K.mal('#c9a227', 0.3, 0.9).kutu(0.085, 0.0, 0.135, 0.018, 0.018, 0.006, 0.003);
          })
        ],
        cekic: [
          'hand_r',
          G(K => {
            K.mal('#8a5a2c', 0.8).boru([0, -0.08, -0.05], [0, -0.08, 0.25], 0.014, 0.014, 6);
            K.mal('#55595e', 0.4, 0.8).kutu(0, -0.08, 0.25, 0.035, 0.11, 0.035, 0.006);
          })
        ],
        kurek: [
          'hand_r',
          G(K => {
            K.mal('#9a6a38', 0.8).boru([0, -0.1, -0.35], [0.12, -0.25, 0.75], 0.016, 0.016, 6);
            K.mal('#6a6f74', 0.4, 0.8).yer(0.15, -0.29, 0.92, 0.1, 0.1).kutu(0, 0, 0, 0.24, 0.02, 0.32, 0.01);
          })
        ],
        mala: [
          'hand_r',
          G(K => {
            K.mal('#8d9298', 0.3, 0.9).kutu(0, -0.12, 0.09, 0.1, 0.006, 0.2, 0.002);
            K.mal('#7a4a22', 0.8).boru([0, -0.09, -0.04], [0, -0.09, 0.06], 0.014);
          })
        ],
        tugla: [
          'spine_01',
          G(K => {
            K.mal('#b5613c', 0.9);
            for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) K.kutu(-0.1 + j * 0.2, 0.02 + i * 0.1, 0.32, 0.19, 0.095, 0.19, 0.006);
          })
        ],
        canta: [
          'hand_l',
          G(K => {
            K.mal('#f3f3f0', 0.6).kutu(0, -0.28, 0.02, 0.1, 0.28, 0.22, 0.02);
            K.mal('#c8102e', 0.6).kutu(0.052, -0.26, 0.02, 0.002, 0.1, 0.14);
          })
        ],
        cay: [
          'hand_r',
          G(K => {
            K.mal('#8c2a0c', 0.1, 0.1).torna(
              [
                [0.016, -0.1],
                [0.02, -0.06],
                [0.017, -0.045],
                [0.021, -0.02]
              ],
              10,
              0,
              0,
              0.05
            );
            K.mal('#e8ecef', 0.1, 0.2).torna(
              [
                [0.024, -0.1],
                [0.026, -0.02]
              ],
              10,
              0,
              0,
              0.05
            );
          })
        ]
      };
    for (const k in E) {
      const h = new T.InstancedMesh(E[k][1], m, 60);
      h.count = 0;
      h.frustumCulled = false;
      h.castShadow = true;
      h.kemik = B[E[k][0]];
      this.ekler[k] = h;
      this.s.add(h);
    }
  }
  ekle(tip, o = {}) {
    const k = Object.assign(new Kisi(tip), o);
    this.l.push(k);
    return k;
  }
  sil(k) {
    const i = this.l.indexOf(k);
    if (i >= 0) this.l.splice(i, 1);
  }
  guncelle(dt, kam, fr) {
    this.t += dt;
    const c = kam.position;
    for (const t in this.m) for (const l of this.m[t].lod) l.n = 0;
    for (const e in this.ekler) this.ekler[e].count = 0;
    let r = 0;
    const uz = this.ayar.insanUzak || 130;
    for (const k of this.l) {
      const M = this.m[k.tip];
      if (!M || k.gizli || k.alan !== this.alan) continue;
      const d = Math.hypot(k.x - c.x, k.z - c.z);
      k.d = d;
      const gor = d < uz && (d < 8 || !fr || fr(k.x, k.y + 1, k.z, 1.4));
      if (!gor || r >= MX) {
        continue;
      }
      const H = k.H;
      H.fill(0);
      const P = (this._P ||= [0, 0, 0]);
      P[0] = P[1] = P[2] = 0;
      (POZ[k.poz] || POZ.dur)(H, P, this.t, k.f, k.faz, k);
      const q = Math.min(1, dt * k.gec);
      for (let i = 0; i < 66; i++) k.E[i] += (H[i] - k.E[i]) * q;
      for (let i = 0; i < 3; i++) k.P[i] += (P[i] - k.P[i]) * q;
      k.sonrasi?.(k);
      this.iskelet(k, M, r);
      const l = M.lod[d < (this.ayar.insanYakin || 16) ? 0 : 1],
        n = l.n++;
      l.q.s.array[n] = r;
      l.q.a.array.set(k.r1, n * 4);
      l.q.b.array.set(k.r2, n * 3);
      if (k.ek && d < 90)
        for (const e of k.ek) {
          const h = this.ekler[e];
          if (h && h.count < 60) {
            const w = this.W,
              i = h.kemik * 12,
              a = h.instanceMatrix.array,
              o = h.count++ * 16;
            a[o] = w[i];
            a[o + 1] = w[i + 4];
            a[o + 2] = w[i + 8];
            a[o + 3] = 0;
            a[o + 4] = w[i + 1];
            a[o + 5] = w[i + 5];
            a[o + 6] = w[i + 9];
            a[o + 7] = 0;
            a[o + 8] = w[i + 2];
            a[o + 9] = w[i + 6];
            a[o + 10] = w[i + 10];
            a[o + 11] = 0;
            a[o + 12] = w[i + 3];
            a[o + 13] = w[i + 7];
            a[o + 14] = w[i + 11];
            a[o + 15] = 1;
          }
        }
      r++;
    }
    this.kt.needsUpdate = r > 0;
    for (const t in this.m)
      for (const l of this.m[t].lod) {
        l.g.instanceCount = l.n;
        l.h.visible = l.n > 0;
        if (l.n) {
          l.q.s.needsUpdate = l.q.a.needsUpdate = l.q.b.needsUpdate = true;
        }
      }
    for (const e in this.ekler) {
      const h = this.ekler[e];
      h.visible = h.count > 0;
      if (h.count) h.instanceMatrix.needsUpdate = true;
    }
  }
  // W: her kemiğin dünya matrisi (3x4 satır), K: deri matrisi
  iskelet(k, M, r) {
    const W = this.W,
      J = M.j,
      E = k.E,
      ol = k.olcek,
      eb = M.eb;
    let mn = 1e9;
    const cy = cos(k.yon) * ol,
      sy = sin(k.yon) * ol,
      ce = cos(k.eg),
      se = sin(k.eg); // kök: yalpa (eg: x ekseni) sonra yön
    const R0 = [cy, sy * se, sy * ce, 0, ol * ce, -ol * se, -sy, cy * se, cy * ce];
    for (let b = 0; b < KM; b++) {
      const p = eb[b],
        x = E[b * 3],
        y = E[b * 3 + 1],
        z = E[b * 3 + 2],
        cx = cos(x),
        sx = sin(x),
        c2 = cos(y),
        s2 = sin(y),
        cz = cos(z),
        sz = sin(z);
      // R = Ry*Rx*Rz
      const a = c2 * cz + s2 * sx * sz,
        d = -c2 * sz + s2 * sx * cz,
        g = s2 * cx,
        e = cx * sz,
        f = cx * cz,
        h = -sx,
        i = -s2 * cz + c2 * sx * sz,
        j = s2 * sz + c2 * sx * cz,
        l = c2 * cx,
        o = b * 12;
      let A, B2, C, D, F, G, H2, I2, L, tx, ty, tz, ox, oy, oz;
      if (p < 0) {
        A = R0[0];
        B2 = R0[1];
        C = R0[2];
        D = R0[3];
        F = R0[4];
        G = R0[5];
        H2 = R0[6];
        I2 = R0[7];
        L = R0[8];
        tx = k.x;
        ty = k.y;
        tz = k.z;
        ox = J[0] + k.P[0];
        oy = J[1] + k.P[1];
        oz = J[2] + k.P[2];
      } else {
        const q = p * 12;
        A = W[q];
        B2 = W[q + 1];
        C = W[q + 2];
        tx = W[q + 3];
        D = W[q + 4];
        F = W[q + 5];
        G = W[q + 6];
        ty = W[q + 7];
        H2 = W[q + 8];
        I2 = W[q + 9];
        L = W[q + 10];
        tz = W[q + 11];
        ox = J[b * 3] - J[p * 3];
        oy = J[b * 3 + 1] - J[p * 3 + 1];
        oz = J[b * 3 + 2] - J[p * 3 + 2];
      }
      W[o] = A * a + B2 * e + C * i;
      W[o + 1] = A * d + B2 * f + C * j;
      W[o + 2] = A * g + B2 * h + C * l;
      W[o + 3] = A * ox + B2 * oy + C * oz + tx;
      W[o + 4] = D * a + F * e + G * i;
      W[o + 5] = D * d + F * f + G * j;
      W[o + 6] = D * g + F * h + G * l;
      W[o + 7] = D * ox + F * oy + G * oz + ty;
      W[o + 8] = H2 * a + I2 * e + L * i;
      W[o + 9] = H2 * d + I2 * f + L * j;
      W[o + 10] = H2 * g + I2 * h + L * l;
      W[o + 11] = H2 * ox + I2 * oy + L * oz + tz;
    }
    let dy = 0;
    if (k.yer) {
      for (const n of ['foot_l', 'foot_r', 'ball_l', 'ball_r', 'calf_l', 'calf_r', 'pelvis', 'hand_l', 'hand_r', 'head']) {
        const b = B[n],
          alt = n[0] === 'f' ? J[b * 3 + 1] : n[0] === 'b' ? J[b * 3 + 1] : n === 'pelvis' ? 0.11 : n === 'head' ? 0.1 : n[0] === 'c' ? 0.055 : 0.05;
        mn = Math.min(mn, W[b * 12 + 7] - alt * ol);
      }
      dy = k.y - mn;
    }
    const K = this.K,
      o0 = r * KM * 12;
    for (let b = 0; b < KM; b++) {
      const o = b * 12,
        q = o0 + o;
      W[o + 7] += dy;
      const x = J[b * 3],
        y = J[b * 3 + 1],
        z = J[b * 3 + 2];
      for (let i = 0; i < 12; i += 4) {
        K[q + i] = W[o + i];
        K[q + i + 1] = W[o + i + 1];
        K[q + i + 2] = W[o + i + 2];
        K[q + i + 3] = W[o + i + 3] - W[o + i] * x - W[o + i + 1] * y - W[o + i + 2] * z;
      }
    }
    k.bas = [W[B.head * 12 + 3], W[B.head * 12 + 7] + 0.1, W[B.head * 12 + 11]];
  }
  eleman(k, ad) {
    return this.W ? B[ad] : 0;
  }
}
