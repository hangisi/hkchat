// Araç fiziği ölçümleri: hızlanma, fren, viraj, el freni, eğim, duvar
import './dosya.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const { AracFizik } = await import('../js/fizik.js');
const { tasitModel } = await import('../js/tasit_model.js');
const { U } = await import('../js/malzeme.js');
const duz = (f = () => 0, it) => ({
  zemin: f,
  it:
    it ||
    ((x, z, r, a, b, o) => {
      o.vur = 0;
      o.x = x;
      o.z = z;
      return o;
    }),
  esya: {},
  karoAl: () => null,
  B: { zemin: f }
});
const yap = (tip, d) => {
  const t = {
    tip,
    m: tasitModel(tip),
    x: 0,
    y: d.zemin(0, 0) + 0.05,
    z: 0,
    yon: 0,
    eg: 0,
    yat: 0,
    hiz: 0,
    durum: [0, 0, 0, 0],
    sus: [0, 0, 0, 0, 0, 0],
    hasar: 0,
    yakit: 40
  };
  const F = new AracFizik(t, d, { ezik() {} });
  return [t, F];
};
const git = (F, sn, g, dt = 1 / 60) => {
  for (let i = 0; i < sn / dt; i++) {
    F.adim(dt, typeof g === 'function' ? g(i * dt) : g);
    if (!Number.isFinite(F.t.x + F.t.y + F.t.z + F.t.hiz)) throw Error('NaN ' + i);
  }
};
const bos = { gaz: 0, fren: 0, dir: 0, el: false },
  gaz = { ...bos, gaz: 1 },
  fren = { ...bos, fren: 1 };
const S = {};
for (const tip of [
  'sedan',
  'hatchback',
  'suv',
  'spor',
  'luks',
  'klasik',
  'panelvan',
  'minibus',
  'otobus',
  'kamyonet',
  'kamyon',
  'motosiklet',
  'polis',
  'itfaiye',
  'yunus'
])
  test(tip, () => {
    const [t, F] = yap(tip, duz());
    git(F, 1.5, bos);
    const y0 = t.y;
    assert.ok(Math.abs(t.hiz) < 0.15 && Math.abs(t.y) < 0.15, `durağan y=${t.y} v=${t.hiz}`);
    let t100 = 0;
    for (let i = 0; i < 60 * 60 && t.hiz < 27.78; i++) {
      F.adim(1 / 60, gaz);
      t100 = i / 60;
    }
    const v = t.hiz;
    git(F, 25, gaz);
    const vm = t.hiz;
    const x0 = t.x;
    const z0 = t.z;
    let fs = 0;
    while (t.hiz > 0.3 && fs < 30) {
      F.adim(1 / 60, { ...fren });
      fs += 1 / 60;
    }
    const fm = t.z - z0;
    S[tip] = [(v * 3.6) | 0, +t100.toFixed(1), Math.round(vm * 3.6), Math.round(fm)];
    assert.ok(Math.abs(x0) < 3, 'düz gitmiyor ' + x0);
    assert.ok(fm / (vm * vm) < 0.12, 'fren zayıf ' + fm + ' ' + vm);
    const [a, A] = yap(tip, duz());
    git(A, 1, bos);
    git(A, 4, gaz);
    let my = 0;
    git(A, 4, s => {
      my = Math.max(my, Math.abs(a.yat));
      return { ...bos, gaz: 0.3, dir: 0.6 };
    });
    assert.ok(Math.abs(a.yat) < 1.1, 'devrildi ' + a.yat);
    assert.ok(a.x > 3, 'sola dönmedi ' + a.x);
    S[tip].push('yat ' + my.toFixed(2));
  });
test('eğimde durur ve tırmanır', () => {
  const f = (x, z) => z * 0.12;
  const [t, F] = yap('sedan', duz(f));
  git(F, 2, bos);
  const z = t.z;
  git(F, 3, { ...bos, el: true });
  assert.ok(Math.abs(t.z - z) < 0.6, 'kayıyor ' + (t.z - z));
  git(F, 5, gaz);
  assert.ok(t.hiz > 8, 'tırmanamıyor ' + t.hiz);
});
test('duvarda durur', () => {
  const it = (x, z, r, a, b, o) => {
    o.vur = 0;
    o.nx = 0;
    o.nz = 0;
    if (z + r > 60) {
      z = 60 - r;
      o.vur = 1;
      o.nz = -1;
    }
    o.x = x;
    o.z = z;
    return o;
  };
  const [t, F] = yap('sedan', duz(undefined, it));
  let mx = 0;
  git(F, 8, () => {
    mx = Math.max(mx, t.z + t.m.L / 2);
    return gaz;
  });
  assert.ok(mx < 60.5, 'duvardan geçti ' + mx);
  assert.ok(t.hasar > 5, 'hasar yok ' + t.hasar);
});
test('ıslak zeminde fren uzar', () => {
  const ol = w => {
    U.uIslak.value = w;
    const [t, F] = yap('sedan', duz());
    git(F, 1, bos);
    while (t.hiz < 25) F.adim(1 / 60, gaz);
    const z = t.z;
    while (t.hiz > 0.3) F.adim(1 / 60, fren);
    U.uIslak.value = 0;
    return t.z - z;
  };
  const k = ol(0),
    w = ol(1);
  console.log('fren kuru/ıslak', k.toFixed(1), w.toFixed(1));
  assert.ok(w > k * 1.15);
});
test('özet', () => console.table(S));
