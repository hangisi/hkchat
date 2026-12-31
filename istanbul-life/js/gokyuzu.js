// Gökyüzü, güneş/ay, gece-gündüz döngüsü, hava durumu (açık, bulutlu, yağmur, sis, kar)
import * as T from '../vendor/three/three.module.js';
import { U } from './malzeme.js';
const LAT = (41 * Math.PI) / 180,
  DEK = (16 * Math.PI) / 180;
const K = [
  // güneş yüksekliği(derece): tepe, ufuk, güneş yanı, güneş ışığı rengi, güç, ortam gücü
  [-18, '#02040a', '#070a14', '#090c16', '#8fa6d8', 0.16, 0.3],
  [-8, '#0a1330', '#2a2b45', '#5a3a40', '#8fa6d8', 0.14, 0.34],
  [-2, '#1c2f5c', '#a4705c', '#ff8a4a', '#ff8a50', 0.1, 0.55],
  [3, '#345a92', '#dba77c', '#ffb066', '#ff9a55', 1.5, 0.72],
  [12, '#3f74b8', '#c9cfd2', '#ffe0b0', '#ffc78c', 2.9, 0.9],
  [30, '#2f6cbb', '#b4cbdf', '#fff0d6', '#ffe6c4', 3.7, 1.0],
  [75, '#2560b0', '#a9c4de', '#ffffff', '#fff1dc', 4.0, 1.05]
].map(k => [k[0], ...k.slice(1, 5).map(c => new T.Color(c)), k[5], k[6]]);
export const HAVA = {
  acik: { ad: 'Açık', bulut: 0.28, yag: 0, kar: 0, sis: 0.00011, ruz: 0.25 },
  parcali: { ad: 'Parçalı Bulutlu', bulut: 0.55, yag: 0, kar: 0, sis: 0.00016, ruz: 0.4 },
  kapali: { ad: 'Kapalı', bulut: 0.95, yag: 0, kar: 0, sis: 0.0003, ruz: 0.5 },
  yagmur: { ad: 'Yağmurlu', bulut: 1, yag: 0.75, kar: 0, sis: 0.0008, ruz: 0.7 },
  saganak: { ad: 'Sağanak', bulut: 1, yag: 1, kar: 0, sis: 0.0016, ruz: 1 },
  sis: { ad: 'Sisli', bulut: 0.7, yag: 0, kar: 0, sis: 0.016, ruz: 0.1 },
  kar: { ad: 'Karlı', bulut: 1, yag: 0, kar: 1, sis: 0.0022, ruz: 0.45 }
};
export class Gokyuzu {
  constructor(r, sahne, golge = 2048) {
    this.r = r;
    this.s = sahne;
    this.saat = 16.5;
    this.akis = 1;
    this.hiz = 60;
    this.hava = 'acik';
    this.d = { ...HAVA.acik };
    this.islak = 0;
    this.kar = 0;
    this.gun = 1;
    this.gunes = new T.Vector3();
    this.u = {
      uTepe: { value: new T.Color() },
      uUfuk: { value: new T.Color() },
      uYan: { value: new T.Color() },
      uGun: U.uGun,
      uAy: { value: new T.Vector3() },
      uBulut: { value: 0.3 },
      uT: U.uT,
      uYildiz: { value: 0 },
      uSis: { value: 0 },
      uIsik: { value: 1 }
    };
    const m = new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      depthTest: true,
      uniforms: this.u,
      fog: false,
      vertexShader:
        'varying vec3 p;void main(){p=(modelMatrix*vec4(position,0.)).xyz;vec4 q=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=q.xyww;gl_Position.z*=.999999;}',
      fragmentShader: `varying vec3 p;uniform vec3 uTepe,uUfuk,uYan,uGun,uAy;uniform float uBulut,uT,uYildiz,uSis,uIsik;
float h2(vec2 q){vec3 a=fract(vec3(q.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 q){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n2(q);q=mat2(1.6,1.2,-1.2,1.6)*q+3.1;a*=.5;}return s;}
void main(){vec3 d=normalize(p);float y=max(d.y,0.),g=max(dot(d,uGun),0.);vec3 c=mix(uUfuk,uTepe,pow(y,.42));float yk=pow(1.-y,4.);c=mix(c,uYan,yk*pow(g*.5+.5,3.)*.85*step(-.3,uGun.y));c+=uYan*pow(g,24.)*.22*uIsik;
 float gz=smoothstep(.99985,.99993,g)*step(-.03,uGun.y);
 if(uYildiz>.01){vec3 a=abs(d);vec2 q=a.y>a.x&&a.y>a.z?d.xz/d.y:a.x>a.z?d.yz/d.x+9.:d.xy/d.z+21.;vec2 i=floor(q*130.);float s=h2(i);vec2 f=fract(q*130.)-.5;c+=uYildiz*smoothstep(.9965,1.,s)*smoothstep(.22,.0,length(f))*(.6+.4*sin(uT*3.+s*900.))*vec3(.9,.95,1.)*smoothstep(0.,.25,d.y);
  float ay=dot(d,uAy);c+=uYildiz*(smoothstep(.99990,.99994,ay)*vec3(.95,.93,.85)*(1.1-.35*n2(d.xy*90.))+pow(max(ay,0.),900.)*.12);}
 float ka=0.;if(d.y>.005){vec2 q=d.xz/(d.y+.09)*1.05+uT*.0022;float f=fb(q*1.15),f2=fb(q*1.15+uGun.xz*.13);float e=mix(.72,.18,uBulut);ka=smoothstep(e,e+.32,f)*smoothstep(.0,.16,d.y);float go=clamp(.62+(f-f2)*2.6,.15,1.25);vec3 bc=mix(uUfuk*.55+uTepe*.25,mix(uYan,vec3(1.),.35)*(.35+uIsik*.62),go*(1.-.55*smoothstep(.75,1.,uBulut)));bc=mix(bc,mix(uUfuk,uTepe,.3)*.72,smoothstep(.75,1.,uBulut)*.75);c=mix(c,bc,ka*.93);}
 c+=gz*(1.-ka)*vec3(1.,.93,.8)*26.*uIsik; c=mix(c,uUfuk,max(smoothstep(.10,-.02,d.y)*.6,uSis)); gl_FragColor=vec4(c,1.);}`
    });
    this.kubbe = new T.Mesh(new T.SphereGeometry(900, 40, 24), m);
    this.kubbe.frustumCulled = false;
    this.kubbe.renderOrder = 5;
    sahne.add(this.kubbe);
    const g = (this.isik = new T.DirectionalLight(0xffffff, 3));
    g.castShadow = golge > 0;
    g.shadow.mapSize.set(golge || 512, golge || 512);
    g.shadow.bias = -0.0004;
    g.shadow.normalBias = 0.045;
    const c = g.shadow.camera;
    c.near = 1;
    c.far = 700;
    this.golgeYari = 75;
    sahne.add(g, g.target);
    this.yari = new T.HemisphereLight(0xbfd4ff, 0x6b6257, 0.35);
    sahne.add(this.yari);
    sahne.fog = new T.FogExp2(0xffffff, 0.0002);
    this.pm = new T.PMREMGenerator(r);
    this.cs = new T.Scene();
    this.ck = new T.Mesh(new T.SphereGeometry(90, 32, 20), m.clone());
    this.cu = this.ck.material.uniforms = {
      ...this.u,
      uIsik: { value: 0.25 },
      uTepe: { value: new T.Color() },
      uUfuk: { value: new T.Color() },
      uYan: { value: new T.Color() }
    };
    this.ck.material.vertexShader = 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
    this.cs.add(this.ck);
    this.zm = new T.Mesh(new T.CircleGeometry(80, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x444444 }));
    this.zm.position.y = -6;
    this.cs.add(this.zm);
    this.sonOrt = -99;
    this.yagKur();
  }
  yagKur() {
    // yağmur ve kar parçacıkları: kamera çevresinde dönen kutu
    const N = 5200,
      a = new Float32Array(N * 2 * 4);
    for (let i = 0; i < N; i++) {
      const x = Math.random(),
        y = Math.random(),
        z = Math.random();
      for (const e of [0, 1]) a.set([x, y, z, e], (i * 2 + e) * 4);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3));
    g.setAttribute('a', new T.BufferAttribute(a, 4));
    this.yu = { uT: U.uT, uG: { value: 0 }, uK: { value: new T.Vector3() }, uR: { value: new T.Vector2() }, uC: { value: new T.Color(0.7, 0.75, 0.8) } };
    this.yagmur = new T.LineSegments(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: this.yu,
        vertexShader:
          'attribute vec4 a;uniform float uT;uniform vec3 uK;uniform vec2 uR;varying float k;void main(){vec3 B=vec3(34.,20.,34.);vec3 p=a.xyz*B;p.y-=uT*(17.+a.x*5.);p.xz+=uR*uT;p=mod(p-uK,B)-B*.5;p.y-=a.w*.55;p.xz+=uR*a.w*.03;k=(1.-a.w)*smoothstep(17.,4.,length(p.xz));gl_Position=projectionMatrix*viewMatrix*vec4(p+uK,1.);}',
        fragmentShader: 'varying float k;uniform float uG;uniform vec3 uC;void main(){gl_FragColor=vec4(uC,k*uG*.42);}'
      })
    );
    this.yagmur.frustumCulled = false;
    this.yagmur.visible = false;
    this.s.add(this.yagmur);
    const M = 3800,
      b = new Float32Array(M * 3);
    for (let i = 0; i < b.length; i++) b[i] = Math.random();
    const h = new T.BufferGeometry();
    h.setAttribute('position', new T.BufferAttribute(b, 3));
    this.karP = new T.Points(
      h,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: this.yu,
        vertexShader:
          'uniform float uT;uniform vec3 uK;uniform vec2 uR;varying float k;void main(){vec3 B=vec3(36.,20.,36.);vec3 p=position*B;p.y-=uT*(1.3+position.x);p.x+=sin(uT*.8+position.z*40.)*.7;p.xz+=uR*uT*.35;p=mod(p-uK,B)-B*.5;k=smoothstep(18.,6.,length(p));gl_Position=projectionMatrix*viewMatrix*vec4(p+uK,1.);gl_PointSize=clamp(58./gl_Position.w,1.5,9.);}',
        fragmentShader: 'varying float k;uniform float uG;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.93,.95,1.),smoothstep(.5,.1,d)*k*.85);}'
      })
    );
    this.karP.frustumCulled = false;
    this.karP.visible = false;
    this.s.add(this.karP);
  }
  havaSec(a, hemen) {
    this.hava = a;
    if (hemen) {
      this.d = { ...HAVA[a] };
      this.islak = HAVA[a].yag > 0 ? 1 : 0;
      this.kar = HAVA[a].kar;
    }
    this.sonOrt = -99;
  }
  guncelle(dt, kam, odak) {
    if (this.akis) this.saat = (this.saat + (dt * this.hiz) / 3600) % 24;
    const h = HAVA[this.hava],
      d = this.d,
      q = Math.min(1, dt * 0.12);
    for (const k of ['bulut', 'yag', 'kar', 'sis', 'ruz']) d[k] += (h[k] - d[k]) * q;
    this.islak += ((d.yag > 0.15 ? 1 : 0) - this.islak) * Math.min(1, dt * (d.yag > 0.15 ? 0.09 : 0.025));
    this.kar += ((d.kar > 0.3 ? 1 : 0) - this.kar) * Math.min(1, dt * (d.kar > 0.3 ? 0.035 : 0.02));
    const a = ((this.saat - 13.1) / 24) * Math.PI * 2,
      sy = Math.sin(LAT) * Math.sin(DEK) + Math.cos(LAT) * Math.cos(DEK) * Math.cos(a),
      yk = Math.asin(sy),
      az = Math.atan2(-Math.cos(DEK) * Math.sin(a), Math.cos(LAT) * Math.sin(DEK) - Math.sin(LAT) * Math.cos(DEK) * Math.cos(a));
    this.yuk = yk * 57.2958;
    const g = this.gunes.set(Math.sin(az) * Math.cos(yk), sy, -Math.cos(az) * Math.cos(yk));
    U.uGun.value.copy(g);
    const ay = this.u.uAy.value.set(-g.x, Math.max(0.25, -g.y), -g.z).normalize();
    let i = 0;
    const D = this.yuk;
    while (i < K.length - 2 && D > K[i + 1][0]) i++;
    const p = K[i],
      r = K[i + 1],
      t = Math.min(1, Math.max(0, (D - p[0]) / (r[0] - p[0]))),
      kap = Math.max(0, (d.bulut - 0.5) * 2);
    const kr = (h2, k) => h2.copy(p[k]).lerp(r[k], t);
    kr(this.u.uTepe.value, 1);
    kr(this.u.uUfuk.value, 2);
    kr(this.u.uYan.value, 3);
    const gr = (this._g ||= new T.Color()),
      lum = c => c.r * 0.3 + c.g * 0.55 + c.b * 0.15;
    for (const k of ['uTepe', 'uUfuk', 'uYan']) {
      const c = this.u[k].value,
        l = lum(c) * (k === 'uTepe' ? 1.5 : 0.82);
      c.lerp(gr.setRGB(l * 0.95, l, l * 1.06), kap * 0.85);
    }
    const gece = (this.gece = 1 - Math.min(1, Math.max(0, (D + 5) / 8)));
    U.uGece.value = Math.max(gece, kap * d.yag * 0.25);
    U.uT.value += dt;
    U.uIslak.value = this.islak;
    U.uYagmur.value = d.yag;
    U.uKar.value = this.kar;
    U.uSaat.value = this.saat;
    U.uRuz.value = d.ruz;
    U.uDukkan.value = Math.min(1, Math.max(0, Math.min((this.saat - 7) / 2.5, (23.6 - this.saat) / 3)));
    this.u.uYildiz.value = Math.max(0, gece - 0.3) * 1.4 * (1 - kap);
    this.u.uBulut.value = d.bulut;
    this.u.uSis.value = Math.min(1, d.sis * 110);
    this.u.uIsik.value = Math.min(1, Math.max(0.03, (D + 4) / 14)) * (1 - kap * 0.8);
    const L = this.isik,
      guc = p[5] + (r[5] - p[5]) * t;
    kr(L.color, 4);
    L.intensity = guc * (1 - kap * 0.86);
    const yon = D > -3 ? g : ay;
    this.yon = yon;
    this.ortGuc = (p[6] + (r[6] - p[6]) * t) * (1 - kap * 0.12);
    // gölge kamerası odağı izler, doku birimine oturtulur
    const R = this.golgeYari,
      c = L.shadow.camera;
    if (c.right !== R) {
      c.left = c.bottom = -R;
      c.right = c.top = R;
      c.updateProjectionMatrix();
    }
    const b = (this._b ||= new T.Matrix4()),
      v = (this._v ||= new T.Vector3()),
      o = (this._o ||= new T.Vector3(0, 0, 0));
    b.lookAt(yon, o, T.Object3D.DEFAULT_UP);
    const ad = (2 * R) / L.shadow.mapSize.x;
    v.copy(odak).applyMatrix4((this._bi ||= new T.Matrix4().copy(b)));
    this._bi.copy(b).invert();
    v.copy(odak).applyMatrix4(this._bi);
    v.x = Math.round(v.x / ad) * ad;
    v.y = Math.round(v.y / ad) * ad;
    v.applyMatrix4(b);
    L.target.position.copy(v);
    L.position.copy(v).addScaledVector(yon, 330);
    const f = this.s.fog;
    f.color.copy(this.u.uUfuk.value).lerp(this.u.uYan.value, 0.12 * this.u.uIsik.value);
    f.density = d.sis;
    const gz = 1 - gece;
    this.yari.intensity = (0.95 * gz + 1.05 * gece) * this.ortGuc;
    this.yari.color
      .copy(this.u.uUfuk.value)
      .lerp(gr.setRGB(0.95, 0.93, 0.9), 0.45 * gz)
      .lerp(gr.setRGB(0.66, 0.64, 0.68), gece * 0.8);
    this.yari.groundColor
      .copy(L.color)
      .multiplyScalar(0.42 * gz + 0.22 * gece)
      .multiply(gr.setRGB(0.95, 0.85, 0.74));
    this.kubbe.position.copy(kam.position);
    this.yagmur.visible = d.yag > 0.03;
    this.karP.visible = d.kar > 0.03;
    this.yu.uK.value.copy(kam.position);
    this.yu.uG.value = d.yag;
    this.yu.uR.value.set(d.ruz * 3, d.ruz * 1.4);
    this.yu.uC.value.setScalar(0.35 + 0.4 * (1 - gece));
    this.s.environmentIntensity = this.ortGuc * 0.8;
    if (Math.abs(this.saat - this.sonOrt) > 0.12 || Math.abs(d.bulut - this.sonBul) > 0.06) {
      this.sonOrt = this.saat;
      this.sonBul = d.bulut;
      this.ortam();
    }
  }
  ortam() {
    for (const k of ['uTepe', 'uUfuk', 'uYan']) {
      const c = this.cu[k].value.copy(this.u[k].value),
        l = c.r * 0.3 + c.g * 0.55 + c.b * 0.15;
      c.lerp(new T.Color(l * 1.08, l * 1.02, l * 0.97), k === 'uTepe' ? 0.5 : 0.38).multiplyScalar(1.12);
    }
    this.zm.material.color.copy(this.u.uUfuk.value).multiply(new T.Color(0.42, 0.37, 0.31));
    const y = this.pm.fromScene(this.cs, 0, 0.1, 200);
    this.s.environment = y.texture;
    this.eski?.dispose();
    this.eski = y;
  }
}
