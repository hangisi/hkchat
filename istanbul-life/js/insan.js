// İnsanlar: gerçekçi modeller, kemik dokusuyla toplu çizim, prosedürel canlandırma (yürüme, koşma, oturma, kavga, namaz, usta işleri, futbol...)
import * as T from '../vendor/three/three.module.js';
import { ilb } from './ilb.js';
import { Kurucu, modelMalzeme } from './geo.js';
import { U } from './malzeme.js';
export const TIPLER = ['oyuncu', 'erkek1', 'erkek2', 'erkek3', 'dede', 'usta1', 'usta2', 'kadin1', 'kadin2', 'kadin3', 'teyze', 'polis', 'jandarma', 'asker', 'ozelharekat', 'futbolcu'];
export const KADIN = new Set(['kadin1', 'kadin2', 'kadin3', 'teyze']);
const MX = 160, KM = 22;
let KEM, B = {}; const sin = Math.sin, cos = Math.cos, PI = Math.PI;
// ---- pozlar: E = [x,y,z]*22 açı, P = kalça ötelemesi ----
const s = (E, k, x, y = 0, z = 0) => { const i = B[k] * 3; E[i] = x; E[i + 1] = y; E[i + 2] = z; };
const kol = (E, y, ux, uz, dx, dz = 0, uy = 0) => { const i = y === 'l' ? 1 : -1; s(E, 'upperarm_' + y, ux, uy * i, uz * i); s(E, 'lowerarm_' + y, dx, 0, dz * i); };
const bac = (E, y, ux, uz, dx, ax = 0) => { const i = y === 'l' ? 1 : -1; s(E, 'thigh_' + y, ux, 0, uz * i); s(E, 'calf_' + y, dx); s(E, 'foot_' + y, ax); };
export const POZ = {
  dur(E, P, t, f) { const n = sin(t * 1.6 + f) * .012; s(E, 'spine_02', n * 1.5 + .02); s(E, 'spine_03', n); s(E, 'neck_01', -.02, sin(t * .37 + f) * .22); s(E, 'head', .02, sin(t * .37 + f) * .16); kol(E, 'l', .03, .09, -.16); kol(E, 'r', .02, .09, -.2); bac(E, 'l', -.01, .05, .03); bac(E, 'r', .03, .05, .02); s(E, 'pelvis', 0, sin(t * .23 + f) * .06); },
  yuru(E, P, t, f, a) { yuruy(E, a, .46, .62, .42, .05); P[1] = -.012 + abs2(a) * .02; },
  kos(E, P, t, f, a) { yuruy(E, a, .85, 1.45, .8, .16); kol(E, 'l', .75 * cos(a) + .1, .14, -1.35); kol(E, 'r', -.75 * cos(a) + .1, .14, -1.35); P[1] = -.03 + abs2(a) * .07; },
  sessiz(E, P, t, f, a) { yuruy(E, a, .5, .9, .2, .3); bac(E, 'l', -.75 - .45 * sin(a), .06, 1.15, -.3); bac(E, 'r', -.75 + .45 * sin(a), .06, 1.15, -.3); s(E, 'spine_01', .35); s(E, 'neck_01', -.3); },
  zipla(E, P, t, f) { bac(E, 'l', -.7, .06, 1.0, .4); bac(E, 'r', .1, .06, .55, .5); kol(E, 'l', -.6, .5, -.7); kol(E, 'r', .5, .5, -.6); s(E, 'spine_01', .12); },
  otur(E, P, t, f) { bac(E, 'l', -1.5, .1, 1.5, .02); bac(E, 'r', -1.48, .1, 1.48, .02); s(E, 'spine_01', -.06); s(E, 'spine_02', .06 + sin(t * 1.4 + f) * .01); kol(E, 'l', -.32, .06, -.75); kol(E, 'r', -.34, .06, -.72); s(E, 'head', .05, sin(t * .5 + f) * .25); },
  cay(E, P, t, f) { POZ.otur(E, P, t, f); const u = Math.max(0, sin(t * .7 + f)) ** 3; kol(E, 'r', -.55 - .5 * u, .15, -.95 - 1.05 * u, 0, -.35); s(E, 'head', -.05 * u, .1); },
  sur(E, P, t, f, a) { bac(E, 'l', -1.32, .1, 1.0, .1); bac(E, 'r', -1.36, .08, .95, .15); s(E, 'spine_01', -.14); s(E, 'spine_02', .08); const d = a || 0; kol(E, 'l', -1.02 + d * .25, .02, -.62, 0, -.1); kol(E, 'r', -1.02 - d * .25, .02, -.62, 0, -.1); s(E, 'head', .02, d * .3); },
  moto(E, P, t, f, a) { bac(E, 'l', -1.15, .28, 1.55, .1); bac(E, 'r', -1.15, .28, 1.55, .1); s(E, 'spine_01', .28); s(E, 'spine_02', .12); s(E, 'neck_01', -.3); kol(E, 'l', -1.0, .22, -.4, 0, -.1); kol(E, 'r', -1.0, .22, -.4, 0, -.1); },
  konus(E, P, t, f) { POZ.dur(E, P, t, f); const a = sin(t * 2.1 + f), b = sin(t * 3.3 + f * 2); kol(E, 'r', -.5 - .25 * a, .15, -1.15 - .3 * b, .2 * a); kol(E, 'l', -.25 + .2 * b, .12, -.8 + .25 * a); s(E, 'head', .04 * b, .12 * a, .03 * b); s(E, 'spine_03', 0, .08 * a); },
  telefon(E, P, t, f) { POZ.dur(E, P, t, f); kol(E, 'r', -.62, .32, -2.25, .25); s(E, 'head', .04, -.1, -.1); },
  mesaj(E, P, t, f) { POZ.dur(E, P, t, f); kol(E, 'r', -.55, .02, -1.35, 0, -.3); kol(E, 'l', -.5, .02, -1.35, 0, -.35); s(E, 'neck_01', .3); s(E, 'head', .28); },
  yumrukR(E, P, t, f, a) { gard(E); const u = sin(Math.min(1, a) * PI); kol(E, 'r', -.7 - .85 * u, .1 + .1 * u, -1.9 + 1.75 * u); s(E, 'spine_02', .08, .45 * u); s(E, 'spine_03', 0, .35 * u); },
  yumrukL(E, P, t, f, a) { gard(E); const u = sin(Math.min(1, a) * PI); kol(E, 'l', -.7 - .85 * u, .1 + .1 * u, -1.9 + 1.75 * u); s(E, 'spine_02', .08, -.35 * u); s(E, 'spine_03', 0, -.3 * u); },
  tekme(E, P, t, f, a) { gard(E); const u = sin(Math.min(1, a) * PI); bac(E, 'r', -1.55 * u, .1, .9 * (1 - u) * u * 3, -.2); s(E, 'spine_01', -.22 * u); },
  gard(E) { gard(E); },
  sersem(E, P, t, f, a) { POZ.dur(E, P, t, f); s(E, 'spine_01', -.35 * sin(Math.min(1, a) * PI)); s(E, 'head', -.4 * sin(Math.min(1, a) * PI), .3); kol(E, 'l', -.5, .6, -.8); kol(E, 'r', -.4, .6, -.8); },
  yat(E, P, t, f) { s(E, 'pelvis', -PI / 2); P[1] = -.80; kol(E, 'l', -.1, .75, -.3); kol(E, 'r', .1, .9, -.6); bac(E, 'l', -.12, .16, .25); bac(E, 'r', -.4, .1, .75); s(E, 'head', 0, .4); },
  eller(E, P, t, f) { POZ.dur(E, P, t, f); kol(E, 'l', -.3, 2.3, -.4); kol(E, 'r', -.3, 2.3, -.4); },
  dizcok(E, P, t, f) { bac(E, 'l', -.05, .1, 1.85, .9); bac(E, 'r', -.05, .1, 1.85, .9); s(E, 'spine_01', .1); kol(E, 'l', .55, .1, -.5); kol(E, 'r', .55, .1, -.5); s(E, 'head', .3); },
  // Türk ustalar
  cekic(E, P, t, f) { const a = (t * 1.5 + f) % 1, u = a < .6 ? a / .6 : 1 - (a - .6) / .4; bac(E, 'l', -.35, .12, .45, -.1); bac(E, 'r', .2, .12, .3, -.1); s(E, 'spine_01', .38 + .12 * (1 - u)); s(E, 'spine_02', .12); kol(E, 'r', -.55 - 1.25 * u, .2, -.75 - .8 * u); kol(E, 'l', -.75, .15, -.75); s(E, 'neck_01', .1); s(E, 'head', .1); },
  kurek(E, P, t, f) { const a = (t * .55 + f) % 1 * 2 * PI, u = .5 + .5 * sin(a), y = .5 * cos(a); bac(E, 'l', -.5, .16, .75, -.2); bac(E, 'r', .1, .16, .55, -.2); s(E, 'pelvis', 0, y * .5); s(E, 'spine_01', .75 - .55 * u, y * .4); s(E, 'spine_02', .15, y * .3); kol(E, 'r', -.55 - .25 * u, .12, -.75); kol(E, 'l', -.95 - .2 * u, .1, -.35); s(E, 'head', -.15); },
  mala(E, P, t, f) { const a = sin(t * 2.2 + f), b = cos(t * 1.1 + f); bac(E, 'l', -.12, .1, .2); bac(E, 'r', .05, .1, .15); kol(E, 'r', -1.35 + .3 * b, .25 + .3 * a, -.65 - .2 * b); kol(E, 'l', -.6, .1, -1.25); s(E, 'spine_02', .06, .12 * a); s(E, 'head', -.1 + .1 * b); },
  tasi(E, P, t, f, a) { yuruy(E, a, .4, .55, 0, .04); kol(E, 'l', -.62, .06, -1.0, 0, -.1); kol(E, 'r', -.62, .06, -1.0, 0, -.1); s(E, 'spine_01', -.1); },
  elarabasi(E, P, t, f, a) { yuruy(E, a, .42, .6, 0, .22); kol(E, 'l', .12, .12, -.28); kol(E, 'r', .12, .12, -.28); },
  kaynak(E, P, t, f) { bac(E, 'l', -1.9, .22, 2.1, -.35); bac(E, 'r', -1.0, .2, 1.95, .5); s(E, 'spine_01', .4); s(E, 'head', .3); kol(E, 'r', -.95, .02, -.75, 0, -.25); kol(E, 'l', -.8, .02, -.95, 0, -.25); P[1] = -.02; },
  // cami
  kiyam(E, P, t, f) { POZ.dur(E, P, 0, 0); kol(E, 'l', -.38, -.02, -1.45, -.65, 0); kol(E, 'r', -.36, -.02, -1.45, -.7, 0); s(E, 'neck_01', .22); s(E, 'head', .22); },
  ruku(E) { s(E, 'pelvis', 1.3); bac(E, 'l', -1.3, .03, .02); bac(E, 'r', -1.3, .03, .02); s(E, 'spine_02', .15); kol(E, 'l', -1.1, .08, -.12); kol(E, 'r', -1.1, .08, -.12); s(E, 'neck_01', -.1); },
  secde(E, P) { s(E, 'pelvis', 1.75); bac(E, 'l', -2.05, .06, 2.1, .7); bac(E, 'r', -2.05, .06, 2.1, .7); s(E, 'spine_01', .22); s(E, 'spine_02', .25); kol(E, 'l', -2.25, .35, -1.7); kol(E, 'r', -2.25, .35, -1.7); s(E, 'neck_01', -.25); s(E, 'head', -.2); P[1] = -.0; },
  tahiyyat(E, P, t, f) { bac(E, 'l', -1.62, .1, 2.55, .8); bac(E, 'r', -1.62, .1, 2.55, .8); s(E, 'spine_01', .05); kol(E, 'l', -.42, .06, -.5); kol(E, 'r', -.42, .06, -.5); s(E, 'neck_01', .18); s(E, 'head', .15); },
  kuran(E, P, t, f) { POZ.tahiyyat(E, P, t, f); const u = sin(t * 1.7 + f) * .09; s(E, 'spine_01', .15 + u); kol(E, 'l', -.7, .02, -.85, 0, -.2); kol(E, 'r', -.7, .02, -.85, 0, -.2); s(E, 'head', .3); },
  // futbol
  sut(E, P, t, f, a) { const u = Math.min(1, a), g = u < .45 ? u / .45 : 1, v = u < .45 ? 0 : (u - .45) / .55; bac(E, 'r', .75 * g - 1.95 * sin(Math.min(1, v * 1.4) * PI / 2), .1, 1.25 * g * (1 - v), .5); bac(E, 'l', -.2, .06, .35, -.1); kol(E, 'l', -.8 * g, .7, -.4); kol(E, 'r', .7 * g, .4, -.4); s(E, 'spine_01', .12 - .2 * g + .4 * v, .3 * g - .5 * v); },
  esne(E, P, t, f) { const a = sin(t * 1.2 + f); bac(E, 'l', -.05, .42, .02); bac(E, 'r', -.05, .42, .02); s(E, 'spine_01', .3 + .3 * Math.abs(a), 0, a * .45); kol(E, 'l', -.3, 1.0, -.3); kol(E, 'r', -.3, 1.0, -.3); },
  selam(E, P, t, f) { POZ.dur(E, P, t, f); kol(E, 'r', -.4, 2.4, -.5 + sin(t * 7) * .35, .3); },
  nobet(E, P, t, f) { POZ.dur(E, P, t * .3, f); kol(E, 'l', .25, .12, -.9, -.5); kol(E, 'r', .25, .12, -.9, -.5); bac(E, 'l', 0, .13, 0); bac(E, 'r', 0, .13, 0); },
  makas(E, P, t, f) { const a = sin(t * 5 + f); POZ.dur(E, P, t, f); kol(E, 'r', -1.15, .25, -.95 + .12 * a, 0, -.2); kol(E, 'l', -1.05, .2, -.95 - .08 * a, 0, -.2); s(E, 'head', .22); },
  kasa(E, P, t, f) { POZ.dur(E, P, t, f); const a = sin(t * 1.7 + f); kol(E, 'r', -.65 - .2 * a, .1, -.95 + .3 * a); kol(E, 'l', -.55 + .15 * a, .1, -1.0); s(E, 'head', .15, a * .15); },
};
const abs2 = a => { const q = cos(a); return q * q; };
function gard(E) { bac(E, 'l', -.32, .08, .35, -.05); bac(E, 'r', .22, .12, .35, -.05); s(E, 'spine_01', .1); kol(E, 'l', -.85, .12, -1.75); kol(E, 'r', -.7, .1, -1.9); s(E, 'head', .08); }
function yuruy(E, a, adim, diz, sal, ig) {
  for (const [y, f] of [['l', a], ['r', a + PI]]) { const u = sin(f), g = cos(f); bac(E, y, -adim * u - .04, .03, Math.max(.06, diz * Math.max(0, g) ** 1.3 + .08 + (u < 0 ? -.1 * u : 0)), .12 * u - .1 * Math.max(0, g)); }
  s(E, 'spine_01', ig * .6, -.07 * sin(a)); s(E, 'spine_02', ig * .4, .06 * sin(a)); s(E, 'spine_03', 0, .08 * sin(a)); s(E, 'pelvis', 0, .08 * sin(a), .03 * cos(a)); s(E, 'neck_01', -ig * .5); if (sal) { kol(E, 'l', sal * sin(a) + .02, .09, -.22 - .15 * Math.max(0, -sin(a))); kol(E, 'r', -sal * sin(a) + .02, .09, -.22 - .15 * Math.max(0, sin(a))); }
}

export class Kisi {
  constructor(tip) { this.tip = tip; this.x = this.y = this.z = 0; this.yon = 0; this.poz = 'dur'; this.faz = 0; this.f = Math.random() * 6.28; this.E = new Float32Array(66); this.P = [0, 0, 0]; this.H = new Float32Array(66); this.r1 = [1, 1, 1, 0]; this.r2 = [1, 1, 1]; this.hiz = 0; this.gec = 12; this.ek = null; this.yer = true; this.gizli = false; this.olcek = 1; this.eg = 0; this.can = 100; }
}
export class Insanlar {
  constructor(sahne, ayar) { this.s = sahne; this.l = []; this.m = {}; this.ayar = ayar; this.K = new Float32Array(MX * KM * 3 * 4); this.kt = new T.DataTexture(this.K, KM * 3, MX, T.RGBAFormat, T.FloatType); this.kt.needsUpdate = true; this.u = { uKem: { value: this.kt } }; this.W = new Float32Array(KM * 12); this.ekler = {}; this.t = 0; }
  async yukle(tipler = TIPLER, il) { let n = 0; await Promise.all(tipler.map(async t => { await this.tip(t); il?.(++n / tipler.length); })); this.ekKur(); }
  async tip(t) {
    if (this.m[t]) return; const d = await ilb(`assets/insan/${t}.ilb`), m = d.m; if (!KEM) { KEM = m.kemik; KEM.forEach((k, i) => B[k] = i); }
    let b = await createImageBitmap(await (await fetch(`assets/insan/${t}.webp`)).blob(), { imageOrientation: 'flipY', ...(this.ayar.doku < 1024 ? { resizeWidth: 512, resizeHeight: 512, resizeQuality: 'high' } : {}) }); const tx = new T.Texture(b); tx.flipY = false; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; tx.needsUpdate = true;
    const mt = this.malz(tx), dm = this.golgeM(tx), o = this.m[t] = { j: m.j, eb: m.ebeveyn, boy: 0, lod: [] };
    for (const l of [0, 1]) { const p = d['p' + l], n = p.length / 3, P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = p[i] * m.olcek; const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(d['n' + l], 3, true)); g.setAttribute('uv', new T.BufferAttribute(d['u' + l], 2, true)); g.setAttribute('kj', new T.BufferAttribute(new Uint8Array(d['j' + l]), 4)); g.setAttribute('kw', new T.BufferAttribute(new Uint8Array(d['w' + l]), 4, true)); g.setIndex(new T.BufferAttribute(d['i' + l], 1)); const q = { s: new T.InstancedBufferAttribute(new Float32Array(MX), 1), a: new T.InstancedBufferAttribute(new Float32Array(MX * 4), 4), b: new T.InstancedBufferAttribute(new Float32Array(MX * 3), 3) }; g.setAttribute('iS', q.s); g.setAttribute('iA', q.a); g.setAttribute('iB', q.b); g.instanceCount = 0; const h = new T.Mesh(g, mt); h.frustumCulled = false; h.castShadow = true; h.receiveShadow = true; h.customDepthMaterial = dm; h.visible = false; this.s.add(h); o.lod.push({ g, h, q, n: 0 }); }
    for (let i = 0; i < o.lod[0].g.attributes.position.count; i++) o.boy = Math.max(o.boy, o.lod[0].g.attributes.position.getY(i));
  }
  tasi(sahne) { for (const t in this.m) for (const l of this.m[t].lod) sahne.add(l.h); for (const e in this.ekler) sahne.add(this.ekler[e]); this.s = sahne; }
  _v(s) { s.uniforms.uKem = this.u.uKem; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float iS; attribute vec4 iA; attribute vec3 iB; attribute vec4 kj,kw; uniform sampler2D uKem; varying vec4 vA1; varying vec3 vB1; mat4 kemik(float j){int x=int(j+.5)*3,y=int(iS+.5);vec4 a=texelFetch(uKem,ivec2(x,y),0),b=texelFetch(uKem,ivec2(x+1,y),0),c=texelFetch(uKem,ivec2(x+2,y),0);return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}').replace('#include <beginnormal_vertex>', 'mat4 km=kemik(kj.x)*kw.x+kemik(kj.y)*kw.y+kemik(kj.z)*kw.z+kemik(kj.w)*kw.w; vec3 objectNormal=mat3(km)*normal; vA1=iA; vB1=iB;').replace('#include <begin_vertex>', 'mat4 km2=kemik(kj.x)*kw.x+kemik(kj.y)*kw.y+kemik(kj.z)*kw.z+kemik(kj.w)*kw.w;\nvec3 transformed=(km2*vec4(position,1.)).xyz;'); }
  malz(tx) { const m = new T.MeshStandardMaterial({ map: tx, roughness: .82, alphaTest: .45, side: T.DoubleSide }); m.onBeforeCompile = s => { this._v(s); s.uniforms.uIslak = U.uIslak; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vA1; varying vec3 vB1; uniform float uIslak;').replace('#include <map_fragment>', '#include <map_fragment>\nif(vMapUv.x<.625){ if(vA1.w>.5){vec3 q=diffuseColor.rgb;float k=max(q.b,0.);diffuseColor.rgb=q.r*vA1.rgb*1.05+q.g*vB1*1.05+k*.4;} else diffuseColor.rgb*=mix(vec3(1.),vA1.rgb,1.); } else if(vMapUv.y<.49&&vMapUv.y>.205&&vA1.w<.5) diffuseColor.rgb*=vB1;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMapUv.x>.625&&vMapUv.y>.49?.56:.88;'); }; return m; }
  golgeM(tx) { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: tx, alphaTest: .45, side: T.DoubleSide }); m.onBeforeCompile = s => this._v(s); return m; }
  ekKur() { // aksesuarlar
    const G = f => { const K = new Kurucu(); f(K); return K.geo(); }, m = modelMalzeme({}, { gece: U.uGece }), E = { baret: ['head', G(K => { K.mal('#f2b705', .35).kure(0, .13, .015, .118, .105, .138, 14, 6, 0, PI / 2); K.torna([[.118, .125], [.15, .118], [.15, .126], [.118, .135]], 16, 0, 0, .015); K.kutu(0, .125, .15, .17, .012, .08, .005); K.kutu(0, .235, .01, .035, .02, .2, .01); })], baretk: ['head', G(K => { K.mal('#e9ecee', .35).kure(0, .13, .015, .118, .105, .138, 14, 6, 0, PI / 2); K.torna([[.118, .125], [.15, .118], [.15, .126], [.118, .135]], 16, 0, 0, .015); })], sapka: ['head', G(K => { K.mal('#141c30', .8).torna([[.108, .1], [.112, .15], [.132, .195], [.02, .212]], 16, 0, -.025, .012); K.kutu(0, .09, .125, .17, .014, .1, .006); K.mal('#c9b26a', .4, .7).kutu(0, .17, .128, .035, .035, .01); })], bere: ['head', G(K => { K.mal('#1d3d7a', .9).kure(.02, .15, 0, .135, .07, .135, 14, 7); })], kask: ['head', G(K => { K.mal('#f0f2f4', .2, .1).kure(0, .1, .01, .145, .16, .165, 16, 10); K.mal('#0d1116', .08, .3).kutu(0, .085, .135, .2, .09, .08, .03); K.mal('#16409a', .3).kutu(0, .2, .02, .06, .1, .26, .02); })], miğfer: ['head', G(K => { K.mal('#3d4630', .85).kure(0, .11, 0, .135, .13, .155, 14, 7, 0, PI * .6); })], takke: ['head', G(K => { K.mal('#f3f1ea', .9).torna([[.106, .1], [.1, .165], [.0, .178]], 14, 0, 0, .0); })], yelek: ['spine_02', G(K => { const Y = r => [[r * .98, -.2], [r, -.05], [r * 1.02, .1], [r * .86, .2]]; K.yer(0, 0, 0, 0, 0, 0, [1.12, 1, .82]); K.mal('#f06a12', .8).torna(Y(.172), 18); K.mal('#e9edc8', .25, .5, .25); for (const y of [-.12, .02]) K.torna([[.176, y], [.177, y + .045]], 18); K.donusum(); for (const x of [.1, -.1]) K.kutu(x, .06, .147, .04, .28, .008); })], celik: ['spine_02', G(K => { K.yer(0, 0, 0, 0, 0, 0, [1.12, 1, .86]); K.mal('#12151b', .85).torna([[.17, -.2], [.18, -.05], [.182, .1], [.16, .19]], 18); K.donusum(); K.mal('#0c0e12', .8); for (const x of [-.1, 0, .1]) K.kutu(x, -.12, .165, .075, .11, .04, .01); })], telefon: ['hand_r', G(K => { K.mal('#0b0c0e', .2, .4).kutu(-.0, -.09, .03, .012, .15, .075, .004); K.mal('#8fc7ff', .3, 0, .9).kutu(.0065, -.09, .03, .001, .13, .066); })], cekic: ['hand_r', G(K => { K.mal('#8a5a2c', .8).boru([0, -.08, -.05], [0, -.08, .25], .014, .014, 6); K.mal('#55595e', .4, .8).kutu(0, -.08, .25, .035, .11, .035, .006); })], kurek: ['hand_r', G(K => { K.mal('#9a6a38', .8).boru([0, -.1, -.35], [.12, -.25, .75], .016, .016, 6); K.mal('#6a6f74', .4, .8).yer(.15, -.29, .92, .1, .1).kutu(0, 0, 0, .24, .02, .32, .01); })], mala: ['hand_r', G(K => { K.mal('#8d9298', .3, .9).kutu(0, -.12, .09, .1, .006, .2, .002); K.mal('#7a4a22', .8).boru([0, -.09, -.04], [0, -.09, .06], .014); })], tugla: ['spine_01', G(K => { K.mal('#b5613c', .9); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) K.kutu(-.1 + j * .2, .02 + i * .1, .32, .19, .095, .19, .006); })], canta: ['hand_l', G(K => { K.mal('#f3f3f0', .6).kutu(0, -.28, .02, .1, .28, .22, .02); K.mal('#c8102e', .6).kutu(.052, -.26, .02, .002, .1, .14); })], cay: ['hand_r', G(K => { K.mal('#8c2a0c', .1, .1).torna([[.016, -.1], [.02, -.06], [.017, -.045], [.021, -.02]], 10, 0, 0, .05); K.mal('#e8ecef', .1, .2).torna([[.024, -.1], [.026, -.02]], 10, 0, 0, .05); })] };
    for (const k in E) { const h = new T.InstancedMesh(E[k][1], m, 60); h.count = 0; h.frustumCulled = false; h.castShadow = true; h.kemik = B[E[k][0]]; this.ekler[k] = h; this.s.add(h); }
  }
  ekle(tip, o = {}) { const k = Object.assign(new Kisi(tip), o); this.l.push(k); return k; }
  sil(k) { const i = this.l.indexOf(k); if (i >= 0) this.l.splice(i, 1); }
  guncelle(dt, kam, fr) {
    this.t += dt; const c = kam.position; for (const t in this.m) for (const l of this.m[t].lod) l.n = 0; for (const e in this.ekler) this.ekler[e].count = 0; let r = 0; const uz = this.ayar.insanUzak || 130;
    for (const k of this.l) {
      const M = this.m[k.tip]; if (!M || k.gizli || k.alan !== this.alan) continue; const d = Math.hypot(k.x - c.x, k.z - c.z); k.d = d; const gor = d < uz && (d < 8 || !fr || fr(k.x, k.y + 1, k.z, 1.4)); if (!gor || r >= MX) { k.faz += k.hiz * dt * 2; continue; }
      const H = k.H; H.fill(0); const P = this._P ||= [0, 0, 0]; P[0] = P[1] = P[2] = 0; (POZ[k.poz] || POZ.dur)(H, P, this.t, k.f, k.faz, k); const q = Math.min(1, dt * k.gec); for (let i = 0; i < 66; i++) k.E[i] += (H[i] - k.E[i]) * q; for (let i = 0; i < 3; i++) k.P[i] += (P[i] - k.P[i]) * q; k.sonrasi?.(k);
      this.iskelet(k, M, r); const l = M.lod[d < (this.ayar.insanYakin || 16) ? 0 : 1], n = l.n++; l.q.s.array[n] = r; l.q.a.array.set(k.r1, n * 4); l.q.b.array.set(k.r2, n * 3);
      if (k.ek && d < 90) for (const e of k.ek) { const h = this.ekler[e]; if (h && h.count < 60) { const w = this.W, i = h.kemik * 12, a = h.instanceMatrix.array, o = h.count++ * 16; a[o] = w[i]; a[o + 1] = w[i + 4]; a[o + 2] = w[i + 8]; a[o + 3] = 0; a[o + 4] = w[i + 1]; a[o + 5] = w[i + 5]; a[o + 6] = w[i + 9]; a[o + 7] = 0; a[o + 8] = w[i + 2]; a[o + 9] = w[i + 6]; a[o + 10] = w[i + 10]; a[o + 11] = 0; a[o + 12] = w[i + 3]; a[o + 13] = w[i + 7]; a[o + 14] = w[i + 11]; a[o + 15] = 1; } }
      r++;
    }
    this.kt.needsUpdate = r > 0; for (const t in this.m) for (const l of this.m[t].lod) { l.g.instanceCount = l.n; l.h.visible = l.n > 0; if (l.n) { l.q.s.needsUpdate = l.q.a.needsUpdate = l.q.b.needsUpdate = true; } } for (const e in this.ekler) { const h = this.ekler[e]; h.visible = h.count > 0; if (h.count) h.instanceMatrix.needsUpdate = true; }
  }
  // W: her kemiğin dünya matrisi (3x4 satır), K: deri matrisi
  iskelet(k, M, r) {
    const W = this.W, J = M.j, E = k.E, ol = k.olcek, eb = M.eb; let mn = 1e9;
    const cy = cos(k.yon) * ol, sy = sin(k.yon) * ol, ce = cos(k.eg), se = sin(k.eg); // kök: yalpa (eg: x ekseni) sonra yön
    const R0 = [cy, sy * se, sy * ce, 0, ol * ce, -ol * se, -sy, cy * se, cy * ce];
    for (let b = 0; b < KM; b++) {
      const p = eb[b], x = E[b * 3], y = E[b * 3 + 1], z = E[b * 3 + 2], cx = cos(x), sx = sin(x), c2 = cos(y), s2 = sin(y), cz = cos(z), sz = sin(z);
      // R = Ry*Rx*Rz
      const a = c2 * cz + s2 * sx * sz, d = -c2 * sz + s2 * sx * cz, g = s2 * cx, e = cx * sz, f = cx * cz, h = -sx, i = -s2 * cz + c2 * sx * sz, j = s2 * sz + c2 * sx * cz, l = c2 * cx, o = b * 12;
      let A, B2, C, D, F, G, H2, I2, L, tx, ty, tz, ox, oy, oz;
      if (p < 0) { A = R0[0]; B2 = R0[1]; C = R0[2]; D = R0[3]; F = R0[4]; G = R0[5]; H2 = R0[6]; I2 = R0[7]; L = R0[8]; tx = k.x; ty = k.y; tz = k.z; ox = J[0] + k.P[0]; oy = J[1] + k.P[1]; oz = J[2] + k.P[2]; }
      else { const q = p * 12; A = W[q]; B2 = W[q + 1]; C = W[q + 2]; tx = W[q + 3]; D = W[q + 4]; F = W[q + 5]; G = W[q + 6]; ty = W[q + 7]; H2 = W[q + 8]; I2 = W[q + 9]; L = W[q + 10]; tz = W[q + 11]; ox = J[b * 3] - J[p * 3]; oy = J[b * 3 + 1] - J[p * 3 + 1]; oz = J[b * 3 + 2] - J[p * 3 + 2]; }
      W[o] = A * a + B2 * e + C * i; W[o + 1] = A * d + B2 * f + C * j; W[o + 2] = A * g + B2 * h + C * l; W[o + 3] = A * ox + B2 * oy + C * oz + tx;
      W[o + 4] = D * a + F * e + G * i; W[o + 5] = D * d + F * f + G * j; W[o + 6] = D * g + F * h + G * l; W[o + 7] = D * ox + F * oy + G * oz + ty;
      W[o + 8] = H2 * a + I2 * e + L * i; W[o + 9] = H2 * d + I2 * f + L * j; W[o + 10] = H2 * g + I2 * h + L * l; W[o + 11] = H2 * ox + I2 * oy + L * oz + tz;
    }
    let dy = 0; if (k.yer) { for (const n of ['foot_l', 'foot_r', 'ball_l', 'ball_r', 'calf_l', 'calf_r', 'pelvis', 'hand_l', 'hand_r', 'head']) { const b = B[n], alt = n[0] === 'f' ? J[b * 3 + 1] : n[0] === 'b' ? J[b * 3 + 1] : n === 'pelvis' ? .11 : n === 'head' ? .1 : n[0] === 'c' ? .055 : .05; mn = Math.min(mn, W[b * 12 + 7] - alt * ol); } dy = k.y - mn; }
    const K = this.K, o0 = r * KM * 12; for (let b = 0; b < KM; b++) { const o = b * 12, q = o0 + o; W[o + 7] += dy; const x = J[b * 3], y = J[b * 3 + 1], z = J[b * 3 + 2]; for (let i = 0; i < 12; i += 4) { K[q + i] = W[o + i]; K[q + i + 1] = W[o + i + 1]; K[q + i + 2] = W[o + i + 2]; K[q + i + 3] = W[o + i + 3] - W[o + i] * x - W[o + i + 1] * y - W[o + i + 2] * z; } }
    k.bas = [W[B.head * 12 + 3], W[B.head * 12 + 7] + .1, W[B.head * 12 + 11]];
  }
  eleman(k, ad) { return this.W ? B[ad] : 0; }
}
