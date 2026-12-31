// ISTANBUL LIFE — ana döngü ve sistemlerin birleştiği yer
import * as T from '../vendor/three/three.module.js';
import { dokuYukle, U } from './malzeme.js';
import { Gokyuzu, HAVA } from './gokyuzu.js';
import { Post } from './post.js';
import { Dunya } from './dunya.js';
import { Filo, Tasit } from './filo.js';
import { Insanlar } from './insan.js';
import { Trafik } from './trafik.js';
import { Yayalar, SOZ, sec } from './yaya.js';
import { Polis, rota } from './polis.js';
import { Oyuncu } from './oyuncu.js';
import { HavaArac } from './ucak.js';
import { Girdi } from './girdi.js';
import { Ses } from './ses.js';
import { Arayuz, tl } from './arayuz.js';
import { Ekonomi } from './ekonomi.js';
import { Ic, icTuru } from './ic.js';
import { Mekan } from './mekan.js';
import { YERLER, enboy } from './yerler.js';
import { zeminResmi } from './harita.js';
import { oturt } from './fizik.js';
const $ = s => document.querySelector(s),
  S = (x, a, b) => (x < a ? a : x > b ? b : x);
const KAL = {
  // kalite düzeyleri
  dusuk: {
    karo: 260,
    ayrinti: 90,
    uzak: 1500,
    bitki: 0.4,
    agac: 34,
    esya: 150,
    golge: 1024,
    golgeR: 45,
    trafik: 18,
    yaya: 16,
    yayaR: 60,
    trafikR: 200,
    parkR: 70,
    tasitUzak: 220,
    tasitYakin: 28,
    insanUzak: 80,
    insanYakin: 7,
    doku: 512,
    ornek: 0,
    coz: 0.75,
    ao: false,
    bloom: true,
    lamba: 30
  },
  orta: {
    karo: 380,
    ayrinti: 140,
    uzak: 2300,
    bitki: 0.7,
    agac: 50,
    esya: 210,
    golge: 2048,
    golgeR: 60,
    trafik: 30,
    yaya: 30,
    yayaR: 80,
    trafikR: 240,
    parkR: 95,
    tasitUzak: 290,
    tasitYakin: 42,
    insanUzak: 110,
    insanYakin: 11,
    doku: 1024,
    ornek: 0,
    coz: 0.9,
    ao: true,
    bloom: true,
    lamba: 60
  },
  yuksek: {
    karo: 520,
    ayrinti: 200,
    uzak: 3400,
    bitki: 1,
    agac: 70,
    esya: 270,
    golge: 2048,
    golgeR: 75,
    trafik: 44,
    yaya: 46,
    yayaR: 95,
    trafikR: 280,
    parkR: 125,
    tasitUzak: 360,
    tasitYakin: 55,
    insanUzak: 135,
    insanYakin: 16,
    doku: 1024,
    ornek: 4,
    coz: 1,
    ao: true,
    bloom: true,
    lamba: 90
  },
  cok: {
    karo: 760,
    ayrinti: 270,
    uzak: 5200,
    bitki: 1,
    agac: 95,
    esya: 340,
    golge: 4096,
    golgeR: 95,
    trafik: 60,
    yaya: 64,
    yayaR: 110,
    trafikR: 340,
    parkR: 160,
    tasitUzak: 460,
    tasitYakin: 75,
    insanUzak: 170,
    insanYakin: 22,
    doku: 1024,
    ornek: 4,
    coz: 1,
    ao: true,
    bloom: true,
    lamba: 130
  }
};
const Q = new URLSearchParams(location.search);
class Oyun {
  constructor() {
    this.basladi = false;
    this.dur = false;
    this.icte = false;
    this.hava = [];
    this.isaret = [];
    this.rota = null;
    this.fps = 60;
    this.otoK = 1;
    this._xz = new Map();
    this.kalabalik = 1;
  }
  async kur() {
    const c = $('#tuval');
    let r;
    try {
      r = this.r = new T.WebGLRenderer({ canvas: c, antialias: false, powerPreference: 'high-performance', stencil: false });
      if (!r.capabilities.isWebGL2) throw 0;
    } catch {
      return this.hata(
        'Tarayıcın WebGL 2 desteklemiyor ya da donanım hızlandırma kapalı. Güncel bir Chrome, Edge, Safari veya Firefox ile dene; tarayıcı ayarlarından donanım hızlandırmayı aç.'
      );
    }
    c.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      this.hata('Ekran kartı belleği doldu. Sayfayı yenile ve grafik kalitesini düşür.');
    });
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    r.toneMapping = T.NoToneMapping;
    r.info.autoReset = false;
    const mob = matchMedia('(pointer: coarse)').matches;
    let ay = {};
    try {
      ay = JSON.parse(localStorage.getItem('istanbul-life-ayar') || '{}');
    } catch {}
    const kal = Q.get('k') || ay.kalite || (mob ? 'dusuk' : 'yuksek');
    this.ayar = {
      ses: 0.8,
      konusma: true,
      hass: 1,
      otomatik: true,
      fov: 62,
      akis: 1,
      hava: 'oto',
      trafikY: 1,
      yayaY: 1,
      dof: false,
      oto: true,
      ...KAL[kal],
      kalite: kal,
      ...ay
    };
    Object.assign(this.ayar, Object.fromEntries(Object.entries(KAL[kal]).filter(([k]) => !['coz', 'ao', 'bloom'].includes(k))));
    this.yaz('Dokular yükleniyor', 0.06);
    const s = (this.sahne = new T.Scene());
    this.kam = new T.PerspectiveCamera(62, 1, 0.12, 16000);
    await dokuYukle(new URL('../assets/doku/', import.meta.url).href);
    const a = this.ayar;
    const g = (this.g = new Gokyuzu(r, s, a.golge));
    g.golgeYari = a.golgeR;
    g.hiz = 60;
    g.akis = a.akis;
    g.saat = +(Q.get('s') || 9.5);
    this.p = new Post(r);
    Object.assign(this.p.a, { ao: a.ao, bloom: a.bloom, dof: true, ornek: a.ornek });
    this.girdi = new Girdi(c);
    this.girdi.hass = a.hass;
    this.ses = new Ses(a);
    this.dis = this.d = new Dunya(r, s, a);
    this.d.hizli = true;
    this.filo = new Filo(s, a);
    this.insan = new Insanlar(s, a);
    this.yaz('İnsanlar hazırlanıyor', 0.14);
    await this.insan.yukle(undefined, q => this.yaz('İnsanlar hazırlanıyor', 0.14 + q * 0.3));
    this.oy = new Oyuncu(this);
    this.oy.kur();
    this.trafik = new Trafik(this.dis, this.filo, a);
    this.yaya = new Yayalar(this.dis, this.insan, this.trafik, a);
    this.trafik.yogun = a.trafikY;
    this.yaya.yogun = a.yayaY;
    this.polis = new Polis(this);
    this.mekan = new Mekan(this);
    this.ic = new Ic(this);
    this.eko = new Ekonomi(this);
    this.ui = new Arayuz(this);
    this.dis.yeniKaro = k => {
      this.trafik.karo(k);
      this.mekan.karo?.(k);
    };
    this.dis.karoGitti = k => this.trafik.karoGit(k);
    this.trafik.korna = t => this.ses.korna(t);
    this.yaya.balon = (k, y) => this.ui.balon(k, y);
    this.yaya.olay = (o, k, v) => {
      if (o === 'carpti') {
        this.ses.carpma(0.5);
        this.polis.suc('carpma', k.x, k.z);
        if (this.oy.F) for (const i of [0, 2]) this.oy.F.v[i] *= 0.9;
      }
      if (o === 'vurdu') {
        this.oy.hasarAl(6 + Math.random() * 6, 'kavga');
        this.oy.sars = 0.5;
      }
    };
    this.tuslar();
    addEventListener('resize', () => this.boyut());
    this.boyut();
    await this.bolgeAc(Q.get('b') || 'anadolu');
    const p = Q.get('x') ? [+Q.get('x'), +Q.get('z')] : [0, 0];
    this.yerlesim(p[0], p[1]);
    await this.bekle();
    this.son = performance.now();
    r.setAnimationLoop(t => this.dongu(t));
    this.yaz('Hazır', 1);
    $('#yukle').classList.add('bitti');
    setTimeout(() => $('#yukle').remove(), 700);
    if (Q.has('oyna')) {
      this.basla(true);
    } else this.ui.menu();
    window.oyun = this;
    this.hazirMi = true;
    document.title = 'ISTANBUL LIFE';
  }
  yaz(s, o) {
    const y = $('#yk-yazi');
    if (y) {
      y.textContent = s;
      if (o != null) $('#yk-dolu').style.width = o * 100 + '%';
    }
  }
  hata(s) {
    const y = $('#yukle');
    if (y) {
      y.classList.remove('bitti');
      this.yaz(s, 1);
    } else {
      const d = document.createElement('div');
      d.id = 'yukle';
      d.innerHTML = '<div class="yk-ic"><h1>ISTANBUL<b>LIFE</b></h1><p></p></div>';
      d.querySelector('p').textContent = s;
      document.body.append(d);
    }
  }
  ayarYaz() {
    const { ses, konusma, hass, otomatik, fov, akis, hava, trafikY, yayaY, dof, oto, kalite, coz, ao, bloom, fps } = this.ayar;
    try {
      localStorage.setItem(
        'istanbul-life-ayar',
        JSON.stringify({ ses, konusma, hass, otomatik, fov, akis, hava, trafikY, yayaY, dof, oto, kalite, coz, ao, bloom, fps })
      );
    } catch {}
  }
  kalite(k) {
    const a = this.ayar;
    Object.assign(a, KAL[k]);
    a.kalite = k;
    Object.assign(this.p.a, { ao: a.ao, bloom: a.bloom, ornek: a.ornek });
    this.g.golgeYari = a.golgeR;
    const L = this.g.isik.shadow;
    L.mapSize.set(a.golge, a.golge);
    L.map?.dispose();
    L.map = null;
    this.dis._sn = 0;
    this.otoK = 1;
    this.boyut();
    this.ayarYaz();
  }
  boyut() {
    const w = innerWidth,
      h = innerHeight,
      o = Math.min(2, devicePixelRatio || 1) * this.ayar.coz * this.otoK * (this.ayar.kalite === 'cok' ? 1 : Math.min(1, 1.5 / Math.min(2, devicePixelRatio || 1))),
      W = Math.max(320, (w * o) | 0),
      H = Math.max(180, (h * o) | 0);
    this.r.setSize(W, H, false);
    this.p.boyut(W, H);
    this.kam.aspect = w / h;
    this.kam.updateProjectionMatrix();
  }
  // --- bölge ve ışınlanma
  yerXZ(y) {
    if (y.m) return y.m;
    const k = y.ad;
    let r = this._xz.get(k);
    if (!r) {
      if (y.yer) {
        const B = this.dis.B,
          n = y.yer.toLocaleLowerCase('tr'),
          a = B.y.m.adlar.findIndex(q => q && q.toLocaleLowerCase('tr').includes(n));
        const e = a < 0 ? -1 : B.y.ad.indexOf(a);
        const p = e < 0 ? { x: 0, z: 0 } : B.konum(e, B.uz[e] / 2, {});
        r = [p.x, p.z];
      } else r = enboy(this.dis.B, y.a, y.b);
      this._xz.set(k, r);
    }
    return r;
  }
  async bolgeAc(ad) {
    this.bolge = ad;
    this.trafik.temizle();
    this.yaya.temizle();
    this.polis.temizle();
    this.mekan.temizle();
    for (const h of this.hava) h.sil();
    this.hava = [];
    this._xz.clear();
    this.rota = null;
    this.isaret = [];
    const B = await this.dis.bolge(ad, s => this.yaz(s + '…', 0.5));
    this.zeminR = zeminResmi(B);
    this.mekan.bolge(B);
    this.trafik._ilk = false;
  }
  async bekle(sn = 40) {
    const t = performance.now();
    this.dis.hizli = true;
    this.dis._sn = 0;
    return new Promise(r => {
      const f = () => {
        this.dis.guncelle(this.oy.x, this.oy.z, this.oy.y);
        const n = this.dis.bek.size;
        this.yaz(`Sokaklar kuruluyor (${this.dis.k.size} parça)`, 0.6 + 0.36 / (1 + n * 0.12));
        if ((this.dis.hazir(this.oy.x, this.oy.z) && n < 6) || performance.now() - t > sn * 1000) {
          this.dis.hizli = false;
          this.mekan.guncelle(0.01, true);
          r();
        } else setTimeout(f, 30);
      };
      f();
    });
  }
  yerlesim(x, z, ad) {
    const B = this.dis.B;
    if (ad?.yon !== undefined) return this.oy.koy(x, z, ad.yon);
    x = S(x, B.x0 + 30, B.x0 + B.w - 30);
    z = S(z, B.z0 + 30, B.z0 + B.hh - 30);
    const k = B.yakin(x, z, 220, e => B.y.s[e] >= 2 && B.y.s[e] <= 9 && !(B.y.f[e] & 16));
    let yon = 0;
    if (k) {
      yon = Math.atan2(x - k.x, z - k.z);
      if (k.d > (ad?.yer_ ? 0 : 14) || true) {
        const w = B.y.w[k.e] / 10,
          kr = (k.yan > 0 ? B.y.kr[k.e] : B.y.kl[k.e]) / 10,
          off = kr > 0.5 ? w + kr / 2 : Math.max(0.4, w - 0.5),
          s = k.yan > 0 ? 1 : -1;
        if (!ad?.stad && !ad?.acik) {
          x = k.x - k.dz * off * s;
          z = k.z + k.dx * off * s;
        }
        if (k.d < 5) yon = Math.atan2(k.dx, k.dz);
      }
    }
    this.oy.koy(x, z, yon);
  }
  // varışta yolun karşısına geçip hedefe, önü kapalıysa en açık yöne bak
  bakis(hx, hz) {
    const P = this.oy,
      d = this.dis,
      B = d.B,
      ac = (x, z, a, m = 45) => {
        const y = B.h(x, z) + 1.7;
        return d.isin(x, y, z, x + Math.sin(a) * m, y + 2, z + Math.cos(a) * m) * m;
      };
    const k = B.yakin(P.x, P.z, 30, e => B.y.s[e] <= 9);
    let x = P.x,
      z = P.z;
    if (k) {
      const w = B.y.w[k.e] / 10,
        s = k.yan > 0 ? -1 : 1;
      for (const of of [w + 5, w + 1.6, w - 0.6]) {
        const X = k.x - k.dz * of * s,
          Z = k.z + k.dx * of * s;
        if (d.isin(P.x, B.h(P.x, P.z) + 1.4, P.z, X, B.h(X, Z) + 1.4, Z) >= 1 && !d.it(X, Z, 1.6, B.h(X, Z) + 0.3, B.h(X, Z) + 2, {}).vur && B.tur(X, Z) !== 14) {
          x = X;
          z = Z;
          break;
        }
      }
    }
    const t = Math.atan2(hx - x, hz - z);
    let en = t,
      b = -1;
    for (const f of [0, 0.45, -0.45, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.4, -2.4, 3.1]) {
      const p = (ac(x, z, t + f) + ac(x, z, t + f + 0.3) * 0.5 + ac(x, z, t + f - 0.3) * 0.5) * (1 - Math.abs(f) * 0.16) + (!f && ac(x, z, t) > 13 ? 14 : 0);
      if (p > b) {
        b = p;
        en = t + f;
      }
    }
    P.koy(x, z, en);
  }
  async isinla(bolge, y) {
    if (this._is) return;
    this._is = true;
    const o = this;
    this.ui.haritaKapat();
    const bas = !this.basladi;
    await this.karart(1);
    if (this.icte) this.icCik(true);
    if (bolge !== this.bolge) {
      this.yazYukle(y?.ad || '');
      this.r.setAnimationLoop(null);
      this.eko.is && this.eko.isBitir(false);
      await this.bolgeAc(bolge);
      this.r.setAnimationLoop(t => this.dongu(t));
    }
    this.oy.birak();
    this.oy.gec = null;
    if (bas) this.basla(true, true);
    const [x, z] = y ? this.yerXZ(y) : [0, 0];
    this.trafik.temizle();
    this.yaya.temizle();
    this.polis.temizle();
    for (const k of this.dis.k.values()) if (!k.bek) this.trafik.karo(k);
    this.trafik._ilk = false;
    this.yerlesim(x, z, y);
    if (y?.stad) this.mekan.stadGiris?.(x, z);
    if (y?.pist) this.mekan.pistGiris?.(x, z);
    await this.bekle(25);
    if (y && !y.stad && !y.pist && y.yon === undefined) this.bakis(x, z);
    this.oy.y = this.dis.zemin(this.oy.x, this.oy.z);
    this.son = performance.now();
    this.yazYukle(null);
    this._is = false;
    if (y?.ad && this.basladi) this.ui.bildir(y.ad);
    await this.karart(0);
  }
  yazYukle(s) {
    this.yk_?.remove();
    this.yk_ = null;
    if (s !== null) {
      const d = (this.yk_ = document.createElement('div'));
      d.id = 'yukle';
      d.innerHTML = '<div class="yk-ic"><h1>ISTANBUL<b>LIFE</b></h1><p id="yk-yazi"></p><div class="yk-cizgi"><i id="yk-dolu"></i></div></div>';
      document.body.append(d);
      this.yaz(s + ' yükleniyor', 0.3);
    }
  }
  karart(h) {
    this.kr ??= 0;
    return new Promise(r => {
      this.krH = h;
      const t = performance.now();
      const f = () => {
        if (Math.abs(this.kr - h) < 0.03 || performance.now() - t > 900) {
          this.kr = h;
          r();
        } else setTimeout(f, 16);
      };
      f();
    });
  }
  // --- başlat / menü
  basla(yeni, sade) {
    this.ses.baslat();
    if (yeni) this.eko.yeni();
    else if (!this.eko.yukle()) this.eko.yeni();
    this.basladi = true;
    this.dur = false;
    this.oy.can = 100;
    const D = this.eko.D;
    this.oy.k.r1 = [...D.giysi, 0];
    if (D.sac) this.oy.k.r2 = D.sac;
    this.ui.oyunAc();
    this.girdi.acik = true;
    if (sade) return;
    if (!yeni) {
      this.g.saat = D.saat;
      if (D.bolge !== this.bolge || Math.hypot(D.x - this.oy.x, D.z - this.oy.z) > 5) this.isinla(D.bolge, { m: [D.x, D.z] });
    } else {
      this.g.saat = +(Q.get('s') || 9.5);
      this.aracGetir(0, true);
      this.ui.bildir("Sultanbeyli'ye hoş geldin");
      setTimeout(() => this.ui.bildir(this.girdi.dok ? 'Arabana yaklaşıp BİN düğmesine bas' : 'Araban yanında: F ile bin. M haritayı, T telefonu açar'), 2500);
    }
    if (this.ayar.hava !== 'oto') this.g.havaSec(this.ayar.hava, 1);
  }
  anaMenu() {
    this.eko.kaydet();
    if (this.icte) this.icCik(true);
    this.oy.birak();
    this.basladi = false;
    this.dur = false;
    this.girdi.acik = false;
    this.ui.dk?.classList.add('gizli');
    this.ui.menu();
  }
  cik() {
    this.ses.sus(true);
    this.ui.pencere('Oyundan çıkıldı', '<p>İlerlemen bu tarayıcıda saklandı. Sekmeyi kapatabilirsin.</p>', () => this.ses.sus(false));
  }
  fareBirak() {
    if (document.pointerLockElement) document.exitPointerLock?.();
    this.girdi.t.clear();
  }
  tuslar() {
    const g = this.girdi,
      o = this,
      oyn = f => () => {
        if (o.basladi && !o.ui.acik && !o.dur && !o._is) f();
      };
    g.on(
      'KeyF',
      oyn(() => {
        const P = o.oy;
        if (P.gec) return;
        if (P.arac) P.in();
        else {
          if (o.icte) return;
          const t = P.yakinArac();
          if (t) P.bin(t);
        }
      })
    );
    g.on(
      'KeyE',
      oyn(() => {
        if (o.oy.arac?.hava) return;
        o.eylem();
      })
    );
    g.on(
      'Enter',
      oyn(() => o.eylem())
    );
    g.on(
      'KeyG',
      oyn(() => o.oy.vur())
    );
    g.on(
      'KeyR',
      oyn(() => o.oy.vur('tekme'))
    );
    g.f.fare0 = oyn(() => {
      if (!o.oy.arac) o.oy.vur();
    });
    g.on(
      'KeyV',
      oyn(() => {
        const P = o.oy;
        P.kam = P.arac ? (P.kam + 1) % 4 : [2, 2, 3, 0][P.kam];
        P.sert = true;
        P.bos = 9;
        o.ui.bildir(['Takip kamerası', 'Kaput kamerası', P.arac ? 'Araç içi' : 'Birinci şahıs', 'Sinematik 85 mm'][P.kam]);
      })
    );
    g.on(
      'KeyH',
      oyn(() => {
        const t = o.oy.arac;
        if (t && !t.hava) {
          o.ses.kendi = t;
          o.ses.korna(t);
          for (const k of o.yaya.l) if (k.is === 'gecit' && Math.hypot(k.x - t.x, k.z - t.z) < 14) k.v0 = Math.min(2.4, k.v0 * 1.4);
        }
      })
    );
    g.on(
      'KeyL',
      oyn(() => {
        const t = o.oy.arac;
        if (t && !t.hava) {
          t.far = !t.far;
          t.durum[0] = t.far ? 1 : 0;
          o.ses.tik();
        }
      })
    );
    g.on('KeyM', () => {
      if (o.ui.hr.e) o.ui.haritaKapat();
      else if (o.basladi && !o._is) o.ui.haritaAc();
    });
    g.on(['KeyT', 'Tab'], () => {
      if (o.basladi && !o.dur && !o._is) o.ui.telefon();
    });
    g.on(['Escape', 'KeyP'], () => {
      if (o._is) return;
      if (o.ui.hr.e) return o.ui.haritaKapat();
      if (o.ui.pn || o.ui.tl_) return o.ui.kapat();
      if (o.basladi) o.ui.duraklat();
    });
    g.on(
      'Backspace',
      oyn(() => o.oy.F?.duzelt())
    );
    g.on(
      'KeyZ',
      oyn(() => o.vites(-1))
    );
    g.on(
      'KeyX',
      oyn(() => o.vites(1))
    );
    g.birakti = () => {
      if (o.basladi && !o.ui.acik && !o.dur && !o._is && !o._km) o.ui.duraklat();
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        o.ses.sus(true);
        if (o.basladi && !o.ui.acik) o.ui.duraklat();
      } else {
        o.son = performance.now();
        o.ses.sus(false);
      }
    });
  }
  vites(d) {
    const F = this.oy.F;
    if (!F) return;
    if (F.otomatik) {
      this.ui.bildir('Düz vites için Ayarlar > Vites: Düz seç');
      return;
    }
    F.vites = S(F.vites + d, -1, F.or.length);
    F.degis = 0.18;
    this.ses.tik();
  }
  // --- etkileşim
  aday() {
    const P = this.oy,
      x = P.x,
      z = P.z;
    if (P.gec) return null;
    if (P.oturma?.f) return P.oturma;
    if (this.icte) return this.ic.etkilesim(x, z, P.yon);
    if (P.arac) {
      const t = P.arac;
      if (!t.hava && Math.abs(t.hiz) < 1.5) {
        const b = this.mekan.benzin?.(x, z);
        if (b && t.yakit < t.depo - 1) return { yazi: `Depoyu doldur (${tl((t.depo - t.yakit) * 52)})`, f: () => this.yakitAl(t) };
        if (b && t.hasar > 5)
          return {
            yazi: `Aracı tamir ettir (${tl(t.hasar * 90)})`,
            f: () => {
              if (this.eko.ode(t.hasar * 90, 'Tamir')) {
                this.tamir(t);
              }
            }
          };
        if (t.tip === 'otobus' && !this.eko.is) return null;
      }
      return null;
    }
    const i = this.eko.eylem();
    if (i) return i;
    const m = this.mekan.etkilesim(x, z);
    if (m) return m;
    let en = null,
      b = 2.1;
    const K = this.dis.karoAl(x, z);
    for (const [kx, kz] of [
      [0, 0],
      [30, 0],
      [-30, 0],
      [0, 30],
      [0, -30]
    ]) {
      const k = kx || kz ? this.dis.karoAl(x + kx, z + kz) : K;
      if (!k || (k === K && (kx || kz))) continue;
      for (const d of k.dukkan || []) {
        const a = x - d.x,
          c = z - d.z;
        if (Math.abs(a) > 9 || Math.abs(c) > 9) continue;
        const n = a * d.nx + c * d.nz,
          y = Math.abs(a * d.dx + c * d.dz);
        if (n > -0.6 && n < 2.3 && y < Math.min(2.4, d.g / 2 + 0.3) && Math.abs(P.y - d.y) < 2.2) {
          const u = n * 0.5 + y;
          if (u < b) {
            b = u;
            en = { yazi: `Gir: ${d.ad}`, f: () => this.icGir(icTuru(d.tip, d.ad), d.ad, d) };
          }
        }
      }
      if (en) continue;
      for (const y of k.yapi || []) {
        const q = y[5];
        if (!q) continue;
        const u = Math.hypot(x - q[0] - q[2] * 0.6, z - q[1] - q[3] * 0.6);
        if (u < 3.2 && u < b + 1.4) {
          const tur = { 3: 'ofis', 4: 'okul', 5: 'cami', 6: 'hastane', 7: 'avm', 8: 'resmi', 11: 'otel', 12: 'istasyon', 13: 'karakol', 18: 'kuran' }[y[0]];
          if (tur) {
            b = u;
            const ad =
              y[1] ||
              {
                cami: 'Cami',
                okul: 'Okul',
                hastane: 'Hastane',
                avm: 'Alışveriş merkezi',
                resmi: 'Resmî bina',
                otel: 'Otel',
                ofis: 'İş merkezi',
                istasyon: 'İstasyon',
                kuran: "Kur'an kursu",
                karakol: 'Askerî bina'
              }[tur];
            en = { yazi: `Gir: ${ad}`, f: () => this.icGir(/polis|emniyet|karakol/i.test(ad) ? 'karakol' : tur, ad, { x: q[0], z: q[1], nx: q[2], nz: q[3], al: y[4] }) };
          }
        }
      }
      if (!en)
        for (const a of k.apt || []) {
          const u = Math.hypot(x - a[0] - a[2] * 0.5, z - a[1] - a[3] * 0.5);
          if (u < 1.7 && u < b) {
            b = u;
            en = this.aptEylem(a);
          }
        }
    }
    let kn = null,
      kb = 1.9;
    for (const k of this.yaya.l) {
      if (k.gizli || k.is === 'yat' || k.is === 'kac' || k.is === 'kavga') continue;
      const u = Math.hypot(k.x - x, k.z - z);
      if (u < kb && ((k.x - x) * Math.sin(P.yon) + (k.z - z) * Math.cos(P.yon)) / (u || 1) > 0.4) {
        kb = u;
        kn = k;
      }
    }
    if (kn && (!en || kb < b)) return { yazi: 'Konuş', f: () => this.konus(kn) };
    return en;
  }
  aptEylem(a) {
    const D = this.eko.D,
      e = D.evler.find(q => q.id === a[7] && q.bolge === this.bolge);
    if (e) return { yazi: 'Evine gir', f: () => this.icGir('ev', e.ad, { x: a[0], z: a[1], nx: a[2], nz: a[3], ev: e }) };
    return { yazi: 'Daire ilanına bak', f: () => this.evIlan(a) };
  }
  evIlan(a) {
    const [f, k] = this.eko.evFiyat(a[6], a[5]),
      n = this.dis.B.yakin(a[0], a[1], 60, e => !!this.dis.B.yolAdi(e)),
      ad = `${n ? this.dis.B.yolAdi(n.e) : 'Apartman'} dairesi`;
    const al = (fy, kira) => {
      if (this.eko.ode(fy, kira ? 'İlk hafta kirası' : 'Daire satın alındı')) {
        this.eko.D.evler.push({ id: a[7], bolge: this.bolge, x: a[0] + a[2], z: a[1] + a[3], ad, kira, fiyat: k, gun: this.eko.D.gun });
        this.eko.kaydet();
        this.ui.kapat();
        this.ui.bildir('Anahtar senin. Kapıda E ile gir', 'iyi');
      }
    };
    this.ui.pencere(
      ad,
      this.ui.satirlar([
        { ad: `Satın al: ${tl(f)}`, alt: `${Math.min(160, Math.round(55 + a[6] * 0.18))} m², ${a[5]} katlı bina`, dg: 'Satın al', f: () => al(f, false) },
        { ad: `Kirala: haftalık ${tl(k)}`, alt: 'Kira her 7 oyun gününde hesabından çekilir', dg: 'Kirala', ikincil: 1, f: () => al(k, true) }
      ])
    );
  }
  konus(k) {
    const P = this.oy;
    k.yon = Math.atan2(P.x - k.x, P.z - k.z);
    P.yon = Math.atan2(k.x - P.x, k.z - P.z);
    if (k.is === 'yuru') {
      k.is = 'bekle';
      k.donus = 'yuru';
    }
    k.sure = 5;
    k.poz = 'konus';
    k.ek = null;
    const n = (k.kn = (k.kn || 0) + 1);
    this.ui.balon(k, n === 1 ? sec(SOZ.selam) : sec(SOZ.sohbet));
    if (n > 4) {
      this.ui.balon(k, 'İşim var, görüşürüz');
      k.sure = 0.5;
    }
  }
  eylem() {
    const a = this.aday();
    if (a) {
      this.ses.tik();
      a.f();
    } else if (!this.oy.arac && !this.icte && !this.oy.gec) {
      const t = this.oy.yakinArac();
      if (t) this.oy.bin(t);
    }
  }
  yakitAl(t) {
    const L = t.depo - t.yakit,
      f = Math.min(L * 52, this.eko.D.para);
    if (f < 52) return this.eko.ode(52);
    this.eko.ekle(-Math.round(f), 'Yakıt');
    t.yakit += f / 52;
  }
  tamir(t) {
    t.hasar = 0;
    if (t.ozel) {
      const g = this.filo.g.get(t.no + 'o');
      if (g) {
        for (const q of [g.y, g.u]) {
          this.sahne.remove(q.h, q.c);
          q.h.geometry.dispose();
        }
        this.filo.g.delete(t.no + 'o');
      }
      t.ozel = false;
    }
    this.ui.bildir('Araç yenilendi', 'iyi');
  }
  kisiler() {
    return this.icte ? this.ic.kisi : [...this.yaya.l, ...this.polis.m, ...this.mekan.kisi];
  }
  engeller() {
    return this.icte ? [] : this.mekan.engeller();
  }
  suda(x, z) {
    if (this.icte) return 0;
    const h = this.dis.B.h(x, z);
    if (h < -1 && this.oy.y < 1) return 0.05;
    return 0;
  }
  vurdum(k, h, nx, nz, it) {
    this.yaya.vur(k, h, nx, nz, it, true);
    if (k.can <= 0) this.ui.bildir('Yere serdin');
    this.polis.suc(k.gorevli ? 'polis' : 'darp', this.oy.x, this.oy.z);
    if (k.is === 'sersem' && k.gorevli !== true && k.ofke) k.sure = 0.5;
  }
  kaza(g, t) {
    if (g > 4 && t?.mod !== 'park') this.polis.suc(['polis', 'yunus', 'ozelharekat', 'jandarma'].includes(t?.tip) ? 'polis' : 'kaza', this.oy.x, this.oy.z);
    if (g > 3 && t?.surucu) this.surucuSoyle(t);
  }
  surucuSoyle(t) {
    const k = { x: t.x, y: t.y, z: t.z, tip: 'erkek1', bas: [t.x, t.y + 1.6, t.z] };
    this.ui.balon(k, sec(['Kör müsün kardeşim!', 'Aracımı mahvettin!', 'Tutanak tutacağız!', 'Ne yapıyorsun ya!']));
  }
  surucuIndir(t) {
    const [x, z] = t.dunya(t.m.W / 2 + 0.9, t.m.otur[2]),
      k = this.yaya.kisi(x, z);
    k.yon = t.yon;
    k.y = t.y;
    if (Math.random() < 0.35 && !['kadin1', 'kadin2', 'kadin3', 'teyze', 'dede'].includes(k.tip)) {
      k.is = 'kavga';
      k.sure = 25;
      k.poz = 'gard';
      this.ui.balon(k, 'Arabamdan in lan!');
    } else {
      k.is = 'kac';
      k.sure = 12;
      this.ui.balon(k, 'Hırsız var! Arabam!');
    }
  }
  polisHeli(x, z) {
    const h = new HavaArac('polisheli', this.filo, this.sahne, x, this.dis.B.h(x, z) + 70, z, 0);
    h.gizli = true;
    return h;
  }
  async tutuklandi() {
    if (this._tt) return;
    this._tt = true;
    this.ui.buyuk('Tutuklandın', 'Karakola götürülüyorsun', 3.2);
    this.dur = false;
    await this.karart(1);
    const c = Math.min(this.eko.D.para, 1500 + this.polis.seviye * 2500);
    this.oy.birak();
    this.polis.temizle();
    const L = this.dis.B.yer.polis || [];
    let en = null,
      b = 1e12;
    for (const p of L) {
      const X = p.x ?? p[1],
        Z = p.z ?? p[2];
      if (typeof X !== 'number') continue;
      const u = (X - this.oy.x) ** 2 + (Z - this.oy.z) ** 2;
      if (u < b) {
        b = u;
        en = [X, Z];
      }
    }
    if (en) this.yerlesim(en[0], en[1]);
    this.trafik._ilk = this.yaya._ilk = false;
    await this.bekle(15);
    this.oy.y = this.dis.zemin(this.oy.x, this.oy.z);
    this.g.saat = (this.g.saat + 4) % 24;
    if (c > 0) this.eko.ekle(-c, 'Para cezası');
    this.eko.is && this.eko.isBitir(false);
    this.son = performance.now();
    await this.karart(0);
    this._tt = false;
  }
  async oldu() {
    if (this._tt) return;
    this._tt = true;
    this.oy.k.poz = 'yat';
    this.ui.buyuk('Bayıldın', 'Ambulans seni hastaneye götürüyor', 3.4);
    await new Promise(r => setTimeout(r, 1200));
    await this.karart(1);
    if (this.icte) this.icCik(true);
    this.oy.birak();
    this.polis.temizle();
    let en = null,
      b = 1e12;
    for (const p of this.dis.B.yer.ozel)
      if (p[0] === 6) {
        const u = (p[2] - this.oy.x) ** 2 + (p[3] - this.oy.z) ** 2;
        if (u < b) {
          b = u;
          en = p;
        }
      }
    if (en) this.yerlesim(en[2], en[3]);
    this.trafik._ilk = this.yaya._ilk = false;
    await this.bekle(15);
    this.oy.y = this.dis.zemin(this.oy.x, this.oy.z);
    this.oy.can = 100;
    const c = Math.min(this.eko.D.para, 2200);
    if (c > 0) this.eko.ekle(-c, 'Hastane masrafı');
    this.eko.D.tok = Math.max(40, this.eko.D.tok);
    this.son = performance.now();
    await this.karart(0);
    this._tt = false;
  }
  // --- iç mekân
  async icGir(tur, ad, d) {
    if (this._km) return;
    this._km = true;
    const P = this.oy;
    this.donus = { x: P.x, z: P.z, y: P.y, yon: d ? Math.atan2(d.nx, d.nz) : P.yon + Math.PI };
    this.ses.kapi();
    await this.karart(1);
    try {
      await this.ic.ac(tur, ad, d || {});
      this.icte = true;
      this.d = this.ic.dunya;
      this.insan.alan = 'ic';
      this.insan.tasi(this.ic.sahne);
      const b = this.ic.bas;
      P.koy(b[0], b[1], b[2], 0);
      P.k.alan = 'ic';
      P.kam = P.kam === 2 ? 2 : 0;
    } catch (e) {
      console.error('iç mekân', e);
      this.ui.bildir('Burası şu anda kapalı');
      this.icte = false;
    }
    this.son = performance.now();
    await this.karart(0);
    this._km = false;
  }
  async icCik(hemen) {
    if (!this.icte || (this._km && !hemen)) return;
    if (!hemen) {
      this._km = true;
      this.ses.kapi();
      await this.karart(1);
    }
    this.ic.kapat();
    this.icte = false;
    this.d = this.dis;
    this.insan.alan = undefined;
    this.insan.tasi(this.sahne);
    const q = this.donus;
    this.oy.k.alan = undefined;
    this.oy.koy(q.x, q.z, q.yon, q.y);
    if (!hemen) {
      this.son = performance.now();
      await this.karart(0);
      this._km = false;
    }
  }
  // --- araç yerleştirme
  aracKoy(tip, o = {}) {
    const P = this.oy,
      B = this.dis.B,
      k = B.yakin(P.x, P.z, 160, e => B.y.s[e] >= 2 && B.y.s[e] <= 8 && !(B.y.f[e] & 16) && B.uz[e] > 12);
    if (!k) {
      this.ui.bildir('Yakında araç getirecek yol yok');
      return null;
    }
    const t = new Tasit(tip, o);
    let s = k.s,
      ok = null;
    for (const d of [6, -6, 11, -11, 16, -16, 22, 0]) {
      const u = S(s + d, 4, B.uz[k.e] - 4),
        p = B.konum(k.e, u, {}),
        w = Math.max(0, B.y.w[k.e] / 10 - t.m.W / 2 - 0.25),
        x = p.x - p.dz * w,
        z = p.z + p.dx * w;
      if (this.filo.l.some(q => Math.hypot(q.x - x, q.z - z) < (q.m.L + t.m.L) / 2 + 0.4) || Math.hypot(x - P.x, z - P.z) < 2.4) continue;
      if (this.dis.it(x, z, t.m.W / 2, p.y + 0.2, p.y + 1.5, {}).vur) continue;
      ok = [x, z, p];
      break;
    }
    if (!ok) {
      const p = B.konum(k.e, s, {});
      ok = [p.x, p.z, p];
    }
    t.x = ok[0];
    t.z = ok[1];
    t.y = ok[2].y + 0.06;
    t.yon = Math.atan2(ok[2].dx, ok[2].dz);
    t.mod = 'garaj';
    t.sahip = true;
    oturt(t, this.dis);
    this.filo.ekle(t);
    return t;
  }
  aracGetir(i, sus) {
    const a = this.eko.D.arac[i];
    if (!a) return;
    if (a.t && !a.t.silindi) {
      if (this.oy.arac === a.t) return;
      this.filo.sil(a.t);
    }
    const t = this.aracKoy(a.tip, { boya: a.boya, plaka: a.plaka, yakit: a.yakit, hasar: 0 });
    if (t) {
      a.t = t;
      if (!sus) this.ui.bildir(`${a.ad} getirildi`);
    }
    return t;
  }
  taksiCagir() {
    if (this.icte) return this.ui.bildir('Önce dışarı çık');
    this.ui.haritaAc();
    this.ui.bildir('Haritadan gideceğin yeri seç, taksi seni götürsün');
  }
  rotaKur(x, z, ad, sus) {
    const B = this.dis.B,
      P = this.oy,
      a = B.yakin(P.x, P.z, 250, e => B.y.s[e] <= 8),
      b = B.yakin(x, z, 250, e => B.y.s[e] <= 9);
    if (!a || !b) {
      if (!sus) this.ui.bildir('Buraya yol bulunamadı');
      return;
    }
    const p = rota(B, a, b, 90000, true, !!P.arac) || rota(B, a, b, 120000, true);
    this.rota = p ? { p: [...p, [x, z]], x, z } : null;
    if (!sus) {
      this.isaret = [[x, z, '#d8372a']];
      this.ui.bildir(p ? `Rota hazır${ad ? ': ' + ad : ''}` : 'Buraya yol bulunamadı');
    }
  }
  rotaGun(dt) {
    const R = this.rota;
    if (!R || (this._rt = (this._rt || 0) - dt) > 0) return;
    this._rt = 0.5;
    const P = this.oy;
    let en = 0,
      b = 1e9;
    for (let i = 0; i < Math.min(R.p.length, 60); i++) {
      const u = Math.hypot(R.p[i][0] - P.x, R.p[i][1] - P.z);
      if (u < b) {
        b = u;
        en = i;
      }
    }
    if (en > 0) R.p.splice(0, en);
    const s = Math.hypot(R.x - P.x, R.z - P.z);
    if (s < 14) {
      this.rota = null;
      if (!this.eko.is) {
        this.isaret = [];
        this.ui.bildir('Hedefe vardın', 'iyi');
      }
      return;
    }
    if (b > 90 && (this._ry = (this._ry || 0) - 0.5) < 0) {
      this._ry = 5;
      this.rotaKur(R.x, R.z, '', true);
    }
  }
  // --- döngü
  dongu(t) {
    let dt = Math.min(0.05, (t - this.son) / 1000 || 0.016);
    const gdt = (t - this.son) / 1000;
    this.son = t;
    if (gdt > 0) this.fps += (1 / Math.max(0.001, gdt) - this.fps) * 0.04;
    if (this._is) {
      this.kr += Math.sign(this.krH - this.kr) * Math.min(Math.abs(this.krH - this.kr), dt * 4);
      if (this.kr > 0.97) {
        this.ciz(0);
        return;
      }
    }
    if (this.krH !== undefined) this.kr += Math.sign(this.krH - this.kr) * Math.min(Math.abs(this.krH - this.kr), dt * 3.4);
    const o = this,
      P = this.oy,
      a = P.arac,
      d = this.dis;
    const oyn = this.basladi && !this.dur;
    if (!this.basladi) this.tanitim(dt);
    else if (oyn) {
      const ui = this.ui.pn || this.ui.tl_;
      const v = this.girdi.oku(dt, P.hizi);
      if (ui || this._tt) {
        for (const k in v) v[k] = 0;
        if (a && !a.hava) v.fren = Math.abs(a.hiz) > 1 ? 1 : 0;
      }
      if (this.girdi.d.kosK && !a) v.kos = 1;
      const f = this.girdi.fare();
      P.guncelle(dt, v, ui ? [0, 0, 0] : f);
      if (P.tasi) {
        P.k.poz = P.hizi > 0.3 ? 'tasi' : 'tasi';
        P.k.ek = ['tugla'];
        if (P.hizi < 0.3) P.k.faz = 0;
      }
      this.ui.ipucu(
        (this._ad = this.adayGun(dt))?.yazi ||
          (!a && !this.icte && !P.gec && (this._ya = P.yakinArac()) ? (this._ya.sahip ? 'Aracına bin' : `Bin: ${this._ya.m.ad}`) : null),
        this._ad ? 'E' : 'F'
      );
    }
    if (!this.dur) {
      const od = P.odak();
      if (!this.icte) {
        if (!this.basladi) {
          od.x = this.kam.position.x;
          od.z = this.kam.position.z;
          od.arac = true;
        }
        this.trafik.saatY = S(Math.min((this.g.saat - 4) / 3, (25 - this.g.saat) / 4), 0.22, 1);
        this.yaya.yogunS = this.trafik.saatY;
        this.trafik.guncelle(dt, od);
        this.yaya.guncelle(dt, od);
        this.mekan.guncelle(dt);
        if (this.basladi) this.polis.guncelle(dt, { ...od, F: P.F });
        for (const h of this.hava) if (h !== a) h.bosta(dt, d);
      } else {
        this.ic.guncelle(dt);
        this.polis.guncelle(dt, od);
      }
      if (this.basladi) {
        this.eko.guncelle(dt);
        this.rotaGun(dt);
        this.zaman(dt);
      }
    }
    this.g.guncelle(this.dur ? 0 : dt, this.kam, this.icte ? P.kp : this.golgeOdak());
    if (!this.icte) {
      const q = this.basladi ? P : this.kam.position,
        h = P.hizi,
        irt = this.basladi ? P.y - d.B.h(P.x, P.z) : 0;
      d.guncelle(q.x, q.z, this.kam.position.y, h > 4 ? (P.vx / h) * Math.min(1.6, h / 20) : 0, h > 4 ? (P.vz / h) * Math.min(1.6, h / 20) : 0, Math.max(0, irt));
      d.esya.isikRenk((v, e, y) => this.trafik.isik(v, e, y));
    }
    this.frustum();
    const fr = this._fr;
    this.suruculer();
    this.filo.guncelle(this.dur ? 0 : dt, this.kam, fr, P.kam === 2 ? a : null);
    this.insan.guncelle(this.dur ? 0 : dt, this.kam, fr);
    this.ses.guncelle(dt, this);
    if (this.basladi) this.ui.guncelle(dt);
    this.ciz(dt);
    this.otoCoz(gdt);
  }
  adayGun(dt) {
    if ((this._at = (this._at || 0) - dt) < 0) {
      this._at = 0.12;
      this._as = this.ui.pn || this.ui.tl_ ? null : this.aday();
    }
    return this._as;
  }
  golgeOdak() {
    const v = (this._go ||= new T.Vector3()),
      f = (this._gf ||= new T.Vector3());
    this.kam.getWorldDirection(f);
    f.y = 0;
    f.normalize();
    const P = this.basladi ? this.oy : this.kam.position;
    return v.set(P.x + f.x * this.g.golgeYari * 0.45, this.dis.B.h(P.x, P.z), P.z + f.z * this.g.golgeYari * 0.45);
  }
  frustum() {
    const M = (this._fm ||= new T.Matrix4()),
      F = (this._ff ||= new T.Frustum()),
      s = (this._fs ||= new T.Sphere());
    this.kam.updateMatrixWorld();
    M.multiplyMatrices(this.kam.projectionMatrix, this.kam.matrixWorldInverse);
    F.setFromProjectionMatrix(M);
    this._fr = (x, y, z, r) => {
      s.center.set(x, y, z);
      s.radius = r;
      return F.intersectsSphere(s);
    };
  }
  // yakın araçların içine görünür sürücü yerleştir
  suruculer() {
    const L = (this._sr ||= Array.from({ length: 9 }, (_, i) => {
      const k = this.insan.ekle(['erkek1', 'erkek2', 'kadin1', 'erkek3', 'kadin3', 'dede', 'polis', 'erkek1', 'erkek2'][i], { gizli: true, gec: 99 });
      k.poz = 'sur';
      k.yer = false;
      k.surucu = true;
      return k;
    }));
    let n = 0;
    if (!this.icte) {
      const c = this.kam.position;
      for (const t of this.filo.l) {
        if (n >= 9) break;
        if (!t.surucu || t.mod === 'park' || Math.abs(t.x - c.x) > 26 || Math.abs(t.z - c.z) > 26) continue;
        const pl = ['polis', 'yunus'].includes(t.tip),
          k = pl ? L[6] : L[n === 6 ? 7 : n];
        if (pl && L[6]._k === this.r.info.render.frame) continue;
        if (k._k === this.r.info.render.frame) {
          n++;
          continue;
        }
        const s = Math.sin(t.yon),
          q = Math.cos(t.yon),
          m = t.m.otur;
        k.x = t.x + m[0] * q + m[2] * s;
        k.z = t.z - m[0] * s + m[2] * q;
        k.y = t.y + m[1] - 0.93;
        k.yon = t.yon;
        k.eg = t.eg;
        k.poz = t.m.moto ? 'moto' : 'sur';
        k.faz = (t.dir || 0) * 1.6;
        k.ek = t.m.moto ? ['kask'] : null;
        k.gizli = false;
        k._k = this.r.info.render.frame;
        n++;
      }
    }
    for (const k of L) if (k._k !== this.r.info.render.frame) k.gizli = true;
  }
  zaman(dt) {
    const D = this.eko.D,
      s = this.g.saat;
    if (this._sa !== undefined && s < this._sa - 12) {
      D.gun++;
      for (const e of D.evler) if (e.kira && (D.gun - e.gun) % 7 === 0) this.eko.ekle(-e.fiyat, 'Haftalık kira');
    }
    this._sa = s;
    if (this.ayar.hava === 'oto' && (this._hv = (this._hv ?? 200) - dt) < 0) {
      this._hv = 170 + Math.random() * 260;
      const r = Math.random();
      this.g.havaSec(r < 0.42 ? 'acik' : r < 0.66 ? 'parcali' : r < 0.78 ? 'kapali' : r < 0.9 ? 'yagmur' : r < 0.95 ? 'saganak' : 'sis');
    }
  }
  tanitim(dt) {
    // menü arkasında şehir turu
    const t = (this.mt = (this.mt || 0) + dt * 0.016),
      K = this.kam,
      B = this.dis.B,
      x0 = this.oy.x,
      z0 = this.oy.z,
      a = t * 2.2 + 2.4,
      R = 105,
      x = x0 + Math.sin(a) * R,
      z = z0 + Math.cos(a) * R;
    K.position.set(x, B.h(x, z) + 34, z);
    K.near = 0.3;
    K.fov = 50;
    K.updateProjectionMatrix();
    K.lookAt(x0 - Math.sin(a + 0.7) * 70, B.h(x0, z0) + 9, z0 - Math.cos(a + 0.7) * 70);
    this.oy.k.gizli = true;
  }
  ciz(dt) {
    const g = this.g,
      K = this.kam,
      p = this.p,
      P = this.oy,
      ic = this.icte;
    this.r.info.reset();
    let gu = null;
    const f = (this._cf ||= new T.Vector3());
    if (!ic && g.d.bulut < 0.9 && g.yuk > -2) {
      const dg = K.getWorldDirection(f).dot(g.gunes);
      if (dg > 0.05) {
        const v = (this._cv ||= new T.Vector3()).copy(g.gunes).multiplyScalar(500).add(K.position).project(K);
        gu = (this._cg ||= new T.Vector3()).set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, dg);
      }
    }
    if (!ic && g.gece > 0.02) {
      this.dis.esya.isikYolla(p, K, this.ayar.lamba);
      this.filo.isikYolla(p, K.position, 26);
      this.mekan.isikYolla?.(p, K);
      const a = P.arac;
      if (a && !a.hava && a.far === undefined) {
        a.durum[0] = g.gece > 0.3 ? 1 : 0;
      }
    }
    let dof = 0,
      od = 8;
    if (P.dofO) {
      dof = 1.15;
      od = P.odakU || 8;
    } else if (this.ayar.dof && this.basladi) {
      dof = 0.42;
      od = P.odakU || 6;
    }
    const ck = (this._cc ||= new T.Color()).copy(g.isik.color).multiplyScalar(0.13 * g.u.uIsik.value);
    p.ciz(ic ? this.ic.sahne : this.sahne, K, {
      gece: ic ? 0 : g.gece,
      odak: od,
      dof,
      poz: ic ? this.ic.poz || 1 : g.gece > 0.5 ? 1.95 : 0.82 + g.gece * 2.2,
      t: U.uT.value,
      yag: !ic && this.basladi && (P.arac && P.kam ? 1 : 0) ? g.d.yag : ic ? 0 : g.d.yag * 0.35,
      gunes: gu,
      huRenk: ck,
      hasar: P.kizil || 0,
      kar: this.kr || 0,
      doy: P.can < 25 && this.basladi ? 0.45 : 1
    });
  }
  otoCoz(dt) {
    if (!this.ayar.oto || this.dur || document.hidden) return;
    this._of = (this._of || 0) + 1;
    this._os = (this._os || 0) + dt;
    if (this._os < 2.5) return;
    const f = this._of / this._os;
    this._of = this._os = 0;
    const e = this.otoK;
    if (f < 33) this.otoK = Math.max(0.5, e * 0.86);
    else if (f > 57 && e < 1) this.otoK = Math.min(1, e * 1.07);
    if (Math.abs(e - this.otoK) > 0.01) this.boyut();
  }
}
const o = new Oyun();
o.kur().catch(e => {
  console.error(e);
  o.hata('Oyun açılamadı: ' + (e?.message || e) + '. Sayfayı yenileyip tekrar dene.');
});
