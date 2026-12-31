// Şehir malzemeleri: doku dizisi + arazi, yol, cephe ve uzak silüet gölgelendiricileri
import * as T from '../vendor/three/three.module.js';
export const U = {
  uT: { value: 0 },
  uGece: { value: 0 },
  uIslak: { value: 0 },
  uYagmur: { value: 0 },
  uKar: { value: 0 },
  uDukkan: { value: 1 },
  uSaat: { value: 12 },
  uDoku: { value: null },
  uTur: { value: null },
  uBol: { value: new T.Vector4() },
  uKaroVar: { value: null },
  uKaroN: { value: new T.Vector2() },
  uRuz: { value: 0.3 },
  uKalite: { value: 1 },
  uKir: { value: 0.35 },
  uGun: { value: new T.Vector3(0, 1, 0) }
};
export async function dokuYukle(kok = 'assets/doku/') {
  const al = async a => {
    const b = await createImageBitmap(await (await fetch(kok + a)).blob());
    const c = document.createElement('canvas');
    c.width = b.width;
    c.height = b.height;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(b, 0, 0);
    return x.getImageData(0, 0, c.width, c.height);
  };
  const [r, y] = await Promise.all([al('renk.webp'), al('yuk.webp')]),
    n = r.height / 512,
    d = r.data;
  for (let i = 0; i < d.length; i += 4) d[i + 3] = y.data[i];
  // sıkıştırma komşu katmanın rengini sınıra taşır: kenar satırları içeriden kopyala
  for (let k = 0; k < n; k++)
    for (let h = 0; h < 7; h++) {
      d.copyWithin((k * 512 + h) * 2048, (k * 512 + 7) * 2048, (k * 512 + 8) * 2048);
      d.copyWithin((k * 512 + 511 - h) * 2048, (k * 512 + 504) * 2048, (k * 512 + 505) * 2048);
    }
  const t = new T.DataArrayTexture(new Uint8Array(d.buffer), 512, 512, n);
  t.colorSpace = T.NoColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  U.uDoku.value = t;
  return t;
}
const ORT = `
uniform sampler2DArray uDoku; uniform float uT,uGece,uIslak,uYagmur,uKar,uDukkan,uSaat,uRuz,uKalite; uniform vec4 uBol;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float gur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return gur(p)*.5+gur(p*2.03+7.1)*.27+gur(p*4.1+3.7)*.15+gur(p*8.3)*.08;}
vec4 dk(float k,vec2 u){vec4 c=texture(uDoku,vec3(u,k));c.rgb*=c.rgb*(c.rgb*.305+.682)+.0125;return c;}
vec3 kabart(vec3 n,vec3 p,float h,float s){vec3 a=dFdx(p),b=dFdy(p);float hx=dFdx(h)*s,hy=dFdy(h)*s;vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(hx*r1+hy*r2);return normalize(abs(d)*n-g);}
vec3 urn(vec2 p){float a=hh(p),b=hh(p+9.7);vec3 c=.5+.5*cos(6.28*(a+vec3(0.,.12,.28)));c=mix(c,vec3(.75,.72,.66),step(.62,b));return mix(vec3(dot(c,vec3(.33))),c,.72)*(.35+.6*hh(p+3.3));}
float cz(float d,float g){float w=fwidth(d)+1e-4;return 1.-smoothstep(g-w,g+w,abs(d));}
`;
const SON = `
float karN=smoothstep(.45,.8,normalize(vDn).y)*uKar; float karG=smoothstep(.0,.35,karN*1.35-fbm(vDp.xz*.55)*.6*(1.-karN*.7)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.86,.92),karG); puruz=mix(puruz,.85,karG);
`;
let no_ = 0;
function yama(m, vs, fs, ek = '') {
  const an = 'il' + ++no_;
  m.customProgramCacheKey = () => an;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vDp,vDn; ${vs[0]}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvDp=(modelMatrix*vec4(position,1.)).xyz; vDn=normal; ${vs[1]}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vDp,vDn; ${vs[0]}\n${ORT}\n${ek}`)
      .replace('#include <color_fragment>', `float puruz=.9,metal=0.,yks=0.,yguc=0.; vec3 isima=vec3(0.); float mesafe=length(vViewPosition);\n${fs}\n${SON}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(puruz,.04,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metal;')
      .replace('#include <normal_fragment_maps>', '#ifndef YUKSUZ\nif(yguc>0.) normal=kabart(normal,-vViewPosition,yks,yguc*smoothstep(90.,10.,mesafe));\n#endif')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=isima;');
  };
  return m;
}
// ıslak zemin: su birikintisi + koyulaşma
const ISLAK = `float su=uIslak*smoothstep(.52,.66,fbm(vDp.xz*.23)+uIslak*.12); diffuseColor.rgb*=1.-.45*uIslak; puruz=mix(puruz,.32,uIslak*.8); puruz=mix(puruz,.03,su); yguc*=1.-su; if(uYagmur>.01&&mesafe<28.){vec2 g=vDp.xz*3.;vec2 c=floor(g);vec2 o=h22(c);float t=fract(uT*1.3+o.x*7.);float d=length(fract(g)-.5-(o-.5)*.4);yks+=su*sin((d-t*.5)*50.)*smoothstep(.12,.0,abs(d-t*.5))*(1.-t);yguc=max(yguc,su*uYagmur*.006);}`;

export const araziMalzeme = uzak =>
  yama(
    new T.MeshStandardMaterial({ roughness: 1 }),
    ['', ''],
    `
${uzak ? 'vec2 kr=(vDp.xz-uBol.xy)/512.; if(texture2D(uKaroVar,(floor(kr)+.5)/uKaroN).r>.5) discard;' : ''}
vec2 w=vDp.xz; vec2 o=(vec2(gur(w*.21),gur(w*.21+31.))-.5)*7.; vec2 tc=(w+o-uBol.xy)/uBol.zw; float tr=floor(texture2D(uTur,tc).r*255.+.5);
float n1=fbm(w*.045),n2=fbm(w*.31+9.); vec4 a; vec3 c; float eg=1.-vDn.y;
if(tr==3.){a=dk(7.,w*.22);vec4 b=dk(6.,w*.31);float k=smoothstep(.35,.7,n1+n2*.3);c=mix(a.rgb*vec3(.75,.72,.6),b.rgb*vec3(.62,.72,.55),k);yks=mix(a.a,b.a,k);${uzak ? 'c=mix(vec3(.022,.042,.016),vec3(.04,.06,.022),n2);' : ''}}
else if(tr==2.||tr==10.||tr==5.||tr==15.||tr==4.||tr==11.){a=dk(6.,w*.34);vec4 b=dk(8.,w*.2);float k=smoothstep(.62,.86,n1*.75+n2*.4+(tr==11.?.18:tr==15.?.1:0.));c=mix(a.rgb*mix(vec3(.85,.95,.8),vec3(1.25,1.1,.7),n1),b.rgb,k);yks=mix(a.a,b.a,k);if(tr==11.)c=mix(c,c*vec3(1.5,1.25,.7),step(.5,gur(floor(w*.012))));}
else if(tr==12.||tr==6.){a=dk(8.,w*.25);vec4 b=dk(6.,w*.3);float k=smoothstep(.5,.75,n1+.15*n2);c=mix(a.rgb,b.rgb,tr==6.?1.-k*.5:k*.5);yks=a.a;}
else if(tr==13.){a=dk(8.,w*.3);c=a.rgb*vec3(1.35,1.32,1.2);yks=a.a;} else if(tr==9.){a=dk(4.,w*.5);vec2 kt=w/vec2(.9,.6);float dz=max(cz(fract(kt.x+.5*mod(floor(kt.y),2.))-.5,.012),cz(fract(kt.y)-.5,.016));c=a.rgb*mix(vec3(.86,.83,.78),vec3(.62,.6,.58),step(.5,gur(floor(w/7.2)*3.1)))*(.85+.2*hh(floor(vec2(kt.x+.5*mod(floor(kt.y),2.),kt.y))));c*=1.-.45*dz;yks=a.a;puruz=.75;}
else if(tr==8.||tr==7.){a=dk(tr==8.?0.:4.,w*.25);c=a.rgb*(tr==7.?.62:.8)*(.75+.5*n2);yks=a.a;}
else {a=dk(4.,w*.2);vec4 b=dk(8.,w*.27),g=dk(6.,w*.33),p=dk(1.,w*.5);float bl=gur(floor(w*.045+n2*.8)+3.);c=a.rgb*vec3(.66,.64,.6);yks=a.a;if(bl>.62){c=p.rgb*.9;yks=p.a;}c=mix(c,b.rgb*vec3(.86,.9,.95),smoothstep(.54,.78,n1*.7+n2*.5)*.85);c=mix(c,g.rgb,smoothstep(.62,.8,fbm(w*.09+50.)+n2*.12));yks=mix(yks,b.a,.5);}
c=mix(c,dk(9.,w*.15).rgb,smoothstep(.32,.5,eg)); if(vDp.y<1.6&&tr!=8.&&tr!=9.&&tr!=0.&&tr!=7.) c=mix(c,vec3(.34,.29,.21),smoothstep(1.6,.3,vDp.y)*.7);
diffuseColor.rgb=c*(.82+.36*n1); yguc=.035; puruz=.95; ${uzak ? 'if(tr==0.||tr==7.) diffuseColor.rgb=mix(vec3(.20,.185,.165),vec3(.30,.27,.235),n2)*(.8+.4*hh(floor(w/13.))); yguc=0.;' : ISLAK}
`,
    uzak ? 'uniform sampler2D uTur,uKaroVar; uniform vec2 uKaroN;' : 'uniform sampler2D uTur;'
  );

export const yolMalzeme = dekal => {
  const m = yama(
    new T.MeshStandardMaterial({
      roughness: 1,
      side: dekal ? T.FrontSide : T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: dekal ? -3 : -1,
      polygonOffsetUnits: dekal ? -8 : -2,
      transparent: !!dekal,
      depthWrite: !dekal
    }),
    ['attribute vec4 a4; varying vec2 vY; flat varying vec4 vA;'.replace('attribute vec4 a4;', ''), ''],
    `
float tr=vA.z,u=vY.x,v=vY.y; vec2 w=vDp.xz; float asn=gur(w*1.7)*.5+gur(w*6.3)*.5; vec3 bez=vec3(.62,.62,.6);
if(tr>2.5&&tr<3.5||tr>10.5&&tr<11.5){ float a=tr<4.?1.-smoothstep(.27,.27+fwidth(u)+.01,abs(fract(u)-.5)):1.; a*=smoothstep(.2,.42,asn+.1); if(a<.05) discard; diffuseColor=vec4(bez,a*.92); puruz=.6; }
else if(tr<.5||tr>8.5&&tr<9.5){
 float kod=floor(vA.w),sd=fract(vA.w)*1.11,s=mod(kod,16.),tek=step(15.5,kod),W=vA.x,L=vA.y; vec4 a=dk(0.,w*.25),b=dk(0.,w*.071+.3); yks=a.a; yguc=.02;
 vec3 c=a.rgb*(.62+.5*sd)*(.72+.55*b.a)*mix(.9,1.15,gur(w*.07)); float ya=step(.78,gur(floor(vec2(v*.13+sd*9.,u*.28+sd*31.))+sd*17.))*step(.05,v); c*=1.-.32*ya;
 float ser=tek>.5?max(1.,floor(2.*W/3.2)):max(1.,floor(W/3.2)),sg=tek>.5?2.*W/ser:W/ser,x=tek>.5?u+W:abs(u),ic=mod(x,sg)/sg; c*=1.-.13*exp(-pow((abs(ic-.5)-.24)/.09,2.)); c*=1.-.12*exp(-pow((ic-.5)/.1,2.))*b.a;
 float ck=0.,sr=0.; if(tr<1.&&v>.05&&v<L-.05&&s<5.5&&W>2.75){ float kes=step(mod(v,7.5),3.);
  if(tek<.5){ if(s<3.5&&ser>1.5) ck=max(ck,cz(abs(u)-.13,.055)); else if(s<4.5||sd>.62) ck=max(ck,cz(u,.06)*(s<2.5?1.:kes)); }
  if(ser>1.5){float q=mod(x+sg*.5,sg)-sg*.5; if(x>sg*.5&&x<sg*(ser-.5)) ck=max(ck,cz(q,.06)*kes);}
  if(s<3.5){float k=cz(abs(u)-(W-.28),.07); ck=max(ck,k); sr=k*tek*step(u,0.);} if(s<.5&&tek>.5&&u>W-2.6) c*=.93; }
 if(tr>8.){ float k=smoothstep(W-1.1,W-1.05,abs(u)); c=mix(c*.85,mix(vec3(.5,.03,.03),vec3(.7),step(.5,fract(v*.5))),k); ck=cz(abs(u)-(W-1.3),.08); }
 c=mix(c,mix(bez,vec3(.75,.5,.06),sr),ck*smoothstep(.16,.45,asn+.12)); puruz=.88-.18*ck; diffuseColor.rgb=c; ${ISLAK} }
else if(tr<1.5||tr>5.5&&tr<6.5){ float sd=vA.w; vec4 a=dk(sd>.72&&tr<2.?13.:1.,sd>.72&&tr<2.?w*.62:w*.5); vec3 k=sd<.3?vec3(1.12,.8,.7):sd<.55?vec3(1.):sd>.72?vec3(.8,.78,.74):vec3(1.05,1.0,.86); diffuseColor.rgb=a.rgb*k*(.7+.5*fbm(w*.4)); yks=a.a; yguc=.03; puruz=.85; if(tr<2.&&vA.x>1.5) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.42,.05),.75*step(abs(u-vA.x*.55),.14)*step(.35,asn)*step(sd,.5)); ${ISLAK} }
else if(tr<2.5){ vec4 a=dk(4.,vec2(v*.5,u+w.x*.1)); diffuseColor.rgb=a.rgb*.95*(1.-.5*cz(fract(v)-.5,.012))*(.8+.3*gur(w*2.)); puruz=.85; }
else if(tr<4.5){ vec4 a=dk(9.,w*.9); vec3 c=a.rgb*.62; yks=a.a; yguc=.06; float tv=step(abs(fract(v/.62)-.5),.2)*step(abs(u),1.3); vec4 b=dk(4.,vec2(u,v)*.6); c=mix(c,b.rgb*.6,tv); float r=cz(abs(u)-.75,.04); c=mix(c,vec3(.45,.40,.37),r); puruz=mix(.95,.25,r); metal=r; diffuseColor.rgb=c; }
else if(tr<5.5||tr>11.5){ vec4 a=dk(4.,vec2(v,u)*.25); float ak=fbm(vec2(v*1.3,u*.12)); diffuseColor.rgb=a.rgb*(.72+.35*ak); yks=a.a; yguc=.02; puruz=.9; }
else if(tr<7.5){ vec4 a=dk(4.,w*.5); float b=fract(v/.32); diffuseColor.rgb=a.rgb*(.5+.5*smoothstep(.0,.22,b)); puruz=.9; }
else if(tr<8.5){ vec4 a=dk(8.,w*.3); diffuseColor.rgb=a.rgb*(.8+.3*gur(w)); yks=a.a; yguc=.05; ${ISLAK} }
else { vec4 a=dk(0.,w*.2); diffuseColor.rgb=a.rgb*.9; ${ISLAK} }
`
  );
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    s.vertexShader = s.vertexShader
      .replace('varying vec2 vY;', 'attribute vec4 a4; varying vec2 vY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvY=uv; vA=a4;');
  };
  return m;
};

// a4=[L,H,kat,tohum]  b5: tip,kenar,kot,balkon maskesi + modül sayısı
export const cepheMalzeme = () => {
  const m = yama(
    new T.MeshStandardMaterial({ roughness: 1, side: T.FrontSide }),
    ['varying vec2 vY; flat varying vec4 vA,vC; flat varying float vM; varying vec3 vTg;', ''],
    `
float L=vA.x,H=vA.y,kat=vA.z,sd=vA.w,tp=vC.x,kn=vC.y,kot=vC.z,msk=vC.w,nm=vM; vec2 q=vY; vec3 V=normalize(vTg); puruz=.88;
if(kn>9.5){ vec4 a=dk(5.,q*vec2(.42,.42)); diffuseColor.rgb=a.rgb*mix(vec3(.72,.66,.62),vec3(1.12,1.,.95),fract(sd*5.3))*(.7+.45*fbm(vDp.xz*.7)); yks=a.a; yguc=.09; puruz=.8; }
else if(kn>8.5){ vec4 a=dk(tp==2.?10.:2.,vDp.xz*.17); if(tp!=2.) a.rgb=mix(a.rgb,dk(0.,vDp.xz*.3).rgb*2.2,.45)*.62; vec3 k=tp==2.?vec3(.62,.64,.66):mix(vec3(.55,.53,.5),vec3(.62,.36,.27),step(.8,fract(sd*3.7))); diffuseColor.rgb=a.rgb*k*1.4*(.65+.5*fbm(vDp.xz*.33)); yks=a.a; yguc=.03; puruz=tp==2.?.5:.92; float su=uIslak*smoothstep(.55,.7,fbm(vDp.xz*.2)); puruz=mix(puruz,.05,su); }
else if(kn>7.5){ diffuseColor.rgb=dk(4.,vDp.xz*.3+vDp.y).rgb*.9; }
else {
 float fh=H/kat; bool konut=tp<1.5||tp==17.||tp==11.; float fl=floor(q.y/fh),mw=L/nm,ix=floor(q.x/mw),fx=q.x-ix*mw,fy=q.y-fl*fh; float s1=fract(sd*17.31),s2=fract(sd*41.7),s3=fract(sd*93.1);
 // duvar rengi
 vec3 pal; float pk=floor(s1*14.); pal=pk<1.?vec3(.78,.70,.52):pk<2.?vec3(.80,.77,.70):pk<3.?vec3(.72,.55,.43):pk<4.?vec3(.62,.68,.60):pk<5.?vec3(.80,.72,.62):pk<6.?vec3(.66,.66,.66):pk<7.?vec3(.82,.80,.77):pk<8.?vec3(.70,.60,.50):pk<9.?vec3(.60,.66,.72):pk<10.?vec3(.78,.62,.45):pk<11.?vec3(.55,.52,.49):pk<12.?vec3(.80,.66,.60):pk<13.?vec3(.74,.75,.68):vec3(.48,.42,.38);
 vec3 ikn=mix(pal*vec3(.62,.55,.5),vec3(.82,.8,.76),step(.55,s2)); float gen=dot(dFdx(q),dFdx(q))+dot(dFdy(q),dFdy(q)); float uzk=smoothstep(.02,.35,gen);
 vec4 sv=dk(2.,q*.33); sv.rgb=mix(vec3(.66,.65,.63),sv.rgb,.42); vec3 c=pal*sv.rgb*1.45; yks=sv.a; yguc=.012; puruz=.9;
 if(tp==5.){sv=dk(11.,q*.4);c=sv.rgb*mix(vec3(1.15,1.08,.95),vec3(1.2,1.18,1.12),s2);yks=sv.a;yguc=.03;}
 else if(tp==2.){float sac=step(.4,s1);sv=dk(sac>.5?10.:4.,q.yx*vec2(.3,.4));c=sv.rgb*(sac>.5?mix(vec3(.75,.78,.8),vec3(.45,.55,.62),s2)*1.2:vec3(.8));yks=sv.a;yguc=.05;puruz=sac>.5?.5:.9;}
 else if(tp==13.){c=mix(vec3(.38,.37,.27),vec3(.62,.58,.47),s2)*sv.rgb*1.3;}
 bool tug=konut&&(kn>2.5&&s3<.55||kn<.5&&s3<.22); if(tug){sv=dk(18.,q*.5);c=mix(sv.rgb,vec3(.46,.27,.18),.35)*1.05;yks=sv.a;yguc=.02;float kr=max(step(fh-.32,fy),step(min(mod(q.x,4.2),min(q.x,L-q.x)),.2));c=mix(c,dk(4.,q*.4).rgb*.8,kr);}
 else if(konut&&kn<2.5){ if(s2<.5&&mod(ix+floor(s3*3.),3.)<1.) c=ikn*sv.rgb*1.35; if(s2>.35&&s2<.8) c=mix(c,ikn*sv.rgb*1.3,step(fh-.22,fy)+step(fy,.06)); }
 float ko=max(kot,0.); if(q.y<ko+.55&&kn!=2.) c=mix(c,dk(11.,q*.5).rgb*.62,step(.4,s3)*.9);
 c*=1.-.24*smoothstep(.55,.95,fbm(vec2(q.x*2.3+sd*40.,q.y*.16)))-.16*smoothstep(1.4,0.,q.y-ko); c*=.86+.2*gur(q*.23+sd*70.);
 // pencere düzeni
 float ww=mw*.52,wb=.9,wt=2.32,v0=1.; bool blk=mod(floor(msk/exp2(ix)),2.)>.5; bool cw=false; float kem=0.;
 if(konut){ ww=min(1.9,mw*(.46+.14*s2)); if(blk){wb=.06;ww=min(2.2,mw*.66);} if(kn<.5) v0=step(.42,hh(vec2(ix*3.1,sd*97.))); if(kn>2.5) v0=0.; if(kn==2.&&fl<.5) v0=0.; }
 else if(tp==2.){ wb=fh-1.9;wt=fh-.7;ww=mw*.8; } else if(tp==5.){ wb=.75;wt=fh*.82;ww=min(1.5,mw*.46);kem=1.; float ry=fy-(wt-ww*.5),rx=abs(fx-mw*.5); float ds=ry>0.?length(vec2(rx,ry))-ww*.5:max(rx-ww*.5,wb-fy); if(ds<.24&&ds>0.) c=mix(vec3(.80,.78,.72),vec3(.62,.36,.28),step(.5,fract(atan(rx,ry+.001)*2.4))*step(0.,ry)*step(.5,s2))*.95; if(fy>fh-.26) c=vec3(.8,.78,.73)*(.8+.2*step(.5,fract(q.x*2.))); } else if(tp==7.&&L>14.&&fl>.5&&mod(ix+floor(s3*5.),9.)>3.5){ v0=0.; vec2 pn=fract(vec2(q.x/1.6,q.y/1.2)); c=mix(vec3(.74,.75,.76),mix(vec3(.55,.2,.14),vec3(.24,.36,.44),s2),step(.7,hh(vec2(floor(ix/9.),sd*31.))))*(.92+.08*hh(floor(vec2(q.x/1.6,q.y/1.2))+sd*7.)); c*=1.-.45*max(step(pn.x,.02),step(pn.y,.025)); puruz=.35; metal=.35; yguc=0.; } else if(tp==7.||tp==10.||tp==11.&&s1<.5||tp==3.&&s1<.35){ cw=true;wb=.0;wt=fh;ww=mw; } else if(tp==4.||tp==18.){ ww=mw*.78;wb=.95;wt=fh-.55; } else if(tp==9.||tp==14.||tp==16.){ v0=tp==14.?1.:step(.6,hh(vec2(ix,sd*9.))); if(tp==14.){wb=0.;wt=fh;ww=mw*.96;} } else if(tp==15.){ wb=1.;wt=fh-.35;ww=mw*.94; } else { ww=mw*.62;wb=.9;wt=min(fh-.5,2.6); }
 if(kn>2.5&&!cw) v0=0.; wt=min(wt,fh-.18); if(q.y<ko-.3+wb*.2&&fl*fh<ko-1.2) v0=0.; if(q.y>H) v0=0.;
 bool dukk=kn==2.&&fl<.5+step(fh*.55,ko)&&q.y<H; float dz0=ko;
 vec3 cm=vec3(.03,.045,.05);
 if(dukk&&q.y<max(fh,ko+2.6)){ // vitrin
  float ns=max(1.,floor(L/5.)),sg=L/ns,si=floor(q.x/sg),sx=q.x-si*sg,y=q.y-ko,ust=max(fh,ko+2.6)-ko; vec2 sh=h22(vec2(si+1.,sd*531.)); float vt=min(2.62,ust-.55),kpz=step(sh.x*.55+.3,1.-uDukkan)*step(uDukkan,.999); c=mix(c,vec3(.16,.16,.17)+sh.y*.1,step(vt,y)*.7);
  float ky=.14; if(sx>ky&&sx<sg-ky&&y<vt&&y>-.4){ float kp=sg*(sh.x>.5?.24:.76); bool kapi=abs(sx-kp)<.62;
   if(kpz>.5){ float o=fract(y*9.); c=mix(vec3(.42,.43,.44),vec3(.3,.34,.38),sh.y)*(.55+.5*o)*(.85+.3*gur(q*3.)); metal=.5;puruz=.45; if(sh.y>.7&&uzk<.5) c=mix(c,vec3(sh.x,.2,.5),.5*smoothstep(.56,.6,fbm(q*2.2+sd*90.))); }
   else if(y<.32&&!kapi){ c=dk(sh.y>.5?16.:4.,q*.6).rgb*(sh.x>.5?.5:.9); puruz=.4; }
   else { float cer=max(step(abs(sx-kp),.68)-step(abs(sx-kp),.62),max(step(vt-.07,y),max(step(y,.39)*(kapi?0.:1.),step(min(sx-ky,sg-ky-sx),.06)))); cer=max(cer,step(abs(mod(sx,1.6)-.8),.025)*(kapi?0.:1.));
    if(cer>.5){ c=sh.y>.5?vec3(.08):vec3(.62,.63,.64); puruz=.4;metal=.5; }
    else { yguc=0.; vec3 ro=vec3(sx,y,0.),rd=vec3(-V.x,-V.y,-abs(V.z)); float D=4.5+3.*sh.x,tv=ust-.35; vec3 iv=1./(rd+vec3(1e-5)); float tx=(rd.x>0.?(sg-.1-ro.x):(.1-ro.x))*iv.x,ty=(rd.y>0.?(tv-ro.y):(-ro.y))*iv.y,tz=-D*iv.z; float t=min(tx,min(ty,tz)); vec3 p=ro+rd*t; vec3 ic;
     vec3 dv=mix(vec3(.72,.70,.66),vec3(.55,.62,.6),sh.x); if(t==ty){ if(rd.y>0.){ ic=vec3(.7); ic+=step(abs(fract(p.x*.42)-.5),.1)*step(abs(fract(-p.z*.6)-.5),.38)*2.4; } else ic=dk(13.,p.xz*.8).rgb*.8; }
     else { float u2=t==tz?p.x:p.z; vec2 rf=vec2(u2/.19,p.y/.36),ri=floor(rf),rq=fract(rf); vec3 ur=urn(ri+sh*77.); float dol=step(p.y,2.05)*step(.12,p.y)*step(.12,rq.y)*step(rq.y,.45+.5*hh(ri+5.))*step(.06,rq.x); float raf=step(p.y,2.12)*step(rq.y,.1); ic=dv*.8; if(sh.y<.72){ic=mix(ic*.8,ur*.62,dol);ic=mix(ic,vec3(.4),raf);} else ic=mix(ic,ur*.5,step(abs(rq.x-.5),.48)*step(.5,hh(floor(vec2(u2*.6,p.y*.8))+sh))*step(1.,p.y)*step(p.y,1.9)); }
     // orta tezgâh
     float tk=(-(D*.45)-ro.z)*iv.z; vec3 pk2=ro+rd*tk; if(tk>0.&&tk<t&&pk2.y<1.05&&pk2.y>0.&&pk2.x>sg*.22&&pk2.x<sg*.78){ vec2 ri=floor(vec2(pk2.x/.22,pk2.y/.33)); vec3 ur=urn(ri+sh*31.); ic=mix(vec3(.5),ur*.7,step(.15,fract(pk2.y/.33))); }
     float gl=mix(.16,1.,uGece*.75+.12)*(.65+.5*sh.y); vec3 ik=mix(vec3(1.,.95,.86),vec3(1.,.82,.6),step(.6,sh.y)); isima=ic*ik*gl*exp(-.05*t)*uDukkan*.95; c=vec3(.012); puruz=.05; metal=.0; if(y>.4&&y<1.1&&sh.x>.6&&!kapi) isima=mix(isima,vec3(.7,.1,.08)*.5*(.4+uGece),step(.55,gur(vec2(sx*5.,y*7.)+sh*40.))*.6); } } }
 }
 else if(v0>.5&&(cw||abs(fx-mw*.5)<ww*.5&&fy>wb&&fy<wt)){
  float dr=.16; vec2 lo=vec2(mw*.5-ww*.5,wb),hi=vec2(mw*.5+ww*.5,wt),p=vec2(fx,fy); bool ke=false; if(kem>.5){float r=ww*.5;float yy=fy-(wt-r);if(yy>0.&&length(vec2(fx-mw*.5,yy))>r) ke=true;}
  if(!ke){ vec2 pd=p-V.xy/max(abs(V.z),.25)*dr*(cw?0.:1.); bool yan=pd.x<lo.x||pd.x>hi.x||pd.y<lo.y||pd.y>hi.y; vec2 wi=(pd-lo)/(hi-lo); float wid=hh(vec2(ix*7.+sd*913.,fl*3.+sd*77.));
   yguc=0.; if(yan&&uzk<.6){ c=pal*.62*(pd.y>hi.y?.6:1.); if(pd.y<lo.y) c=vec3(.6); }
   else { float ck=cw?(tp==7.?.05:.04):.065; vec2 kn2=min(pd-lo,hi-pd); float bol=cw?1.:ww>1.3?2.:1.; if(blk) bol=2.; float cx=abs(fract(wi.x*bol)-.5)/bol*(hi.x-lo.x)*1.; float cer=max(step(min(kn2.x,kn2.y),ck),bol>1.5?step(abs(wi.x-.5)*(hi.x-lo.x),ck*.7):0.); if(cw) cer=max(cer,step(fy,.35)*step(.4,s2)*.9);
    if(cer>.4*(1.-uzk)+.4){ c=cw?vec3(.12,.13,.14):(s3>.8?vec3(.2,.13,.08):vec3(.8,.81,.82)); puruz=.4; }
    else { float ac=0.; float prd=hh(vec2(ix*3.+sd*77.,fl*9.+sd*13.)); vec3 ic=vec3(.035,.04,.045);
     if(konut){ float tul=step(prd,.78); float kat2=.5+.5*sin(pd.x*48.+sin(pd.y*2.)*1.5); vec3 tr2=mix(vec3(.62,.61,.58),vec3(.5,.42,.34),step(.62,prd)); float per=step(abs(wi.x-.5),.5-.32*step(.4,prd)*step(prd,.62)); ic=mix(ic,tr2*(.42+.3*kat2)*.55,tul*.8); if(prd>.9){ic=vec3(.55,.56,.55)*(.7+.3*step(.25,fract(pd.y*14.)));} }
     float sa=uSaat<12.?uSaat+24.:uSaat; float yk=step(wid,konut?clamp(.72-(sa-20.)*.085,.03,.72):tp==6.?.75:tp==10.||tp==3.?.22:.1)*uGece; vec3 ik=wid*9.-floor(wid*9.)<.65?vec3(1.,.72,.42):vec3(.85,.93,1.); if(fract(wid*37.)<.07) ik=vec3(.35,.55,1.)*(.7+.3*sin(uT*7.+wid*90.)); isima=yk*ik*(.25+ic*3.4)*(1.-.35*abs(wi.x-.5))*1.15; c=ic*(cw?vec3(.6,.9,1.1):vec3(.9)); if(tp==5.){ vec2 lt=pd*vec2(5.5,5.5); lt.x+=mod(floor(lt.y),2.)*.5; float dl=length(fract(lt)-.5); float hi2=step(.5,uGece); c=mix(vec3(.66,.64,.58),mix(vec3(.05,.12,.17),mix(vec3(.30,.05,.04),vec3(.05,.22,.16),step(.5,hh(floor(lt)+7.))),step(.72,hh(floor(lt)))),smoothstep(.40,.34,dl)); isima=vec3(1.,.74,.42)*uGece*smoothstep(.42,.3,dl)*.9; hi2+=0.; } puruz=mix(.06,.25,uzk); metal=cw?.35:.0; if(cw) c=vec3(.05,.08,.10)*(.7+.6*wid); } } } }
 else if(konut&&v0>.5&&fy>wb-.09&&fy<wb&&abs(fx-mw*.5)<ww*.5+.08&&!blk) c=vec3(.62,.6,.57);
 if(tp==2.&&(kn==1.||kn==2.)&&q.y>ko&&q.y<ko+min(4.2,fh*.8)&&abs(mod(q.x,mw*2.)-mw)<1.9){ c=mix(vec3(.25,.33,.42),vec3(.5),s2)*(.6+.4*step(.12,fract(q.y*4.))); puruz=.5; metal=.4; }
 diffuseColor.rgb=c;
}
`
  );
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    s.vertexShader = s.vertexShader
      .replace('varying vec2 vY;', 'attribute vec4 a4,b4; attribute float b5; varying vec2 vY;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvY=uv; vA=a4; vC=b4; vM=max(1.,b5); { vec3 vv=cameraPosition-(modelMatrix*vec4(position,1.)).xyz; vec3 t=vec3(-normal.z,0.,normal.x); vTg=vec3(dot(vv,t),vv.y,dot(vv,normal)); }`
      );
  };
  return m;
};
export const uzakMalzeme = () =>
  yama(
    new T.MeshStandardMaterial({ roughness: 0.9, flatShading: true }),
    ['varying vec2 vK;', ''],
    `
vec2 kr=(vDp.xz-uBol.xy)/512.; if(texture2D(uKaroVar,(floor(kr)+.5)/uKaroN).r>.5) discard; float sd=vK.x; vec3 fn=normalize(cross(dFdx(vDp),dFdy(vDp))); vec3 pal=mix(vec3(.62,.57,.48),vec3(.7,.68,.64),fract(sd*7.7)); pal=mix(pal,vec3(.6,.47,.38),step(.7,fract(sd*3.3)));
if(fn.y>.7){ pal=mix(vec3(.42,.2,.13),vec3(.4,.39,.37),step(.55,fract(sd*7.13))); } else { vec2 q=vec2(dot(vDp.xz,vec2(-fn.z,fn.x)),vDp.y); vec2 f=fract(q/vec2(3.1,3.)); float ps=step(.28,f.x)*step(f.x,.74)*step(.3,f.y)*step(f.y,.78); float g=smoothstep(2.4,.5,fwidth(q.y)); pal*=1.-.45*mix(.22,ps,g); vec2 id=floor(q/vec2(3.1,3.)); isima=vec3(1.,.72,.42)*uGece*step(hh(id+sd*91.),.3)*mix(.22,ps,g)*.55; }
diffuseColor.rgb=pal;`,
    'uniform sampler2D uKaroVar; uniform vec2 uKaroN;'
  );
export const uzakVs = m => {
  const f = m.onBeforeCompile;
  m.onBeforeCompile = s => {
    f(s);
    s.vertexShader = s.vertexShader
      .replace('varying vec2 vK;', 'attribute vec2 aK; varying vec2 vK;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=aK;');
  };
  return m;
};
