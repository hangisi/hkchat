// Atlaspark yerel ekseni: u meydan cephesi boyunca doğuya, v meydana doğru (metre)
export const OX = -900.1,
  OZ = -188.1,
  C = 0.9476,
  S = 0.3194;
export const yerel = (x, z) => [(x - OX) * C - (z - OZ) * S, (x - OX) * S + (z - OZ) * C],
  dunya = (u, v) => [OX + u * C + v * S, OZ - u * S + v * C];
export const icinde = (P, x, z) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++)
    if (P[i][1] > z !== P[j][1] > z && x < ((P[j][0] - P[i][0]) * (z - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
  return c;
};
// ağaç ve sokak eşyası konmayacak alan (bina, meydan, otopark)
const SAHA = [
  [-46, -112],
  [152, -112],
  [168, -16],
  [124, 14],
  [98, 26],
  [-18, 27],
  [-60, -28]
].map(p => dunya(...p));
// Plato AVM ve belediye: haritadaki izlerin ortak ekseni (u güney cephesi boyunca doğuya, v güneye)
const eksen = (X, Z, c, s) => ({
  yerel: (x, z) => [(x - X) * c - (z - Z) * s, (x - X) * s + (z - Z) * c],
  dunya: (u, v) => [X + u * c + v * s, Z - u * s + v * c],
  X,
  Z,
  yon: Math.atan2(s, c)
});
export const PLATO = eksen(-426.6, -168.2, 0.9874, -0.1587),
  BELEDIYE = eksen(-561.6, -401.9, 0.9874, -0.1587);
const ALAN = [
  SAHA,
  [
    [-12, -34],
    [0, -96],
    [51, -96],
    [63, -44],
    [62, 16],
    [2, 17],
    [-5, 4]
  ].map(p => PLATO.dunya(...p)),
  [
    [-68, -16],
    [60, -16],
    [60, 37],
    [-20, 37],
    [-68, 31]
  ].map(p => BELEDIYE.dunya(...p))
];
export const atlasSaha = (x, z) => x > -1000 && x < -340 && z > -450 && z < -130 && ALAN.some(a => icinde(a, x, z));
// ayrıntılı örgüyle ayrıca kurulan binalar: harita adı ya da merkez noktası
const AD = new Set(['Atlaspark', 'Plato Avm', 'Sultanbeyli Belediyesi', 'Prof.Dr.Necmettin Erbakan Kültür Merkezi']);
export const ozelBina = (ad, x, z) => AD.has(ad) || Math.hypot(x + 519.4, z + 377.2) < 4 || Math.hypot(x + 535.3, z + 380.1) < 4;
