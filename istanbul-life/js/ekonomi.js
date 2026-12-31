// Ekonomi ve yaşam: para, açlık, çanta, araç/ev sahipliği, işler, kayıt
import { YERLER } from './yerler.js';
import { rota } from './polis.js';
import { tl } from './arayuz.js';
const AN = 'istanbul-life-1';
export const ARAC = {
  klasik: 85000,
  motosiklet: 70000,
  hatchback: 210000,
  sedan: 320000,
  panelvan: 260000,
  minibus: 380000,
  suv: 520000,
  kamyonet: 410000,
  luks: 1450000,
  spor: 2300000
};
export const URUN = {
  // market: ad: [fiyat, tokluk, reyon]
  Ekmek: [15, 22, 'Fırın'],
  Simit: [15, 14, 'Fırın'],
  Poğaça: [20, 16, 'Fırın'],
  'Süt 1 L': [42, 14, 'Süt ürünleri'],
  Ayran: [18, 8, 'Süt ürünleri'],
  'Beyaz peynir': [165, 26, 'Süt ürünleri'],
  'Kaşar peyniri': [210, 28, 'Süt ürünleri'],
  Yoğurt: [75, 18, 'Süt ürünleri'],
  Su: [10, 3, 'İçecek'],
  'Meyve suyu': [35, 7, 'İçecek'],
  Gazoz: [30, 5, 'İçecek'],
  'Çay 1 kg': [240, 4, 'Kahvaltılık'],
  Zeytin: [130, 16, 'Kahvaltılık'],
  Bal: [320, 14, 'Kahvaltılık'],
  "Yumurta 10'lu": [68, 24, 'Kahvaltılık'],
  'Domates 1 kg': [45, 12, 'Manav'],
  'Elma 1 kg': [50, 14, 'Manav'],
  'Muz 1 kg': [85, 16, 'Manav'],
  Çikolata: [35, 10, 'Atıştırmalık'],
  Cips: [45, 10, 'Atıştırmalık'],
  Bisküvi: [22, 9, 'Atıştırmalık'],
  Makarna: [28, 20, 'Bakliyat'],
  'Pirinç 1 kg': [85, 24, 'Bakliyat'],
  Deterjan: [185, 0, 'Temizlik'],
  Şampuan: [140, 0, 'Temizlik']
};
const YENI = () => ({
  para: 45000,
  tok: 80,
  canta: { Simit: 1, Su: 1 },
  arac: [{ tip: 'klasik', ad: 'Klasik otomobil', boya: [0.62, 0.1, 0.08], yakit: 32, plaka: 34 }],
  ev: null,
  evler: [],
  hrk: [],
  bolge: 'anadolu',
  x: 0,
  z: 0,
  yon: 0,
  saat: 9.5,
  hava: 'oto',
  gun: 1,
  giysi: [1, 1, 1],
  sac: null,
  kazanc: 0,
  teslim: 0
});
export class Ekonomi {
  constructor(o) {
    this.o = o;
    this.D = YENI();
    this.is = null;
    this._k = 0;
  }
  kayitVar() {
    try {
      return !!localStorage.getItem(AN);
    } catch {
      return false;
    }
  }
  yeni() {
    this.D = YENI();
    this.is = null;
  }
  yukle() {
    try {
      this.D = { ...YENI(), ...JSON.parse(localStorage.getItem(AN)) };
      return true;
    } catch {
      return false;
    }
  }
  kaydet() {
    const o = this.o,
      D = this.D;
    if (!o.basladi) return false;
    const p = o.icte ? o.donus : o.oy;
    Object.assign(D, { bolge: o.bolge, x: p.x, z: p.z, yon: p.yon || 0, saat: o.g.saat });
    for (const a of D.arac)
      if (a.t && !a.t.silindi) {
        a.yakit = a.t.yakit;
        a.hasar = a.t.hasar;
      }
    try {
      localStorage.setItem(
        AN,
        JSON.stringify(D, (k, v) => (k === 't' ? undefined : v))
      );
      return true;
    } catch {
      return false;
    }
  }
  ode(n, ad) {
    if (this.D.para < n) {
      this.o.ui.bildir(`Paran yetmiyor: ${tl(n)} gerekiyor`, 'uyari');
      this.o.ses.olumsuz();
      return false;
    }
    this.ekle(-n, ad);
    return true;
  }
  ekle(n, ad) {
    this.D.para += n;
    if (n > 0) this.D.kazanc += n;
    this.D.hrk.push([ad, n]);
    if (this.D.hrk.length > 30) this.D.hrk.shift();
    this.o.ses.para();
    this.o.ui.bildir(`${ad}: ${n > 0 ? '+' : '−'}${tl(Math.abs(n))}`, 'para_');
  }
  ye(a) {
    const D = this.D;
    if (!(D.canta[a] > 0)) return;
    const u = URUN[a];
    if (!u || !u[1]) {
      this.o.ui.bildir('Bu yenmez');
      return;
    }
    D.canta[a]--;
    this.doy(u[1]);
    this.o.ui.bildir(`${a} yedin`);
  }
  doy(n) {
    this.D.tok = Math.min(100, this.D.tok + n);
    this.o.oy.can = Math.min(100, this.o.oy.can + n * 0.4);
  }
  aracAl(tip, boya, ad) {
    const f = ARAC[tip];
    if (!this.ode(f, `${ad} satın alındı`)) return null;
    const a = { tip, ad, boya, yakit: 40, plaka: (Math.random() * 128) | 0 };
    this.D.arac.push(a);
    this.kaydet();
    return a;
  }
  evListe() {
    const D = this.D,
      L = [];
    for (const e of D.evler)
      L.push({
        ad: e.ad,
        alt: e.kira ? 'Kiralık, haftalık ' + tl(e.fiyat) : 'Senin evin',
        dg: 'Eve git',
        f: () => {
          this.o.ui.kapat();
          this.o.isinla(e.bolge, { m: [e.x, e.z], ad: e.ad });
        }
      });
    if (!L.length) L.push({ ad: 'Henüz evin yok', alt: 'Bir apartmanın kapısına git, E ile bak' });
    return L;
  }
  evFiyat(al, kat) {
    return [Math.round((Math.min(160, 55 + al * 0.18) * 5200) / 1000) * 1000, Math.round((3200 + Math.min(420, al) * 9) / 100) * 100, kat];
  }
  // --- işler
  isListe() {
    return [
      { id: 'kurye', ad: 'Kurye', alt: 'Restorandan paketi al, adrese yetiştir. Hızlı teslimatta bahşiş var' },
      { id: 'taksi', ad: 'Taksi şoförü', alt: 'Bir taksi verilir. Yolcuyu al, gideceği yere bırak' },
      { id: 'otobus', ad: 'İETT otobüs şoförü', alt: 'Otobüsle altı durağa sırayla uğra' },
      { id: 'santiye', ad: 'Şantiyede amelelik', alt: 'En yakın şantiyede tuğla taşı' }
    ];
  }
  isBasla(id) {
    const o = this.o;
    if (o.icte) {
      o.ui.bildir('İşe başlamak için dışarı çık');
      return;
    }
    this.is = { id, ad: this.isListe().find(i => i.id === id).ad, as: 0, yazi: '', n: 0, kz: 0 };
    if (id === 'kurye') this.kuryeYeni();
    if (id === 'taksi') {
      const t = o.aracKoy('taksi');
      if (!t) return this.isBitir(false);
      this.is.t = t;
      this.yolcuYeni();
    }
    if (id === 'otobus') {
      const t = o.aracKoy('otobus');
      if (!t) return this.isBitir(false);
      this.is.t = t;
      this.durakYeni();
    }
    if (id === 'santiye') {
      const s = o.mekan.enYakinSantiye?.(o.oy.x, o.oy.z);
      if (!s) {
        o.ui.bildir('Yakında şantiye yok');
        this.is = null;
        return;
      }
      this.is.s = s;
      this.is.as = 0;
      this.hedef(s.al[0], s.al[1], 'Şantiyeye git, tuğla yığınının yanında E ile yük al');
    }
  }
  hedef(x, z, y, r = 9) {
    const o = this.o,
      i = this.is;
    i.h = { x, z, r };
    i.yazi = y;
    o.isaret = [[x, z, '#2bb3a8']];
    o.rotaKur(x, z, '', true);
  }
  isBitir(ok) {
    const o = this.o,
      i = this.is;
    if (!i) return;
    if (i.yolcu) {
      i.yolcu.sil_ = 1;
    }
    if (i.id === 'santiye') o.oy.tasi = false;
    this.is = null;
    o.isaret = [];
    o.rota = null;
    o.ui.gorev('', '');
    if (!ok) o.ui.bildir('İşi bıraktın');
  }
  noktaBul(rm, rM, suz) {
    const o = this.o,
      B = o.d.B,
      P = o.oy;
    for (let i = 0; i < 80; i++) {
      const a = Math.random() * 6.28,
        r = rm + Math.random() * (rM - rm),
        x = P.x + Math.sin(a) * r,
        z = P.z + Math.cos(a) * r;
      if (!B.icinde(x, z, 60)) continue;
      const k = B.yakin(x, z, 60, e => (suz ? suz(e) : B.y.s[e] >= 3 && B.y.s[e] <= 7 && !(B.y.f[e] & 16) && !!B.yolAdi(e)));
      if (!k) continue;
      const w = B.y.w[k.e] / 10 + 0.9;
      return { x: k.x - k.dz * w, z: k.z + k.dx * w, dx: k.dx, dz: k.dz, ad: B.yolAdi(k.e) };
    }
    return null;
  }
  kuryeYeni() {
    const o = this.o,
      i = this.is;
    const D = [];
    for (const k of o.d.k.values()) for (const d of k.dukkan || []) if ([1, 2, 12, 17].includes(d.tip)) D.push(d);
    const d = D.length ? D[(Math.random() * D.length) | 0] : null;
    i.as = 0;
    if (!d) {
      const n = this.noktaBul(120, 400);
      if (!n) return this.isBitir(false);
      i.dk = { ad: 'Restoran' };
      return this.hedef(n.x, n.z, `Paketi al: ${n.ad}`, 4);
    }
    i.dk = d;
    this.hedef(d.x + d.nx, d.z + d.nz, `Paketi al: ${d.ad}`, 4);
  }
  yolcuYeni() {
    const o = this.o,
      i = this.is,
      n = this.noktaBul(120, 520);
    if (!n) return this.isBitir(false);
    i.as = 0;
    const k = (i.yolcu = o.yaya.kisi(n.x, n.z));
    k.is = 'bekle';
    k.sure = 1e9;
    k.poz = 'selam';
    k.kalici = true;
    k.yon = Math.atan2(n.dz, -n.dx);
    this.hedef(n.x, n.z, `Yolcuyu al: ${n.ad}`, 8);
  }
  durakYeni() {
    const o = this.o,
      i = this.is,
      Y = o.d.B.y,
      L = Array.from(Y.dkx, (x, q) => [x, Y.dkz[q]]);
    let en = null,
      b = 1e9;
    const P = o.oy;
    i.ugr ||= new Set();
    L.forEach((d, q) => {
      const x = d[0] ?? d.x,
        z = d[1] ?? d.z;
      if (typeof x !== 'number' || i.ugr.has(q)) return;
      const u = Math.hypot(x - P.x, z - P.z);
      if (u > 160 && u < b) {
        b = u;
        en = [x, z, q];
      }
    });
    if (!en) return this.isBitir(false);
    i.ugr.add(en[2]);
    this.hedef(en[0], en[1], `Durak ${i.n + 1}/6: durağa yanaş ve dur`, 13);
  }
  guncelle(dt) {
    const o = this.o,
      D = this.D,
      P = o.oy;
    D.tok = Math.max(0, D.tok - dt * 0.045 * (P.hizi > 4 && !P.arac ? 1.8 : 1));
    if (D.tok <= 0 && P.can > 12) P.can -= dt * 0.5;
    if (D.tok < 15 && !this.ac) {
      this.ac = 1;
      o.ui.bildir('Karnın acıktı, bir şeyler ye', 'uyari');
    } else if (D.tok > 30) this.ac = 0;
    if ((this._k += dt) > 45) {
      this._k = 0;
      if (!o.icte) this.kaydet();
    }
    const i = this.is;
    if (!i) return;
    i.kz += dt;
    const h = i.h,
      u = h ? Math.hypot(P.x - h.x, P.z - h.z) : 1e9;
    o.ui.gorev(i.ad, i.yazi + (u < 1e8 ? ` · ${u > 1000 ? (u / 1000).toFixed(1) + ' km' : Math.round(u) + ' m'}` : '') + (i.sn > 0 ? ` · ${Math.ceil(i.sn)} sn` : ''));
    if (i.sn > 0) i.sn -= dt;
    const dur = P.hizi < 1.2;
    if (i.id === 'kurye' && u < h.r + (P.arac ? 5 : 0) && dur) {
      if (i.as === 0) {
        const n = this.noktaBul(250, 1100);
        if (!n) return this.isBitir(false);
        i.as = 1;
        i.uz = Math.hypot(n.x - P.x, n.z - P.z);
        i.sn = 45 + i.uz / 7;
        o.ui.bildir('Paketi aldın');
        o.ses.tik();
        P.canta = true;
        this.hedef(n.x, n.z, `Teslim et: ${n.ad} No: ${(1 + Math.random() * 60) | 0}`, 5);
      } else {
        const p = Math.round(600 + i.uz * 2.2 + (i.sn > 0 ? i.sn * 9 : 0));
        P.canta = false;
        D.teslim++;
        this.ekle(p, i.sn > 0 ? 'Teslimat ve bahşiş' : 'Geç teslimat');
        i.n++;
        this.kuryeYeni();
      }
    }
    if (i.id === 'taksi') {
      if (P.arac !== i.t && i.as === 1 && !P.arac) i.yazi = 'Taksiye geri dön';
      if (i.as === 0 && P.arac === i.t && u < h.r && dur) {
        i.as = 1;
        i.yolcu.sil_ = 1;
        const n = this.noktaBul(500, 2600);
        if (!n) return this.isBitir(false);
        i.uz = Math.hypot(n.x - P.x, n.z - P.z);
        i.hs = i.t.hasar;
        o.ses.kapi();
        o.ui.bildir(`Yolcu: “${n.ad} lütfen”`);
        this.hedef(n.x, n.z, `Yolcuyu bırak: ${n.ad}`, 9);
      } else if (i.as === 1 && P.arac === i.t && u < h.r && dur) {
        const p = Math.round(500 + i.uz * 2.8 - (i.t.hasar - i.hs) * 20);
        this.ekle(Math.max(150, p), 'Taksi ücreti');
        o.ses.kapi();
        i.n++;
        this.yolcuYeni();
      }
    }
    if (i.id === 'otobus' && P.arac === i.t && u < h.r && dur) {
      i.bk = (i.bk || 0) + dt;
      o.ui.ilerleme(Math.min(1, i.bk / 3));
      if (i.bk > 3) {
        i.bk = 0;
        o.ui.ilerleme(null);
        i.n++;
        this.ekle(850, 'Durak seferi');
        if (i.n >= 6) {
          this.ekle(4000, 'Sefer tamamlandı');
          this.isBitir(true);
        } else this.durakYeni();
      }
    } else if (i.id === 'otobus' && i.bk) {
      i.bk = 0;
      o.ui.ilerleme(null);
    }
    if (i.id === 'santiye') {
      if (i.as === 1 && u < 3) {
        i.as = 0;
        P.tasi = false;
        i.n++;
        this.ekle(420, 'Tuğla taşıma');
        this.hedef(i.s.al[0], i.s.al[1], 'Yığından yeni yük al (E)', 3);
      }
    }
  }
  eylem() {
    const i = this.is,
      P = this.o.oy;
    if (i?.id === 'santiye' && i.as === 0 && Math.hypot(P.x - i.s.al[0], P.z - i.s.al[1]) < 3.2)
      return {
        yazi: 'Tuğla al',
        f: () => {
          i.as = 1;
          P.tasi = true;
          this.o.ses.tik();
          this.hedef(i.s.bi[0], i.s.bi[1], 'Tuğlayı ustanın yanına götür', 3);
        }
      };
    return null;
  }
}
export { YERLER, rota };
