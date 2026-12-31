// Ağaçlar: yakın mesh + uzak çapraz pano (aynı modelden dokuya çizilir). Rüzgârla sallanır.
import * as T from '../vendor/three/three.module.js';
import { U } from './malzeme.js';
import { rasgele } from './veri.js';
function yaprakDoku(tip) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d'),
    r = rasgele(0.3 + tip * 0.2);
  const yap = (a, b, s, h, l) => {
    x.save();
    x.translate(a, b);
    x.rotate(h);
    x.fillStyle = l;
    x.beginPath();
    if (tip === 0) {
      x.moveTo(0, -s);
      x.quadraticCurveTo(s * 0.75, -s * 0.2, 0, s);
      x.quadraticCurveTo(-s * 0.75, -s * 0.2, 0, -s);
    } else x.rect(-1.1, -s, 2.2, s * 2);
    x.fill();
    x.restore();
  };
  if (tip === 0)
    for (let i = 0; i < 520; i++) {
      const a = r() * 6.28,
        d = Math.sqrt(r()) * 112,
        k = r();
      yap(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 7 + r() * 7, r() * 6.28, `hsl(${78 + k * 26},${34 + r() * 18}%,${17 + r() * 20}%)`);
    }
  else
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.28 + r() * 0.2,
        L = 70 + r() * 50;
      for (let d = 6; d < L; d += 3.2)
        for (const s of [-1, 1])
          yap(
            128 + Math.cos(a) * d,
            128 + Math.sin(a) * d,
            9 + r() * 6,
            a + s * (1.0 + r() * 0.5),
            `hsl(${tip === 1 ? 88 + r() * 22 : 118 + r() * 24},${28 + r() * 16}%,${13 + r() * 15}%)`
          );
    }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function model(tip) {
  const P = [],
    N = [],
    V = [],
    C = [],
    I = [],
    r = rasgele(0.11 + tip * 0.37),
    H = [7.2, 9.5, 8.5][tip];
  const ek = (x, y, z, nx, ny, nz, u, v, c) => {
    P.push(x, y, z);
    N.push(nx, ny, nz);
    V.push(u, v);
    C.push(...c);
    return P.length / 3 - 1;
  };
  const gov = (a, b, r1, r2) => {
    const n = 6,
      d = new T.Vector3().subVectors(b, a).normalize(),
      s = new T.Vector3(1, 0, 0.3).cross(d).normalize(),
      t = d.clone().cross(s),
      k = P.length / 3,
      c = tip === 1 ? [0.3, 0.19, 0.13, 0] : [0.24, 0.2, 0.16, 0];
    for (let i = 0; i <= n; i++) {
      const q = (i / n) * 6.2832,
        m = s.clone().multiplyScalar(Math.cos(q)).addScaledVector(t, Math.sin(q));
      ek(a.x + m.x * r1, a.y + m.y * r1, a.z + m.z * r1, m.x, m.y, m.z, 0.5, 0.5, c);
      ek(b.x + m.x * r2, b.y + m.y * r2, b.z + m.z * r2, m.x, m.y, m.z, 0.5, 0.5, c);
    }
    for (let i = 0; i < n; i++) {
      const q = k + i * 2;
      I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
    }
  };
  const W = (a, b, c) => new T.Vector3(a, b, c),
    mer = tip === 0 ? W(0, H * 0.66, 0) : W(0, H * 0.5, 0),
    A = new T.Euler(),
    v = W(0, 0, 0);
  const kume = (x, y, z, s, yat) => {
    A.set(yat ? -1.35 + r() * 0.7 : r() * 6, r() * 6.28, yat ? 0 : r() * 6);
    const k = P.length / 3,
      n = W(x, (y - mer.y) * (tip ? 0.35 : 1) + 0.5, z).normalize(),
      g = 0.72 + r() * 0.5;
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ]) {
      v.set(a * s, b * s, 0).applyEuler(A);
      ek(x + v.x, y + v.y, z + v.z, n.x, n.y, n.z, a * 0.5 + 0.5, b * 0.5 + 0.5, [g, g, g, 1]);
    }
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  if (tip === 0) {
    gov(W(0, -0.4, 0), W(0.1, H * 0.4, 0), 0.19, 0.13);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.28 + r(),
        q = W(Math.cos(a) * 1.7, H * (0.58 + r() * 0.2), Math.sin(a) * 1.7);
      gov(W(0.08, H * (0.3 + r() * 0.1), 0), q, 0.09, 0.03);
    }
    for (let i = 0; i < 74; i++) {
      const u = r() * 2 - 1,
        a = r() * 6.28,
        d = 0.55 + 0.5 * Math.cbrt(r()),
        s = Math.sqrt(1 - u * u);
      kume(Math.cos(a) * s * d * 2.25, mer.y + u * d * 2.0, Math.sin(a) * s * d * 2.25, 0.72 + r() * 0.45);
    }
  } else if (tip === 1) {
    gov(W(0, -0.4, 0), W(0.15, H * 0.95, 0.1), 0.2, 0.04);
    for (let k = 0; k < 9; k++) {
      const y = H * (0.3 + k * 0.078),
        R = 2.5 * (1 - k / 10.5) + 0.25,
        n = 9 - (k >> 1);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.28 + k;
        kume(Math.cos(a) * R * (0.5 + 0.4 * r()), y + r() * 0.4, Math.sin(a) * R * (0.5 + 0.4 * r()), R * 0.5 + 0.3, true);
      }
    }
    for (let i = 0; i < 5; i++) kume(0, H * (0.93 + i * 0.015), 0, 0.5);
  } else {
    gov(W(0, -0.4, 0), W(0, H * 0.5, 0), 0.15, 0.06);
    for (let i = 0; i < 80; i++) {
      const y = 0.05 + (i / 80) * 0.95,
        R = Math.sin(Math.min(1, y * 1.25 + 0.12) * Math.PI) * 0.72 + 0.1,
        a = r() * 6.28;
      kume(Math.cos(a) * R * 0.6, H * y, Math.sin(a) * R * 0.6, 0.5 + 0.1 * r());
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(V, 2));
  g.setAttribute('renk', new T.Float32BufferAttribute(C, 4));
  g.setIndex(I);
  return g;
}
export class Bitki {
  constructor(r, sahne, mesafe = 70) {
    this.s = sahne;
    this.R = { value: mesafe };
    this.mx = 380;
    this.tip = [0, 1, 2].map(t => {
      const g = model(t),
        d = yaprakDoku(t);
      return { g, d };
    });
    this.pano = this.panoCiz(r);
    this.kam = { value: new T.Vector3() };
    this.mesh = this.tip.map(({ g, d }) => {
      const m = this.malz(d),
        k = new T.InstancedMesh(g, m, this.mx);
      k.count = 0;
      k.castShadow = true;
      k.receiveShadow = true;
      k.frustumCulled = false;
      k.customDepthMaterial = this.golge(d);
      sahne.add(k);
      return k;
    });
    const p = (this.pg = new T.BufferGeometry());
    p.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0, 0, 0, -1, 0, 0, 1, 0, 1, 1, 0, 1, -1], 3));
    p.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1], 2));
    p.setAttribute('normal', new T.Float32BufferAttribute(Array(8).fill([0, 1, 0]).flat(), 3));
    p.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
    const m = (this.pm = new T.MeshStandardMaterial({ map: this.pano, alphaTest: 0.42, side: T.DoubleSide, roughness: 0.95 }));
    m.onBeforeCompile = s => {
      s.uniforms.uR = this.R;
      s.uniforms.uKr = this.kam;
      s.uniforms.uKar = U.uKar;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 iY; attribute vec2 iT; uniform float uR; uniform vec3 uKr; varying float vSon;')
        .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv=vec2((iT.x+uv.x)/3.,uv.y);')
        .replace(
          '#include <begin_vertex>',
          'float bh=(iT.x<.5?9.2:iT.x<1.5?11.:10.)*iY.w; float bw=(iT.x<.5?3.3:iT.x<1.5?3.2:1.4)*iY.w; float ca=cos(iT.y),sa=sin(iT.y); vec3 transformed=vec3((position.x*ca-position.z*sa)*bw,position.y*bh-.4,(position.x*sa+position.z*ca)*bw)+iY.xyz; vSon=distance(iY.xyz+vec3(modelMatrix[3]),uKr); if(vSon<uR) transformed=vec3(0.,-9999.,0.);'
        );
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uKar;')
        .replace('#include <color_fragment>', 'diffuseColor.rgb*=1.12; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.84,.9),uKar*.55*smoothstep(.3,.8,vMapUv.y));');
    };
  }
  yama(m) {
    m.onBeforeCompile = s => {
      s.uniforms.uT = U.uT;
      s.uniforms.uRuz = U.uRuz;
      s.uniforms.uKar = U.uKar;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 renk; varying vec4 vRk; uniform float uT,uRuz;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvRk=renk; {float f=instanceMatrix[3].x*.13+instanceMatrix[3].z*.17; float k=uRuz*position.y*.012; transformed.x+=k*(sin(uT*1.3+f)+.5*sin(uT*2.9+f*2.)); transformed.z+=k*cos(uT*1.1+f); transformed+=renk.a*uRuz*.05*sin(uT*4.+position.yzx*3.+f);}'
        );
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec4 vRk; uniform float uKar;')
        .replace(
          '#include <map_fragment>',
          'if(vRk.a>.5){vec4 q=texture2D(map,vMapUv); if(q.a<.42) discard; diffuseColor.rgb=q.rgb*vRk.rgb*1.2; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.86,.92),uKar*.6*step(.5,vRk.r));} else diffuseColor.rgb=vRk.rgb;'
        );
    };
    return m;
  }
  malz(d) {
    return this.yama(new T.MeshStandardMaterial({ map: d, side: T.DoubleSide, roughness: 0.85 }));
  }
  golge(d) {
    const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: d, side: T.DoubleSide });
    m.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 renk; varying vec4 vRk;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRk=renk;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec4 vRk;')
        .replace('#include <map_fragment>', 'if(vRk.a>.5&&texture2D(map,vMapUv).a<.42) discard;');
    };
    return m;
  }
  panoCiz(r) {
    // 3 ağacı yan yana dokuya çiz
    const rt = new T.WebGLRenderTarget(768, 512, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, colorSpace: T.NoColorSpace }),
      s = new T.Scene();
    s.add(new T.AmbientLight(0xffffff, 3.0));
    const e = r.getRenderTarget(),
      ec = r.getClearColor(new T.Color()),
      ea = r.getClearAlpha(),
      tm = r.toneMapping;
    r.toneMapping = T.NoToneMapping;
    r.setRenderTarget(rt);
    r.setClearColor(0x1c2a12, 0);
    r.clear();
    r.autoClear = false;
    this.tip.forEach(({ g, d }, i) => {
      const m = new T.InstancedMesh(g, this.malz(d), 1);
      m.setMatrixAt(0, new T.Matrix4());
      m.frustumCulled = false;
      s.add(m);
      const w = [3.3, 3.2, 1.4][i],
        h = [9.2, 11, 10][i],
        k = new T.OrthographicCamera(-w, w, h - 0.4, -0.4, 0.1, 40);
      k.position.z = 20;
      rt.viewport.set(i * 256, 0, 256, 512);
      r.setRenderTarget(rt);
      r.render(s, k);
      s.remove(m);
    });
    rt.viewport.set(0, 0, 768, 512);
    r.setRenderTarget(e);
    r.setClearColor(ec, ea);
    r.autoClear = true;
    r.toneMapping = tm;
    return rt.texture;
  }
  karo(a, ox, oz) {
    // uzak panolar (karo başına tek çizim)
    const n = a.length / 6;
    if (!n) return null;
    const g = new T.InstancedBufferGeometry();
    g.index = this.pg.index;
    for (const k of ['position', 'uv', 'normal']) g.setAttribute(k, this.pg.attributes[k]);
    const y = new Float32Array(n * 4),
      t = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      y.set([a[i * 6] - ox, a[i * 6 + 1], a[i * 6 + 2] - oz, a[i * 6 + 3]], i * 4);
      t[i * 2] = a[i * 6 + 4];
      t[i * 2 + 1] = a[i * 6 + 5];
    }
    g.setAttribute('iY', new T.InstancedBufferAttribute(y, 4));
    g.setAttribute('iT', new T.InstancedBufferAttribute(t, 2));
    g.instanceCount = n;
    const m = new T.Mesh(g, this.pm);
    m.position.set(ox, 0, oz);
    return m;
  }
  guncelle(x, z, y, karolar) {
    this.kam.value.set(x, y, z);
    if (this._x !== undefined && Math.hypot(x - this._x, z - this._z) < 5 && this._n === karolar.surum) return;
    this._x = x;
    this._z = z;
    this._n = karolar.surum;
    const R = this.R.value + 1,
      c = [0, 0, 0],
      M = (this._M ||= new T.Matrix4()),
      q = new T.Quaternion(),
      p = new T.Vector3(),
      s = new T.Vector3(),
      e = new T.Euler();
    for (const k of karolar.values()) {
      const a = k.agac;
      if (!a || x < k.ox - R || z < k.oz - R || x > k.ox + 512 + R || z > k.oz + 512 + R) continue;
      for (let i = 0; i < a.length; i += 6) {
        const dx = a[i] - x,
          dz = a[i + 2] - z;
        if (dx * dx + dz * dz > R * R) continue;
        const t = a[i + 4];
        if (c[t] >= this.mx) continue;
        const b = a[i + 3];
        M.compose(p.set(a[i], a[i + 1], a[i + 2]), q.setFromEuler(e.set(0, a[i + 5], 0)), s.set(b, b * (0.9 + (a[i + 5] % 1) * 0.25), b));
        this.mesh[t].setMatrixAt(c[t]++, M);
      }
    }
    this.mesh.forEach((m, i) => {
      m.count = c[i];
      m.instanceMatrix.needsUpdate = true;
    });
  }
}
