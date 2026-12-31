// Görüntü sonrası: SSAO, gece ışık havuzları, bloom, güneş hüzmesi, 85mm alan derinliği, sinematik renk
import * as T from '../vendor/three/three.module.js';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DER = 'uniform sampler2D tD;uniform vec2 uNF;float lin(float d){float z=d*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}';
export class Post {
  constructor(r) {
    this.r = r;
    this.k = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.q = new T.Mesh(new T.PlaneGeometry(2, 2));
    this.s = new T.Scene();
    this.s.add(this.q);
    this.a = { ao: true, bloom: true, dof: false, isik: true, huzme: true, ornek: 4 };
    this.nf = { value: new T.Vector2(0.1, 9000) };
    this.et = { value: new T.Vector2() };
    const M = (u, f) =>
        new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 v;' + f }),
      t = () => ({ value: null });
    this.mAO = M(
      { tD: t(), uNF: this.nf, uP: { value: new T.Vector2() }, uC: { value: new T.Vector2() } },
      DER +
        `uniform vec2 uP,uC;float hs(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float z=lin(texture2D(tD,v).r);if(z>260.){gl_FragColor=vec4(1.,z,0.,1.);return;}vec3 p=vec3((v*2.-1.)*uP*z,-z);vec3 n=normalize(cross(dFdx(p),dFdy(p)));float R=mix(.9,2.6,smoothstep(8.,60.,z)),r=R/z/uP.y*.5;r=clamp(r,.004,.16);float a=hs(gl_FragCoord.xy)*6.283,o=0.;for(int i=0;i<10;i++){float t=(float(i)+.5)/10.;float g=a+t*18.85;vec2 u=v+vec2(cos(g)*uP.y/uP.x,sin(g))*r*t;float zz=lin(texture2D(tD,u).r);vec3 q=vec3((u*2.-1.)*uP*zz,-zz)-p;float d=length(q);o+=max(0.,dot(q,n)/(d+.001)-.09)*smoothstep(R*1.6,R*.2,d);}gl_FragColor=vec4(clamp(1.-o*.21,.0,1.),z,0.,1.);}`
    );
    this.mBl = M(
      { tA: t(), uD: { value: new T.Vector2() } },
      'uniform sampler2D tA;uniform vec2 uD;void main(){vec2 c=texture2D(tA,v).rg;float s=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=texture2D(tA,v+uD*float(i)).rg;float k=exp(-abs(q.g-c.g)*(3./(1.+c.g*.05)));s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}'
    );
    this.mPa = M(
      { tA: t(), uE: { value: 1 } },
      'uniform sampler2D tA;uniform float uE;void main(){vec3 c=texture2D(tA,v).rgb;if(!(c.r+c.g+c.b<200.))c=vec3(0.);c=min(c,vec3(40.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(uE,uE*2.4,l),1.);}'
    );
    this.mKu = M(
      { tA: t(), uD: { value: new T.Vector2() } },
      'uniform sampler2D tA;uniform vec2 uD;void main(){vec3 c=texture2D(tA,v).rgb*4.;c+=texture2D(tA,v+uD).rgb+texture2D(tA,v-uD).rgb+texture2D(tA,v+vec2(uD.x,-uD.y)).rgb+texture2D(tA,v+vec2(-uD.x,uD.y)).rgb;gl_FragColor=vec4(c/8.,1.);}'
    );
    this.mBu = M(
      { tA: t(), tB: t(), uD: { value: new T.Vector2() } },
      'uniform sampler2D tA,tB;uniform vec2 uD;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(tA,v+vec2(cos(a),sin(a))*uD).rgb;}gl_FragColor=vec4(c/8.*.72+texture2D(tB,v).rgb,1.);}'
    );
    this.mHu = M(
      { tD: t(), uG: { value: new T.Vector3() }, uNF: this.nf },
      'uniform sampler2D tD;uniform vec3 uG;void main(){vec2 d=(uG.xy-v)*.045;float s=0.;vec2 p=v;for(int i=0;i<20;i++){s+=step(.99999,texture2D(tD,p).r)*(1.-float(i)/20.)*smoothstep(.75,.0,length((p-uG.xy)*vec2(1.6,1.)));p+=d;}gl_FragColor=vec4(vec3(s/10.),1.);}'
    );
    this.mDo = M(
      { tA: t(), tD: t(), uNF: this.nf, uO: { value: 8 }, uK: { value: 0 }, uE: this.et },
      DER +
        `uniform sampler2D tA;uniform float uO,uK;uniform vec2 uE;float cc(float z){return clamp((z-uO)/z*uK,-uK*.8,uK);}
void main(){float z=lin(texture2D(tD,v).r),c=abs(cc(z));vec3 s=texture2D(tA,v).rgb;if(!(s.r+s.g+s.b<200.))s=texture2D(tA,v+vec2(2.)/uE).rgb;float w=1.;float a=0.;for(int i=1;i<44;i++){a+=2.39996;float r=sqrt(float(i)/44.)*uK;vec2 u=v+vec2(cos(a),sin(a))*r/uE;float zz=lin(texture2D(tD,u).r),k=abs(cc(zz));if(zz>z)k=min(k,c*1.4);float m=smoothstep(r-1.,r+1.,k);vec3 q=texture2D(tA,u).rgb;if(!(q.r+q.g+q.b<200.))continue;m*=1.+min(3.,max(0.,dot(q,vec3(.33))-1.));s+=q*m;w+=m;}gl_FragColor=vec4(s/w,1.);}`
    );
    this.mSon = M(
      {
        tA: t(),
        tO: t(),
        tL: t(),
        tB: t(),
        tH: t(),
        uAO: { value: 1 },
        uB: { value: 0.06 },
        uH: { value: new T.Color(0, 0, 0) },
        uIO: { value: 0 },
        uPoz: { value: 1 },
        uGece: { value: 0 },
        uT: { value: 0 },
        uYag: { value: 0 },
        uE: this.et,
        uHasar: { value: 0 },
        uKar: { value: 0 },
        uDoy: { value: 1 }
      },
      `uniform sampler2D tA,tO,tL,tB,tH;uniform float uAO,uB,uIO,uPoz,uGece,uT,uYag,uHasar,uKar,uDoy;uniform vec3 uH;uniform vec2 uE;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=v;if(uYag>.01){for(int k=0;k<2;k++){vec2 g=vec2(uE.x/uE.y,1.)*(k==0?7.:13.);vec2 q=u*g;q.y+=uT*(.12+.05*float(k));vec2 i=floor(q),f=fract(q)-.5;float n=h1(i+float(k)*7.);float ya=fract(uT*.23+n*9.);vec2 o=vec2(n-.5,h1(i+3.)-.5)*.6;float d=length((f-o)*vec2(1.,.8));float m=smoothstep(.13,.04,d)*step(.72,n)*(1.-ya)*uYag;u+=(f-o)*m*.09;}}
 vec3 c=texture2D(tA,u).rgb;if(!(c.r+c.g+c.b<400.))c=texture2D(tA,u+vec2(1.5)/uE).rgb;if(uIO>.5){vec3 L=texture2D(tL,u).rgb;c*=1.+L;}c*=mix(1.,texture2D(tO,u).r,uAO);c+=texture2D(tB,u).rgb*uB;c+=texture2D(tH,u).r*uH;c*=uPoz;c=aces(c);
 float l=dot(c,vec3(.2126,.7152,.0722));vec3 sg=vec3(-.012,.002,.022),is=vec3(.022,.006,-.02);c+=sg*(1.-smoothstep(0.,.45,l))*(.35+l)+is*smoothstep(.45,.95,l);c=mix(vec3(l),c,1.06*uDoy);c=mix(c,c*c*(3.-2.*c),.22);
 vec2 k=v-.5;c*=1.-dot(k,k)*.55;c=mix(c,vec3(.55,.02,.02),uHasar*smoothstep(.1,.6,dot(k,k)*2.));c=pow(max(c,0.),vec3(1./2.2));c+=(h1(v*uE+fract(uT)*61.)-.5)*.018;c*=1.-uKar;gl_FragColor=vec4(c,1.);}`
    );
    // ışık havuzu: derinlikten konum bulup sokak lambası/far/vitrin ışığını sahneyle çarpar
    this.mxI = 220;
    const kg = new T.InstancedBufferGeometry(),
      kb = new T.BoxGeometry(2, 2, 2);
    kg.index = kb.index;
    kg.setAttribute('position', kb.attributes.position);
    this.iP = new T.InstancedBufferAttribute(new Float32Array(this.mxI * 4), 4);
    this.iC = new T.InstancedBufferAttribute(new Float32Array(this.mxI * 4), 4);
    this.iD = new T.InstancedBufferAttribute(new Float32Array(this.mxI * 4), 4);
    for (const a of [this.iP, this.iC, this.iD]) a.setUsage(T.DynamicDrawUsage);
    kg.setAttribute('iP', this.iP);
    kg.setAttribute('iC', this.iC);
    kg.setAttribute('iD', this.iD);
    kg.instanceCount = 0;
    this.ig = kg;
    this.mIs = new T.ShaderMaterial({
      side: T.BackSide,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      toneMapped: false,
      uniforms: { tD: t(), uNF: this.nf, uTI: { value: new T.Matrix4() }, uKm: { value: new T.Vector3() } },
      vertexShader:
        'attribute vec4 iP,iC,iD;varying vec4 q,c,d;varying vec4 s;void main(){q=iP;c=iC;d=iD;gl_Position=projectionMatrix*viewMatrix*vec4(position*iP.w+iP.xyz,1.);s=gl_Position;}',
      fragmentShader:
        'varying vec4 q,c,d,s;uniform sampler2D tD;uniform mat4 uTI;void main(){vec2 u=s.xy/s.w*.5+.5;float z=texture2D(tD,u).r;vec4 w=uTI*vec4(u*2.-1.,z*2.-1.,1.);vec3 p=w.xyz/w.w;vec3 l=q.xyz-p;float r=length(l);if(r>q.w)discard;vec3 n=normalize(cross(dFdx(p),dFdy(p)));l/=r;float a=pow(1.-r/q.w,1.5)/(1.+r*r*.012);float k=max(dot(n,l),0.)*.8+.2;if(d.w>-1.)a*=smoothstep(d.w,mix(d.w,1.,.55),dot(-l,d.xyz));gl_FragColor=vec4(c.rgb*c.a*a*k*2.6,1.);}'
    });
    this.im = new T.Mesh(kg, this.mIs);
    this.im.frustumCulled = false;
    this.is = new T.Scene();
    this.is.add(this.im);
    this.isikN = 0;
    this.siyah = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
    this.siyah.needsUpdate = true;
    this.beyaz = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    this.beyaz.needsUpdate = true;
  }
  boyut(w, h) {
    this.w = w;
    this.h = h;
    this.et.value.set(w, h);
    for (const k in this.rt || {}) [].concat(this.rt[k]).forEach(q => q.dispose());
    const R = (a, b, o = {}) => new T.WebGLRenderTarget(Math.max(1, a | 0), Math.max(1, b | 0), { type: T.HalfFloatType, depthBuffer: false, ...o });
    const an = R(w, h, { depthBuffer: true, samples: this.a.ornek });
    an.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
    this.rt = { an, dof: R(w, h), ao: [R(w / 2, h / 2), R(w / 2, h / 2)], isik: R(w / 2, h / 2), hu: R(w / 4, h / 4), as: [], yu: [] };
    for (let i = 1; i <= 6; i++) {
      this.rt.as.push(R(w >> i, h >> i));
      this.rt.yu.push(R(w >> i, h >> i));
    }
  }
  gec(m, hedef) {
    this.q.material = m;
    this.r.setRenderTarget(hedef);
    this.r.render(this.s, this.k);
  }
  isikEkle(x, y, z, R, r, g, b, k, dx = 0, dy = -1, dz = 0, kos = -2) {
    const i = this.isikN;
    if (i >= this.mxI) return;
    this.isikN++;
    this.iP.setXYZW(i, x, y, z, R);
    this.iC.setXYZW(i, r, g, b, k);
    this.iD.setXYZW(i, dx, dy, dz, kos);
  }
  ciz(sahne, kam, o) {
    const r = this.r,
      t = this.rt,
      a = this.a;
    this.nf.value.set(kam.near, kam.far);
    r.setRenderTarget(t.an);
    r.render(sahne, kam);
    r.autoClear = false;
    const D = t.an.depthTexture,
      th = Math.tan((kam.fov * Math.PI) / 360);
    let renkT = t.an.texture;
    if (a.ao) {
      const u = this.mAO.uniforms;
      u.tD.value = D;
      u.uP.value.set(th * kam.aspect, th);
      this.gec(this.mAO, t.ao[0]);
      const b = this.mBl.uniforms;
      b.tA.value = t.ao[0].texture;
      b.uD.value.set((2 / this.w) * 1.2, 0);
      this.gec(this.mBl, t.ao[1]);
      b.tA.value = t.ao[1].texture;
      b.uD.value.set(0, (2 / this.h) * 1.2);
      this.gec(this.mBl, t.ao[0]);
    }
    const isik = a.isik && this.isikN > 0 && o.gece > 0.02;
    if (isik) {
      this.ig.instanceCount = this.isikN;
      for (const q of [this.iP, this.iC, this.iD]) {
        q.clearUpdateRanges();
        q.addUpdateRange(0, this.isikN * 4);
        q.needsUpdate = true;
      }
      this.mIs.uniforms.tD.value = D;
      this.mIs.uniforms.uTI.value.multiplyMatrices(kam.matrixWorld, kam.projectionMatrixInverse);
      r.setRenderTarget(t.isik);
      r.setClearColor(0, 1);
      r.clear();
      r.render(this.is, kam);
    }
    if (a.dof && o.dof > 0.01) {
      const u = this.mDo.uniforms;
      u.tA.value = renkT;
      u.tD.value = D;
      u.uO.value = o.odak;
      u.uK.value = ((o.dof * this.h) / 1080) * 15;
      this.gec(this.mDo, t.dof);
      renkT = t.dof.texture;
    }
    if (a.bloom) {
      this.mPa.uniforms.tA.value = renkT;
      this.mPa.uniforms.uE.value = o.gece > 0.5 ? 0.8 : 1.6;
      this.gec(this.mPa, t.as[0]);
      for (let i = 1; i < 6; i++) {
        this.mKu.uniforms.tA.value = t.as[i - 1].texture;
        this.mKu.uniforms.uD.value.set(1 / t.as[i - 1].width, 1 / t.as[i - 1].height);
        this.gec(this.mKu, t.as[i]);
      }
      let s = t.as[5];
      for (let i = 4; i >= 0; i--) {
        const u = this.mBu.uniforms;
        u.tA.value = s.texture;
        u.tB.value = t.as[i].texture;
        u.uD.value.set(1.3 / s.width, 1.3 / s.height);
        this.gec(this.mBu, t.yu[i]);
        s = t.yu[i];
      }
    }
    const hz = a.huzme && o.gunes && o.gunes.z > 0;
    if (hz) {
      this.mHu.uniforms.tD.value = D;
      this.mHu.uniforms.uG.value.copy(o.gunes);
      this.gec(this.mHu, t.hu);
    }
    const u = this.mSon.uniforms;
    u.tA.value = renkT;
    u.tO.value = a.ao ? t.ao[0].texture : this.beyaz;
    u.tL.value = isik ? t.isik.texture : this.siyah;
    u.uIO.value = isik ? 1 : 0;
    u.tB.value = a.bloom ? t.yu[0].texture : this.siyah;
    u.uB.value = o.gece > 0.5 ? 0.16 : 0.085;
    u.tH.value = hz ? t.hu.texture : this.siyah;
    u.uH.value.copy(o.huRenk || u.uH.value).multiplyScalar(hz ? o.gunes.z : 0);
    u.uPoz.value = o.poz;
    u.uGece.value = o.gece;
    u.uT.value = o.t;
    u.uYag.value = o.yag;
    u.uHasar.value = o.hasar || 0;
    u.uKar.value = o.kar || 0;
    u.uDoy.value = o.doy ?? 1;
    this.gec(this.mSon, null);
    r.autoClear = true;
    this.isikN = 0;
  }
}
