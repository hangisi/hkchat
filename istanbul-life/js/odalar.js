// Oda planları: market, restoran, kafe, fırın, berber, giyim, galeri, eczane, banka, ev, cami, Kur'an kursu, okul, hastane, karakol, resmî bina, AVM, otel, metro, havalimanı, çarşı, saray
import * as T from '../vendor/three/three.module.js';
import { Oda, D } from './ic.js';
import { URUN, ARAC } from './ekonomi.js';
import { tl } from './arayuz.js';
import { tasitModel, helikopter } from './tasit_model.js';
import { HavaArac } from './ucak.js';
const PI = Math.PI,
  R = Math.random,
  sec = a => a[(R() * a.length) | 0];
void helikopter;
const E = ['erkek1', 'erkek2', 'erkek3', 'dede'],
  K_ = ['kadin1', 'kadin2', 'kadin3', 'teyze'],
  HERKES = [...E, ...K_];
const gir = (O, t, f) => O.o.ui.pencere(t, f);
const MENU = {
  yemek: [
    ['Mercimek çorbası', 90, 26],
    ['Adana kebap', 320, 60],
    ['Lahmacun', 110, 30],
    ['Kuru fasulye pilav', 190, 50],
    ['Karışık pide', 230, 48],
    ['Künefe', 160, 24],
    ['Ayran', 35, 8],
    ['Çay', 20, 4]
  ],
  kafe: [
    ['Çay', 25, 4],
    ['Türk kahvesi', 80, 5],
    ['Tost', 110, 28],
    ['Menemen', 150, 40],
    ['Cheesecake', 140, 20],
    ['Limonata', 75, 8]
  ],
  hizli: [
    ['Tavuk döner dürüm', 120, 36],
    ['Et döner dürüm', 210, 46],
    ['Hamburger menü', 240, 50],
    ['Patates kızartması', 80, 20],
    ['Ayran', 30, 8]
  ],
  firin: [
    ['Simit', 15, 14],
    ['Peynirli poğaça', 25, 16],
    ['Açma', 20, 14],
    ['Su böreği', 90, 34],
    ['Çay', 15, 4]
  ]
};
// --- yeme içme: masaya otur, sipariş ver, garson getirsin, ye
function yemek(ic, ad, v, tur = 'yemek') {
  const O = new Oda(ic, tur === 'hizli' || tur === 'firin' ? 9 : 12, tur === 'firin' ? 10 : 15, 3.2),
    { K } = O,
    a = O.W / 2,
    b = O.D / 2;
  O.kabuk({
    zemin: tur === 'kafe' ? D.ahsap : D.karo,
    zr: tur === 'kafe' ? '#d8b48c' : '#ffffff',
    dr: { yemek: '#e8d9bd', kafe: '#c9b8a2', hizli: '#f0e6d2', firin: '#f2e7cf' }[tur],
    supur: '#4a3324'
  });
  ic.ugultu = 0.5;
  K.mal('#ffffff', 0.4, 0, tur === 'kafe' ? D.tugla : D.karo).kutu(0, 1.5, -b + 0.02, O.W, 3, 0.04, 0, 16);
  O.tezgah(-0.6, -b + 1.7, O.W - 3.6, 0.8, 0, '#6b4428');
  O.kasa(-a + 2.3, 1.07, -b + 1.7);
  K.mal('#c9cdd0', 0.25, 0.9).kutu(1, 2.2, -b + 0.5, O.W * 0.5, 0.5, 0.9, 0.03);
  K.kutu(1, 0.45, -b + 0.45, O.W * 0.5, 0.9, 0.7, 0.02);
  K.mal('#ff7a2a', 0.5, 0, 2.2).kutu(1, 0.92, -b + 0.45, O.W * 0.4, 0.02, 0.4);
  K.mal('#7a4a28', 0.7);
  for (let i = 0; i < 6; i++) K.boru([0.2 + i * 0.3, 0.97, -b + 0.25], [0.2 + i * 0.3, 0.97, -b + 0.68], 0.028);
  O.yazi(ad, 0, 2.72, -b + 0.08, O.W * 0.6, 0.45, 0, '#7a1f1a', '#fff', { isikli: 1 });
  const M = MENU[tur];
  O.yazi(M.map(m => `${m[0]}   ${m[1]} ₺`).join('\n'), -a + 0.06, 1.75, -b + 4.2, 2.6, 1.5, PI / 2, '#1c2624', '#f6e7bf', { b: 0.66, k: 500 });
  O.kisi(sec(['erkek3', 'erkek1']), 1, -b + 1.0, 0, 'mala', { r1: [1, 0.98, 0.95, 0] });
  const kas = O.kisi(sec(['kadin1', 'erkek2']), -a + 2.3, -b + 1.0, 0, 'kasa');
  kas.soz = ['Hoş geldiniz, buyurun', 'Afiyet olsun', 'Nasılsınız abi?'];
  const nz = tur === 'firin' ? 1 : tur === 'hizli' ? 2 : 3,
    xs = O.W > 10 ? [-3.9, 0, 3.9] : [-2.5, 2.3];
  for (let j = 0; j < nz; j++)
    for (const x of xs) {
      if (Math.abs(x) < 1 && j === nz - 1) continue;
      O.masa(x, -b + 4.7 + j * 2.9, 0, 4, 0.5);
    }
  if (O.W > 10) {
    O.esya('plant_floor-02', a - 0.7, b - 1.2);
    O.esya('art_frame-landscape', a - 0.06, 0, -PI / 2, 1, 1.6);
    for (const x of xs) O.esya('light_pendant-modern', x, -b + 6, 0, 1, 2.1);
  }
  const gar = O.kisi(sec(['erkek1', 'kadin2']), a - 1.2, -b + 2.9, 0, 'dur', { r1: [0.35, 0.35, 0.4, 0] });
  let sip = null;
  const bos = O.sand.filter(s => !s.dolu);
  const P = O.o.oy;
  for (const s of bos)
    O.nokta(
      s.x + Math.sin(s.yon + PI) * 0.35,
      s.z + Math.cos(s.yon + PI) * 0.35,
      0.85,
      'Otur',
      () => {
        P.oturma = {
          x: s.x,
          z: s.z,
          y: 0,
          yon: s.yon,
          poz: 'otur',
          kalk: () => {
            P.x = s.x + Math.sin(s.yon + PI) * 0.75;
            P.z = s.z + Math.cos(s.yon + PI) * 0.75;
          }
        };
        P.oturma.yazi = 'Sipariş ver';
        P.oturma.f = () => siparis(s);
      },
      { kosul: () => !P.oturma }
    );
  const siparis = s => {
    if (sip) {
      if (sip.geldi) {
        P.oturma.poz = 'cay';
        sip.ye = 3.5;
      } else O.o.ui.bildir('Siparişin hazırlanıyor');
      return;
    }
    gir(
      O,
      ad,
      O.o.ui.satirlar(
        M.map(m => ({
          ad: m[0],
          alt: tl(m[1]),
          dg: 'Söyle',
          f: () => {
            if (!O.o.eko.ode(m[1], m[0])) return;
            O.o.ui.kapat();
            sip = { m, s, t: 2.5 };
            O.o.ui.balon(gar, 'Hemen getiriyorum abi');
            gar.bir = true;
            gar.rota = [
              [a - 1.2, -b + 2.4, 'kasa', 2.2],
              [
                s.x + (s.x > 0 ? 1.1 : -1.1),
                s.z,
                'kasa',
                0.9,
                s.x > 0 ? -PI / 2 : PI / 2,
                () => {
                  sip.geldi = true;
                  const k = new Oda(ic, 1, 1, 1);
                  k.tabak((s.x + s.mx) / 2, s.z * 0.45 + s.mz * 0.55, 0.765, 1 + ((R() * 4) | 0));
                  const h = (sip.h = new T.Mesh(k.K.geo(), ic.mal));
                  ic.sahne.add(h);
                  P.oturma && (P.oturma.yazi = `Ye: ${m[0]}`);
                  O.o.ui.balon(gar, 'Afiyet olsun');
                }
              ],
              [a - 1.2, -b + 2.9]
            ];
            gar.ri = 0;
            P.oturma && (P.oturma.yazi = 'Sipariş bekleniyor');
          }
        }))
      )
    );
  };
  O.guncelle = dt => {
    if (sip?.ye > 0) {
      sip.ye -= dt;
      O.o.ui.ilerleme(1 - sip.ye / 3.5);
      if (sip.ye <= 0) {
        O.o.ui.ilerleme(null);
        O.o.eko.doy(sip.m[2]);
        O.o.ui.bildir('Karnın doydu', 'iyi');
        ic.sahne.remove(sip.h);
        sip = null;
        if (P.oturma) {
          P.oturma.poz = 'otur';
          P.oturma.yazi = 'Yeni sipariş ver';
        }
      }
    }
    if (sip && !P.oturma && sip.ye > 0) {
      sip.ye = 0;
      O.o.ui.ilerleme(null);
    }
  };
  if (tur === 'firin' || tur === 'hizli')
    O.nokta(-a + 2.3, -b + 2.7, 1.4, 'Tezgâhtan al', () =>
      gir(
        O,
        ad,
        O.o.ui.satirlar(
          M.map(m => ({
            ad: m[0],
            alt: tl(m[1]),
            dg: 'Al ve ye',
            f: () => {
              if (O.o.eko.ode(m[1], m[0])) O.o.eko.doy(m[2]);
            }
          }))
        )
      )
    );
  if (tur === 'firin') for (let i = 0; i < 3; i++) O.raf(-a + 0.35, -b + 4 + i * 1.6, 1.5, PI / 2, true, { r: '#8a5a34', h: 1.9 });
  return O;
}
function market(ic, ad) {
  const O = new Oda(ic, 17, 21, 3.4),
    { K } = O,
    a = 8.5,
    b = 10.5,
    sp = {};
  O.kabuk({ zemin: D.karo, zr: '#f6f4ee', dr: '#f1efe8' });
  const RY = [...new Set(Object.values(URUN).map(u => u[2]))];
  O.yazi(ad, 0, 2.95, -b + 0.06, 9, 0.55, 0, '#c8262a', '#fff', { isikli: 1 });
  const rafP = (r, x, z, w) => {
    O.nokta(x, z, w || 1.5, `${r} reyonu`, () => reyon(r));
  };
  const X = [-4.6, -1.5, 1.6, 4.7];
  X.forEach((x, i) => {
    O.raf(x, -5.6, 5, PI / 2);
    O.raf(x, 0.4, 5, PI / 2);
    void i;
  });
  const yer = [
    ['Bakliyat', -3.05, -5.6],
    ['Kahvaltılık', 0.05, -5.6],
    ['Atıştırmalık', 3.15, -5.6],
    ['Temizlik', -3.05, 0.4],
    ['Atıştırmalık', 0.05, 0.4],
    ['Bakliyat', 3.15, 0.4]
  ];
  for (const [r, x, z] of yer) {
    O.nokta(x, z, 1.9, `${r} reyonu`, () => reyon(r));
    O.yazi(r, x, 2.55, z + 2.2, 1.5, 0.34, 0, '#1f4f7a', '#fff');
  }
  for (let i = 0; i < 4; i++) {
    const x = -5.7 + i * 2.6;
    K.mal('#e8ecee', 0.3, 0.4).kutu(x, 1.05, -b + 0.4, 2.5, 2.1, 0.75, 0.02);
    K.mal('#0d1418', 0.1, 0.3).kutu(x, 1.1, -b + 0.78, 2.3, 1.75, 0.01);
    K.mal('#e8f6ff', 0.3, 0, 1.3).kutu(x, 2.0, -b + 0.75, 2.3, 0.06, 0.04);
    for (let q = 0; q < 26; q++) O.urun(x - 1.05 + (q % 9) * 0.26, 0.42 + ((q / 9) | 0) * 0.52 + 0.13, -b + 0.82, 0.13, 0.25, 0.06);
  }
  O.engel(-1.8, -b + 0.4, 10.4, 0.8);
  rafP('Süt ürünleri', -4.3, -b + 1.5);
  rafP('İçecek', 0.8, -b + 1.5);
  for (let i = 0; i < 3; i++) {
    K.mal('#6b4a2c', 0.8)
      .yer(-a + 0.9, 0.55, -4.6 + i * 2.2, PI / 2, 0.32)
      .kutu(0, 0, 0, 2, 0.12, 1.3);
    K.donusum();
    for (let q = 0; q < 46; q++) {
      K.mal(
        sec(
          [
            ['#c8322a', '#d8d23a', '#5f9a3a'],
            ['#e2a52a', '#d86a1c'],
            ['#7fae4a', '#a33b4d', '#6b2f52']
          ][i]
        ),
        0.5
      ).kure(-a + 0.4 + R() * 1.0, 0.62 + R() * 0.14, -4.6 + i * 2.2 + (R() - 0.5) * 1.8, 0.05 + R() * 0.02, undefined, undefined, 8, 5);
    }
    O.engel(-a + 0.8, -4.6 + i * 2.2, 1.4, 2.1);
  }
  rafP('Manav', -a + 2.1, -2.4, 1.7);
  O.raf(a - 0.4, -2.5, 6, -PI / 2, true, { r: '#8a5a34' });
  rafP('Fırın', a - 1.6, -2.5, 1.7);
  for (let i = 0; i < 2; i++) {
    const x = 2.4 + i * 3;
    O.tezgah(x, 6.4, 0.7, 2.2, 0, '#c8262a', '#1e2123', 0.92);
    K.mal('#16181a', 0.6).kutu(x, 0.96, 6.1, 0.5, 0.02, 1.4);
    O.kasa(x, 0.97, 7.1, -PI / 2);
    const k = O.kisi(i ? 'erkek2' : 'kadin1', x + 0.75, 6.6, -PI / 2, 'kasa', { r1: [0.85, 0.3, 0.28, 0] });
    k.soz = ['Hoş geldiniz', 'Poşet ister misiniz?', 'Kart mı nakit mi?'];
    if (i === 0)
      O.nokta(
        x - 0.95,
        6.6,
        1.4,
        () => {
          const n = Object.values(sp).reduce((q, w) => q + w, 0);
          return n ? `Kasada öde (${n} ürün)` : 'Kasa';
        },
        () => ode(k)
      );
  }
  const mus = [
    [-3.05, -4],
    [0.05, -7],
    [3.15, 1.5],
    [-3.05, 1]
  ];
  for (const [x, z] of mus) {
    const k = O.kisi(sec(HERKES), x, z, 0);
    k.rota = [
      [x, z, 'mala', 3 + R() * 4, PI / 2],
      [x, z - 1.6, 'mesaj', 2 + R() * 3, -PI / 2],
      [x, z + 1, 'mala', 3, PI / 2]
    ];
    k.v0 = 0.9;
    k.konusur = ['Bu geçen hafta daha ucuzdu', 'Süt de alalım', 'Kasada sıra var mı?'];
  }
  const reyon = r => {
    const yen = () => {
      const d = gir(
        O,
        `${r} reyonu`,
        O.o.ui.satirlar(
          Object.entries(URUN)
            .filter(u => u[1][2] === r)
            .map(([n, u]) => {
              const s = document.createElement('div');
              s.style.cssText = 'display:flex;gap:8px;align-items:center';
              const e = document.createElement('button'),
                c = document.createElement('button'),
                t = document.createElement('b');
              e.className = 'dg ikincil';
              e.textContent = '−';
              e.setAttribute('aria-label', `${n} çıkar`);
              c.className = 'dg';
              c.textContent = 'Sepete at';
              t.textContent = sp[n] || 0;
              t.style.minWidth = '20px';
              t.style.textAlign = 'center';
              e.onclick = () => {
                sp[n] = Math.max(0, (sp[n] || 0) - 1);
                t.textContent = sp[n];
              };
              c.onclick = () => {
                sp[n] = (sp[n] || 0) + 1;
                t.textContent = sp[n];
                O.o.ses.tik();
              };
              s.append(e, t, c);
              return { ad: n, alt: tl(u[0]), oge: s };
            })
        )
      );
      void d;
    };
    yen();
  };
  const ode = k => {
    const L = Object.entries(sp).filter(u => u[1] > 0),
      t = L.reduce((q, [n, c]) => q + URUN[n][0] * c, 0);
    if (!L.length) {
      O.o.ui.balon(k, 'Sepetiniz boş, reyonlara bakın');
      return;
    }
    gir(
      O,
      'Kasa',
      O.o.ui.satirlar([
        ...L.map(([n, c]) => ({ ad: `${n} × ${c}`, alt: tl(URUN[n][0] * c) })),
        {
          ad: `Toplam: ${tl(t)}`,
          dg: 'Öde',
          f: () => {
            if (!O.o.eko.ode(t, 'Market alışverişi')) return;
            for (const [n, c] of L) {
              O.o.eko.D.canta[n] = (O.o.eko.D.canta[n] || 0) + c;
              delete sp[n];
            }
            O.o.ses.bip();
            O.o.oy.canta = true;
            O.o.ui.kapat();
            O.o.ui.balon(k, 'Teşekkürler, yine bekleriz');
            O.o.ui.bildir('Aldıkların çantanda (T > Çanta)', 'iyi');
          }
        }
      ])
    );
  };
  ic.ugultu = 0.4;
  return O;
}
function berber(ic, ad) {
  const O = new Oda(ic, 7.5, 9.5, 3),
    { K } = O,
    b = 4.75,
    P = O.o.oy;
  O.kabuk({ zemin: D.karo, zr: '#d9dde0', dr: '#e9e4da' });
  O.yazi(ad, 0, 2.55, -b + 0.06, 4.4, 0.42, 0, '#14324a', '#fff', { isikli: 1 });
  K.mal('#1c1d1f', 0.5, 0.1, D.mermer).kutu(-3.55, 0.85, -0.6, 0.45, 0.06, 6.4);
  O.engel(-3.55, -0.6, 0.5, 6.4, 1);
  let is = 0,
    us = null;
  [-2.8, -0.6, 1.6].forEach((z, i) => {
    K.mal('#dfe9ee', 0.03, 0.98).kutu(-3.71, 1.65, z, 0.02, 1.3, 1.3);
    K.mal('#ffe9c8', 0.4, 0, 1.8).kutu(-3.7, 2.4, z, 0.04, 0.08, 1.2);
    for (let q = 0; q < 5; q++) {
      K.mal(sec(['#2f6b8c', '#a33b3b', '#d9c36a', '#3d8f6a']), 0.25).boru(
        [-3.6 + R() * 0.12, 0.88, z - 0.5 + q * 0.22],
        [-3.6 + R() * 0.1, 1.05 + R() * 0.08, z - 0.5 + q * 0.22],
        0.03,
        0.025,
        8
      );
    }
    const x = -2.35;
    K.mal('#5a1f1a', 0.45).kutu(x, 0.55, z, 0.62, 0.16, 0.6, 0.05);
    K.kutu(x + 0.33, 0.98, z, 0.12, 0.75, 0.56, 0.05);
    K.kutu(x, 0.72, z - 0.34, 0.5, 0.08, 0.07, 0.02);
    K.kutu(x, 0.72, z + 0.34, 0.5, 0.08, 0.07, 0.02);
    K.mal('#c9cdd0', 0.2, 0.95).boru([x, 0.02, z], [x, 0.5, z], 0.06);
    K.boru([x, 0, z], [x, 0.04, z], 0.3, 0.28, 18);
    K.kutu(x - 0.55, 0.28, z, 0.18, 0.03, 0.42);
    if (i !== 1) {
      O.kisi(sec(['erkek1', 'erkek2', 'dede']), x, z, -PI / 2, 'otur', { y: 0.1 });
      O.kisi('erkek3', x + 0.62, z + 0.25, -PI / 2, 'makas', { r1: [0.4, 0.45, 0.55, 0] });
    } else {
      us = O.kisi('erkek2', x + 0.75, z + 0.8, -PI * 0.8, 'dur', { r1: [0.4, 0.45, 0.55, 0] });
      us.soz = ['Buyur abi, otur', 'Nasıl keselim?', 'Çay içer misin?'];
      O.nokta(
        x + 0.6,
        z,
        1.3,
        'Koltuğa otur',
        () => {
          P.oturma = {
            x,
            z,
            y: 0.1,
            yon: -PI / 2,
            poz: 'otur',
            yazi: 'Saçını kestir',
            f: tras,
            kalk: () => {
              P.x = x + 0.9;
              is = 0;
              us.poz = 'dur';
              O.o.ui.ilerleme(null);
            }
          };
          tras();
        },
        { kosul: () => !P.oturma }
      );
    }
  });
  const tras = () =>
    gir(
      O,
      ad,
      O.o.ui.satirlar(
        [
          ['Saç kesimi', 250, null],
          ['Siyah boya', 420, [0.35, 0.33, 0.32]],
          ['Kumral boya', 420, [1.7, 1.25, 0.85]],
          ['Sarı boya', 520, [3.6, 2.7, 1.3]],
          ['Kızıl boya', 520, [2.6, 0.9, 0.55]],
          ['Doğal renge dön', 300, [1, 1, 1]]
        ].map(([n, f, r]) => ({
          ad: n,
          alt: tl(f),
          dg: 'Yap',
          f: () => {
            if (!O.o.eko.ode(f, n)) return;
            O.o.ui.kapat();
            is = 6;
            us.x = -2.35 + 0.62;
            us.z = -0.35;
            us.yon = -PI / 2;
            us.poz = 'makas';
            O.renk = r;
          }
        }))
      )
    );
  O.guncelle = dt => {
    if (is > 0) {
      is -= dt;
      if (P.oturma) P.oturma.kilit = true;
      O.o.ui.ilerleme(1 - is / 6);
      if (R() < dt * 4) O.o.ses.darbe(0.05, 5200, 0.06, 'highpass');
      if (is <= 0) {
        O.o.ui.ilerleme(null);
        us.poz = 'dur';
        if (P.oturma) P.oturma.kilit = false;
        if (O.renk) {
          O.o.eko.D.sac = O.renk;
          P.k.r2 = O.renk;
        }
        O.o.ui.balon(us, 'Sıhhatler olsun!');
      }
    }
  };
  for (let i = 0; i < 3; i++) O.esya('chair_arm-modern', 3, -1.6 + i * 1.5, -PI / 2);
  O.kisi('dede', 3, -0.1, -PI / 2, 'cay').konusur = ['Bizim takım bu sene şampiyon', 'Nerede o eski berberler'];
  O.engel(3.1, -0.1, 0.9, 4, 1);
  O.esya('plant_floor-02', 3, 2.6);
  return O;
}
function giyim(ic, ad) {
  const O = new Oda(ic, 12, 14, 3.3),
    { K } = O,
    b = 7;
  O.kabuk({ zemin: D.ahsap, zr: '#e6cda8', dr: '#f2eee6' });
  O.yazi(ad, 0, 2.8, -b + 0.06, 6, 0.5, 0, '#202020', '#fff', { isikli: 1 });
  const aski = (x, z, L, ry) => {
    K.yer(x, 0, z, ry);
    K.mal('#202325', 0.3, 0.8);
    K.boru([-L / 2, 1.5, 0], [L / 2, 1.5, 0], 0.02);
    for (const q of [-L / 2, L / 2]) {
      K.boru([q, 0, 0], [q, 1.5, 0], 0.02);
      K.kutu(q, 0.02, 0, 0.05, 0.04, 0.5);
    }
    for (let a = -L / 2 + 0.1; a < L / 2 - 0.05; a += 0.085) {
      const h = 0.62 + R() * 0.25;
      K.mal(sec(['#2c3e55', '#7a2430', '#d9d2c2', '#3a4a38', '#1c1d20', '#8c6a42', '#b9a48c', '#5f7f94', '#e6e3dc']), 0.9).kutu(
        a,
        1.42 - h / 2,
        0,
        0.045,
        h,
        0.46,
        0.018
      );
    }
    K.donusum();
    O.engel(x, z, Math.abs(Math.sin(ry)) > 0.5 ? 0.5 : L, Math.abs(Math.sin(ry)) > 0.5 ? L : 0.5, 1.4);
  };
  aski(-3, -3.2, 2.6, 0);
  aski(0, -3.2, 2.6, 0);
  aski(3, -3.2, 2.6, 0);
  aski(-3, -0.4, 2.6, 0);
  aski(3, -0.4, 2.6, 0);
  aski(-5.6, -1, 6, PI / 2);
  aski(5.6, -1, 6, PI / 2);
  O.tezgah(-3.4, 4, 2.2, 0.7, 0, '#d9d2c2');
  O.kasa(-3.4, 1.07, 4);
  const k = O.kisi('kadin2', -3.4, 3.3, 0, 'kasa');
  k.soz = ['Hoş geldiniz, yardımcı olayım', 'Kabinler arkada', 'Bu renk size yakışır'];
  for (const x of [-1.2, 1.2]) O.kisi(x > 0 ? 'erkek3' : 'kadin1', x * 1.6, -b + 1, 0, 'nobet').gec = 0;
  const m = O.kisi('kadin1', 1.5, -1.8, PI);
  m.rota = [
    [1.5, -1.8, 'mala', 4, PI],
    [1.6, 1.4, 'mesaj', 3, PI / 2],
    [-1.4, -1.8, 'mala', 4, PI]
  ];
  const L = [
    ['Sade', 0, [1, 1, 1]],
    ['Lacivert takım', 850, [0.45, 0.55, 0.95]],
    ['Bordo', 780, [1.1, 0.42, 0.42]],
    ['Haki', 720, [0.75, 0.85, 0.55]],
    ['Siyah', 900, [0.35, 0.35, 0.38]],
    ['Kum rengi', 760, [1.35, 1.18, 0.9]],
    ['Mavi', 760, [0.55, 0.85, 1.3]],
    ['Koyu yeşil', 720, [0.4, 0.8, 0.55]]
  ];
  for (const [x, z] of [
    [-3, -1.8],
    [0, -2.2],
    [3, -1.8],
    [-4.6, 0],
    [4.6, 0]
  ])
    O.nokta(x, z, 1.4, 'Kıyafetlere bak', () =>
      gir(
        O,
        ad,
        O.o.ui.satirlar(
          L.map(([n, f, r]) => ({
            ad: n,
            alt: f ? tl(f) : 'Kendi kıyafetin',
            dg: 'Giy',
            f: () => {
              if (f && !O.o.eko.ode(f, `${n} kıyafet`)) return;
              O.o.eko.D.giysi = r;
              O.o.oy.k.r1 = [...r, 0];
            }
          }))
        )
      )
    );
  return O;
}
function galeri(ic, ad) {
  const O = new Oda(ic, 26, 22, 5),
    { K } = O;
  O.kabuk({ zemin: D.mermer, zr: '#e8e8ea', zp: 0.08, dr: '#dfe1e3' });
  O.yazi(ad, 0, 4, -10.94, 10, 0.9, 0, '#101820', '#f5b81c', { isikli: 1 });
  const T_ = Object.keys(ARAC)
      .sort(() => R() - 0.5)
      .slice(0, 5),
    Y = [
      [-8.2, -5, 0.5],
      [0, -6.4, PI / 2],
      [8.2, -5, -0.5],
      [-8, 3, 0.9],
      [8, 3, -0.9]
    ],
    bo = ['#d9dadb', '#1a1b1e', '#7c1b1f', '#1f3559', '#8a8d91', '#e8b21c', '#1f4a3a'];
  O.kisi('erkek3', 1.5, 1, 0.4, 'konus').soz = ['Hoş geldiniz, hangisine baktınız?', 'Kilometresi orijinal', 'Çay kahve ne içersiniz?'];
  O.tezgah(0, 5.6, 2.4, 0.9, 0, '#2c2f33', '#e6e6e6', 0.76);
  O.esya('chair_shell-stacking', -0.7, 6.6, PI);
  O.esya('chair_shell-stacking', 0.7, 6.6, PI);
  T_.forEach((tip, i) => {
    const [x, z, y] = Y[i],
      m = tasitModel(tip);
    let bi = (R() * bo.length) | 0;
    const g = HavaArac.arac(O.o.filo, m, bo[bi]);
    g.position.set(x, 0.06, z);
    g.rotation.y = y;
    ic.sahne.add(g);
    K.mal('#c9ccd0', 0.15, 0.5).boru([x, 0, z], [x, 0.06, z], Math.max(m.L, 4.4) * 0.56, Math.max(m.L, 4.4) * 0.56, 40);
    O.isik.push([x, 4.4, z, '#ffffff', 26, 11]);
    const s = Math.sin(y),
      c = Math.cos(y),
      n = Math.max(1, Math.round(m.L / 2));
    for (let q = 0; q < n; q++) {
      const u = ((q + 0.5) / n) * m.L - m.L / 2,
        w = m.W;
      O.engel(x + s * u, z + c * u, Math.abs(c) * w + (Math.abs(s) * m.L) / n, Math.abs(s) * w + (Math.abs(c) * m.L) / n, 1.4);
    }
    O.nokta(x, z, Math.max(m.L * 0.62 + 0.9, 3), `İncele: ${m.ad}`, () => {
      const ren = O.o.ui.secim(
        bo.map((b, q) => [q, ['Gümüş', 'Siyah', 'Bordo', 'Lacivert', 'Gri', 'Sarı', 'Yeşil'][q]]),
        bi,
        q => {
          bi = q;
          g.boya(bo[q]);
        }
      );
      gir(
        O,
        m.ad,
        O.o.ui.satirlar([
          { ad: `${Math.round(m.guc / 735)} beygir, ${m.kutle.toLocaleString('tr-TR')} kg`, alt: 'Motor gücü ve ağırlık' },
          { ad: 'Renk', oge: ren },
          {
            ad: tl(ARAC[tip]),
            alt: 'Peşin fiyat',
            dg: 'Satın al',
            f: () => {
              const c2 = new T.Color(bo[bi]);
              if (O.o.eko.aracAl(tip, [c2.r, c2.g, c2.b], m.ad)) {
                O.o.ui.kapat();
                O.o.ui.bildir('Araç kapının önünde, dışarı çıkınca hazır', 'iyi');
                O.o.yeniArac = O.o.eko.D.arac.length - 1;
              }
            }
          }
        ])
      );
    });
  });
  return O;
}
function dukkan(ic, ad, v) {
  const O = new Oda(ic, 9, 11, 3.1),
    { K } = O,
    t = v.tip;
  O.kabuk({ zemin: t === 11 ? D.ahsap : D.karo });
  O.yazi(ad, 0, 2.6, -5.44, 5.6, 0.46, 0, '#24505a', '#fff', { isikli: 1 });
  if (t === 11) {
    O.esya('sofa_three-seat', -3, -3.4, 0);
    O.esya('table_coffee-rect', -3, -1.9, 0);
    O.esya('chair_lounge-midcentury', 3, -3.2, -0.6);
    O.esya('sofa_two-seat', 3.2, 0.4, -PI / 2);
    O.esya('shelf_display-oak', 0, -5.0, 0);
    O.engel(-3, -3.2, 2.4, 1.2);
    O.engel(3.4, 0.4, 1, 2);
  } else {
    for (const x of [-2.4, 1.2]) O.raf(x, -1.4, 4.6, PI / 2);
    O.raf(-4.1, -1.4, 6, PI / 2, true);
    O.raf(4.1, -1.4, 6, -PI / 2, true);
    O.raf(0, -5.1, 6, 0, true);
  }
  O.tezgah(2.6, 3.2, 2, 0.7);
  O.kasa(2.6, 1.07, 3.2, PI);
  const k = O.kisi(sec(E), 2.6, 2.5, 0, 'kasa');
  k.soz = ['Buyurun, hoş geldiniz', 'Aradığınız bir şey var mı?', 'Hayırlı işler', 'Bereket versin'];
  const m = O.kisi(sec(HERKES), -0.6, -1, 0);
  m.rota = [
    [-0.6, -2.4, 'mala', 5, PI / 2],
    [-0.6, 1.4, 'mesaj', 4, 0]
  ];
  const U2 = {
    9: [
      ['Telefon kılıfı', 250],
      ['Şarj aleti', 480],
      ['Kulaklık', 900]
    ],
    10: [
      ['Çekiç', 260],
      ['Boya', 540],
      ['Ampul', 60]
    ],
    14: [
      ['Defter', 60],
      ['Kalem seti', 95],
      ['Roman', 180]
    ],
    15: [
      ['Bir demet çiçek', 350],
      ['Hediye paketi', 420]
    ],
    16: [
      ['Gümüş yüzük', 1600],
      ['Güneş gözlüğü', 1400]
    ],
    13: [['Emlak danışmanlığı', 500]]
  }[t] || [
    ['Hediyelik eşya', 240],
    ['Günlük ihtiyaç paketi', 320]
  ];
  O.nokta(2.6, 4.3, 1.4, 'Alışveriş yap', () => gir(O, ad, O.o.ui.satirlar(U2.map(([n, f]) => ({ ad: n, alt: tl(f), dg: 'Al', f: () => O.o.eko.ode(f, n) })))));
  if (t === 8)
    O.nokta(-3, 3.2, 1.6, 'Aracını tamir ettir', () => {
      const a = O.o.filo.l
        .filter(q => q.sahip || q.mod === 'park')
        .sort((p, q) => Math.hypot(p.x - O.o.donus.x, p.z - O.o.donus.z) - Math.hypot(q.x - O.o.donus.x, q.z - O.o.donus.z))[0];
      if (!a || a.hasar < 1) return O.o.ui.balon(k, 'Araçta bir şey yok abi');
      if (O.o.eko.ode(a.hasar * 80, 'Oto servis')) O.o.tamir(a);
    });
  return O;
}
function eczane(ic, ad) {
  const O = dukkan(ic, ad, { tip: 5 });
  O.n.splice(1);
  O.nokta(2.6, 4.3, 1.4, 'Eczacıya danış', () =>
    gir(
      O,
      ad,
      O.o.ui.satirlar(
        [
          ['Ağrı kesici', 90, 30],
          ['İlk yardım seti', 260, 100],
          ['Vitamin', 180, 12]
        ].map(([n, f, c]) => ({
          ad: n,
          alt: `${tl(f)} · sağlık +${c}`,
          dg: 'Al',
          f: () => {
            if (O.o.eko.ode(f, n)) O.o.oy.can = Math.min(100, O.o.oy.can + c);
          }
        }))
      )
    )
  );
  return O;
}
function sira(O, x, z, n, ry) {
  for (let i = 0; i < n; i++) {
    const c = Math.cos(ry),
      s = Math.sin(ry);
    O.esya('chair_shell-stacking', x + c * i * 0.62, z - s * i * 0.62, ry);
    if (R() < 0.45) O.kisi(sec(HERKES), x + c * i * 0.62, z - s * i * 0.62, ry, sec(['otur', 'otur', 'cay']));
  }
}
function banka(ic, ad) {
  const O = new Oda(ic, 13, 12, 3.4),
    Dd = O.o.eko.D;
  O.kabuk({ zemin: D.terrazzo, dr: '#eef0f2' });
  O.yazi(ad, 0, 2.9, -5.94, 6, 0.5, 0, '#123a63', '#fff', { isikli: 1 });
  for (const x of [-4, 0, 4]) {
    O.tezgah(x, -3.6, 2.6, 0.8, 0, '#cfd6da', '#23486b');
    O.kasa(x + 0.5, 1.07, -3.6, PI);
    O.yazi(`Gişe ${x / 4 + 2}`, x, 2.3, -3.6, 1.1, 0.3, 0, '#c8262a', '#fff', { isikli: 1 });
    O.kisi(x ? 'kadin2' : 'erkek3', x, -4.3, 0, 'kasa').soz = ['Hoş geldiniz', 'Kimliğinizi alabilir miyim?'];
    O.nokta(x, -2.5, 1.3, 'Banka işlemi', () =>
      gir(
        O,
        ad,
        O.o.ui.satirlar([
          { ad: `Bakiye: ${tl(Dd.para)}`, alt: Dd.kredi ? `Kredi borcun: ${tl(Dd.kredi)}` : 'Kredi borcun yok' },
          {
            ad: 'İhtiyaç kredisi: ' + tl(150000),
            alt: 'Geri ödeme ' + tl(172000),
            dg: 'Kullan',
            kapali: !!Dd.kredi,
            f: () => {
              Dd.kredi = 172000;
              O.o.eko.ekle(150000, 'Kredi');
              O.o.ui.kapat();
            }
          },
          {
            ad: 'Kredi borcunu kapat',
            alt: Dd.kredi ? tl(Dd.kredi) : '',
            dg: 'Öde',
            kapali: !Dd.kredi,
            f: () => {
              if (O.o.eko.ode(Dd.kredi, 'Kredi ödemesi')) {
                Dd.kredi = 0;
                O.o.ui.kapat();
              }
            }
          }
        ])
      )
    );
  }
  sira(O, -5, 2, 6, 0);
  O.esya('plant_floor-02', 5.6, 4.6);
  return O;
}
function ev(ic, ad, v) {
  const O = new Oda(ic, 13, 11, 2.9),
    { K } = O,
    o = O.o,
    P = o.oy;
  O.kabuk({ zemin: D.ahsap, zr: '#e8c79c', dr: '#ece4d4', cam: false, kapi: 1.2, panel: false });
  O.bas = [0, 4.2, PI];
  ic.ugultu = 0.02;
  const du = (x1, z1, x2, z2) => {
    const w = Math.abs(x2 - x1) || 0.12,
      d = Math.abs(z2 - z1) || 0.12;
    K.mal('#ece4d4', 0.85, 0, D.siva).kutu((x1 + x2) / 2, 1.45, (z1 + z2) / 2, w, 2.9, d);
    O.engel((x1 + x2) / 2, (z1 + z2) / 2, w, d, 99);
  };
  du(1.4, -5.5, 1.4, -1.6);
  du(1.4, -0.4, 1.4, 1.2);
  du(1.4, 1.2, 6.5, 1.2);
  O.isik = [
    [-3, 2.6, -1, '#ffdfb0', 22, 12],
    [4, 2.6, -2.5, '#ffd9a6', 14, 9],
    [4, 2.6, 3.4, '#fff1d8', 14, 9],
    [0, 2.6, 4, '#ffe2b8', 8, 6]
  ];
  K.mal('#ffffff', 0.9, 0, D.hali).kutu(-3.2, 0.012, -1.4, 3.8, 0.024, 2.8);
  O.esya('sofa_three-seat', -3.2, 0.8, PI);
  O.esya('chair_arm-modern', -5.5, -1.4, PI / 2);
  O.esya('table_coffee-rect', -3.2, -1, 0);
  O.esya('plant_floor-02', -5.9, -4.8);
  O.esya('art_frame-landscape', -6.42, -1, PI / 2, 1, 1.6);
  O.engel(-3.2, 0.9, 2.3, 0.9, 1);
  O.engel(-3.2, -1, 1.1, 0.6, 0.5);
  K.mal('#6b4428', 0.5, 0, D.ceviz).kutu(-3.2, 0.25, -5.1, 2.6, 0.5, 0.5, 0.02);
  O.engel(-3.2, -5.1, 2.6, 0.5, 1);
  const tv = O.yazi('', -3.2, 1.25, -5.02, 1.7, 0.95, 0, '#0a0d12', '#fff', { isikli: 1 });
  K.mal('#0c0d0f', 0.3).kutu(-3.2, 1.25, -5.08, 1.78, 1.02, 0.06, 0.01);
  let tva = false,
    tt = 0;
  K.mal('#7a5232', 0.5, 0, D.ceviz).kutu(4.4, 0.22, -3.6, 1.9, 0.3, 2.2, 0.03);
  K.kutu(4.4, 0.65, -4.75, 1.9, 1.1, 0.1, 0.02);
  K.mal('#e9e4da', 0.95).kutu(4.4, 0.47, -3.6, 1.8, 0.24, 2.1, 0.08);
  K.mal('#5b7f94', 0.95).kutu(4.4, 0.55, -3.1, 1.86, 0.16, 1.3, 0.06);
  K.mal('#ffffff', 0.9);
  for (const x of [3.95, 4.85]) K.kutu(x, 0.66, -4.4, 0.6, 0.14, 0.38, 0.06);
  O.engel(4.4, -3.7, 2, 2.3, 1);
  K.mal('#c9ab82', 0.6, 0, D.ahsap).kutu(1.85, 1.1, -4.6, 0.6, 2.2, 1.6, 0.01);
  O.engel(1.85, -4.6, 0.6, 1.6);
  K.mal('#e9ebec', 0.3).kutu(4, 0.45, 5.1, 4.6, 0.9, 0.65, 0.01);
  K.mal('#3b3f42', 0.2, 0, D.mermer).kutu(4, 0.92, 5.1, 4.7, 0.05, 0.7);
  K.mal('#dfe2e4', 0.25, 0.5).kutu(6, 1, 2, 0.75, 2, 0.7, 0.03);
  K.mal('#e9ebec', 0.3).kutu(4, 2.1, 5.3, 4.6, 0.7, 0.38, 0.01);
  O.engel(4, 5.1, 4.6, 0.7);
  O.engel(6, 2, 0.8, 0.7);
  O.masa(3.4, 2.9, 0, 4, 0, { genis: 1.3 });
  O.nokta(3, -3.4, 1.4, 'Uyu (sabaha kadar)', async () => {
    await o.karart(1);
    o.g.saat = 7.5;
    o.oy.can = 100;
    o.eko.D.tok = Math.max(8, o.eko.D.tok - 22);
    o.eko.D.gun++;
    o._sa = 7.5;
    o.eko.kaydet();
    await o.karart(0);
    o.ui.bildir('Günaydın! Oyun kaydedildi', 'iyi');
  });
  O.nokta(
    -3.2,
    0.1,
    1.2,
    'Koltuğa otur',
    () => {
      P.oturma = {
        x: -3.2,
        z: 0.62,
        y: 0,
        yon: PI,
        poz: 'otur',
        yazi: 'Televizyonu aç / kapat',
        f: () => {
          tva = !tva;
        },
        kalk: () => {
          P.z = -0.1;
        }
      };
    },
    { kosul: () => !P.oturma }
  );
  O.nokta(2.6, -4.6, 1.2, 'Gardıroba bak', () =>
    gir(
      O,
      'Gardırop',
      o.ui.satirlar(
        [
          ['Kendi kıyafetin', [1, 1, 1]],
          ['Koyu', [0.4, 0.4, 0.45]],
          ['Açık', [1.3, 1.25, 1.15]]
        ].map(([n, r]) => ({
          ad: n,
          dg: 'Giy',
          f: () => {
            o.eko.D.giysi = r;
            P.k.r1 = [...r, 0];
          }
        }))
      )
    )
  );
  O.nokta(4, 4.2, 1.5, 'Mutfak: yemek hazırla', () => {
    o.ui.telefon();
    o.ui.cantam();
  });
  O.nokta(-5.4, 3.8, 1.5, 'Garajdan araç çağır', () => {
    o.ui.telefon();
    o.ui.garaj();
  });
  K.mal('#3d3f42', 0.5, 0.3).kutu(-6.42, 1.3, 3.8, 0.05, 0.5, 0.35);
  void v;
  void ad;
  O.guncelle = dt => {
    tt -= dt;
    if (tt < 0) {
      tt = 0.5;
      const c = tv.material.map.image,
        g = c.getContext('2d');
      g.fillStyle = tva ? `hsl(${R() * 360},45%,${30 + R() * 25}%)` : '#0a0d12';
      g.fillRect(0, 0, c.width, c.height);
      if (tva) {
        g.fillStyle = 'rgba(255,255,255,.85)';
        g.fillRect(0, c.height * 0.82, c.width, c.height * 0.12);
        g.fillStyle = '#b3201a';
        g.font = '700 22px sans-serif';
        g.textAlign = 'left';
        g.fillText('SON DAKİKA  Köprüde trafik yoğun', 12, c.height * 0.905);
      }
      tv.material.map.needsUpdate = true;
    }
  };
  return O;
}
// --- cami: kubbe, mihrap, minber, halı safları, cemaat; vakit namazı canlandırması
function cami(ic, ad, v) {
  const by = /ayasofya|sultanahmet|süleymaniye|sultan ahmet|merkez cam|ulu cam|fatih|yeni cam|taksim/i.test(ad) || (v.al || 0) > 900,
    L = by ? 30 : 19,
    H = by ? 13 : 7.5,
    O = new Oda(ic, L, L, H),
    { K } = O,
    b = L / 2,
    P = O.o.oy,
    tas = /ayasofya|süleymaniye|sultan/i.test(ad);
  O.kabuk({
    zemin: D.hali,
    zr: '#b0504a',
    zp: 0.95,
    duv: tas ? D.tas : 0,
    dr: tas ? '#e6dfd0' : '#f1ede4',
    cam: false,
    kapi: 2.6,
    panel: false,
    tavan: false,
    supur: '#d9cdb4'
  });
  ic.ugultu = 0.03;
  const Rk = L * 0.36,
    n = 40;
  K.mal('#f3efe6', 0.9);
  {
    const s = L / 2,
      G = 24;
    for (let i = 0; i < G; i++)
      for (let j = 0; j < G; j++) {
        const x = ((i + 0.5) / G) * L - s,
          z = ((j + 0.5) / G) * L - s;
        if (Math.hypot(x, z) > Rk * 0.97) K.kutu(x, H + 0.05, z, L / G + 0.01, 0.1, L / G + 0.01, 0, 8);
      }
  }
  const pr = [];
  for (let i = 0; i <= 14; i++) {
    const t = ((i / 14) * PI) / 2;
    pr.push([Rk * Math.cos(t), H + 1.2 + Rk * 0.72 * Math.sin(t)]);
  }
  const dome = new Kurucuk(K);
  dome.ic(pr, n, tas ? '#caa86a' : '#e9e2d0');
  K.mal('#24506b', 0.6);
  for (let i = 0; i < n; i++) {
    const t = (i / n) * PI * 2;
    K.yer(Math.cos(t) * Rk * 0.985, H + 0.6, Math.sin(t) * Rk * 0.985, -t - PI / 2);
    if (i % 2) {
      K.mal('#bfe0f2', 0.3, 0, 0.9).kutu(0, 0, 0, Rk * 0.08, 0.8, 0.02);
    } else {
      K.mal('#e9e2d0', 0.8).kutu(0, 0, 0, Rk * 0.16, 1.25, 0.05);
    }
    K.donusum();
  }
  O.yazi('﷽', 0, H + 1.2 + Rk * 0.7, 0, Rk * 0.9, Rk * 0.45, 0, null, '#c9a24a', { rx: PI / 2, f: 'serif', b: 0.8 });
  if (by)
    for (const [x, z] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1]
    ]) {
      const X = x * Rk * 0.82,
        Z = z * Rk * 0.82,
        r = L * 0.028;
      K.mal('#e2d7c2', 0.3, 0, D.mermer).boru([X, 0, Z], [X, H, Z], r, r, 24);
      K.mal('#b8923e', 0.3, 0.8).torna(
        [
          [r * 1.25, 0],
          [r * 1.25, 0.35],
          [r * 1.02, 0.45]
        ],
        24,
        X,
        0,
        Z
      );
      K.torna(
        [
          [r * 1.02, H - 1],
          [r * 1.45, H - 0.2],
          [r * 1.45, H]
        ],
        24,
        X,
        0,
        Z
      );
      O.engel(X, Z, r * 1.8, r * 1.8, 99);
    }
  for (const [x, z, w, ry] of [
    [0, -b + 0.02, L, 0],
    [-b + 0.02, 0, L, PI / 2],
    [b - 0.02, 0, L, -PI / 2]
  ]) {
    O.desen(x, 1.1, z, w, 2.2, ry, 0, [0.55, 0.55], [192, 192], ciniCiz, 0.22);
    K.yer(x, 0, z, ry);
    K.mal('#c9a24a', 0.35, 0.7).kutu(0, 2.24, 0, w, 0.07, 0.05);
    for (let i = 0; i < w / 3.6 - 1; i++) {
      const X = -w / 2 + 3 + i * 3.6;
      if (ry === 0 && Math.abs(X) < 3) continue;
      K.mal('#cfe8f5', 0.2, 0, 1.1).kutu(X, H * 0.52, 0.01, 1.1, H * 0.3, 0.02);
      K.mal('#ffffff', 0.6);
      for (const q of [-0.6, 0.6]) K.kutu(X + q, H * 0.52, 0.03, 0.1, H * 0.32, 0.06);
      K.kutu(X, H * 0.68, 0.03, 1.3, 0.12, 0.06);
    }
    K.donusum();
  }
  K.mal('#e9e2d2', 0.3, 0, D.mermer).kutu(0, 2.2, -b + 0.12, 3.2, 4.4, 0.24, 0.02);
  K.mal('#1f5f8b', 0.3).kutu(0, 1.5, -b + 0.25, 1.5, 3, 0.02);
  K.mal('#c9a24a', 0.3, 0.8);
  K.kutu(0, 3.12, -b + 0.27, 1.8, 0.12, 0.05);
  for (const x of [-0.85, 0.85]) K.boru([x, 0, -b + 0.32], [x, 3.1, -b + 0.32], 0.07, 0.07, 12);
  K.mal('#c9a24a', 0.3, 0.7).kutu(0, 4.0, -b + 0.26, 2.6, 0.5, 0.03);
  O.yazi('محراب', 0, 4.0, -b + 0.29, 1.6, 0.42, 0, null, '#10312f', { f: 'serif' });
  O.engel(0, -b + 0.2, 3.2, 0.4);
  const mx = Math.min(b - 2.2, 5.2);
  K.mal('#e9e2d2', 0.35, 0, D.mermer);
  for (let i = 0; i < 12; i++) K.kutu(mx, (i + 1) * 0.13, -b + 4.4 - i * 0.32, 1, (i + 1) * 0.26, 0.32);
  K.mal('#c9a24a', 0.3, 0.8);
  for (const x of [-0.52, 0.52]) {
    K.boru([mx + x, 1, -b + 4.6], [mx + x, 4.1, -b + 0.8], 0.035);
    K.kutu(mx + x, 4.2, -b + 0.6, 0.06, 2.2, 0.06);
  }
  K.mal('#24705f', 0.5).torna(
    [
      [0.72, 5.3],
      [0.4, 6.0],
      [0, 7]
    ],
    8,
    mx,
    0,
    -b + 0.7
  );
  O.engel(mx, -b + 2.4, 1.1, 4.4);
  O.yazi('', -mx, 1, -b + 0.06, 0.1, 0.1);
  {
    const y = Math.min(H - 2.6, 5.4),
      r = Rk * 0.55;
    K.mal('#b8923e', 0.3, 0.85).torna(
      [
        [r, y],
        [r + 0.06, y + 0.05],
        [r, y + 0.1]
      ],
      48
    );
    K.torna(
      [
        [r * 0.55, y + 0.4],
        [r * 0.55 + 0.05, y + 0.45],
        [r * 0.55, y + 0.5]
      ],
      36
    );
    for (let i = 0; i < 4; i++) {
      const t = (i * PI) / 2;
      K.boru([Math.cos(t) * r, y + 0.1, Math.sin(t) * r], [0, H + Rk * 0.6, 0], 0.012, 0.012, 4);
    }
    for (let i = 0; i < 36; i++) {
      const t = (i / 36) * PI * 2;
      K.mal('#ffd9a0', 0.4, 0, 2.6).kure(Math.cos(t) * r, y + 0.2, Math.sin(t) * r, 0.07, 0.09, 0.07, 8, 6);
    }
    O.isik = [
      [0, y - 0.3, 0, '#ffe0b0', L * 3, L * 1.3],
      [0, H + 1, 0, '#cfe3ff', L * 1.4, L],
      [-b * 0.6, 4, -b * 0.5, '#ffe7c4', L, L * 0.7],
      [b * 0.6, 4, -b * 0.5, '#ffe7c4', L, L * 0.7]
    ];
  }
  // saf çizgileri ve cemaat
  const s0 = -b + 4.2,
    ns = Math.floor((L - 7) / 1.25);
  O.desen(0, 0.006, s0 - 0.62 + (ns + 1) * 0.625, L - 1, (ns + 1) * 1.25, PI, -PI / 2, [0.72, 1.25], [144, 250], haliCiz, 0.95);
  const C = [];
  const im = O.kisi('dede', 0, -b + 2.3, PI, 'kiyam', { ek: ['takke'] });
  C.push(im);
  const kac = by ? 4 : 2;
  for (let j = 0; j < kac; j++)
    for (let i = 0; i < (by ? 13 : 9); i++) {
      if (R() < 0.16 + j * 0.12) continue;
      const k = O.kisi(sec(['erkek1', 'erkek2', 'dede', 'usta1', 'erkek3']), (i - (by ? 6 : 4)) * 0.72, s0 + j * 1.25, PI, 'kiyam', { ek: R() < 0.6 ? ['takke'] : null });
      k.gc = R() * 0.5;
      C.push(k);
    }
  for (let i = 0; i < 3; i++) {
    const k = O.kisi(sec(['dede', 'erkek2']), -b + 1.4 + i * 1.6, b - 3 + (i % 2) * 0.8, PI, 'kuran', { ek: ['takke'] });
    void k;
  }
  const DN = [
      ['kiyam', 9],
      ['ruku', 3.5],
      ['kiyam', 2],
      ['secde', 3.5],
      ['tahiyyat', 2],
      ['secde', 3.5],
      ['kiyam', 8],
      ['ruku', 3.5],
      ['kiyam', 2],
      ['secde', 3.5],
      ['tahiyyat', 2],
      ['secde', 3.5],
      ['tahiyyat', 12]
    ],
    TP = DN.reduce((q, w) => q + w[1], 0);
  let tz = R() * 20,
    ben = false;
  const poz = t => {
    t = ((t % TP) + TP) % TP;
    for (const [p, s] of DN) if ((t -= s) < 0) return p;
    return 'kiyam';
  };
  const sz = s0 + kac * 1.25;
  O.nokta(
    0,
    sz + 0.2,
    2.6,
    'Cemaate katıl',
    () => {
      ben = true;
      tz = 0;
      P.oturma = {
        x: 0,
        z: sz,
        y: 0,
        yon: PI,
        poz: 'kiyam',
        yazi: 'Namazdan ayrıl',
        f: () => {
          ben = false;
          P.oturma = null;
        },
        kalk: () => {
          ben = false;
        }
      };
      P.k.ek = ['takke'];
    },
    { kosul: () => !P.oturma }
  );
  O.guncelle = dt => {
    tz += dt;
    for (const k of C) k.poz = poz(tz - 0.25 - (k.gc || 0));
    if (ben && P.oturma) {
      P.oturma.poz = poz(tz - 0.6);
      if (tz > TP) {
        ben = false;
        P.oturma = null;
        O.o.ui.bildir('Allah kabul etsin', 'iyi');
      }
    }
  };
  K.mal('#6b4428', 0.6, 0, D.ceviz).kutu(-b + 0.4, 0.9, b - 1.2, 0.5, 1.8, 2, 0.01);
  for (let i = 0; i < 12; i++)
    K.mal(sec(['#1c1d20', '#5b3a22', '#e9e4da']), 0.7).kutu(-b + 0.7, 0.3 + ((i / 4) | 0) * 0.55, b - 1.9 + (i % 4) * 0.45, 0.28, 0.1, 0.12, 0.03);
  O.engel(-b + 0.4, b - 1.2, 0.6, 2);
  return O;
}
const ciniCiz = (g, w, h) => {
  // İznik çinisi benzeri özgün desen: lale, hatayi ve kıvrım dal
  g.fillStyle = '#f4f1e8';
  g.fillRect(0, 0, w, h);
  g.lineWidth = 2.5;
  g.strokeStyle = '#1f4f8a';
  for (const [x, y] of [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h]
  ]) {
    g.fillStyle = '#1f6f9a';
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * PI * 2,
        r = i % 2 ? w * 0.17 : w * 0.27;
      g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    g.fill();
    g.fillStyle = '#f4f1e8';
    g.beginPath();
    g.arc(x, y, w * 0.1, 0, 7);
    g.fill();
    g.fillStyle = '#c23a26';
    g.beginPath();
    g.arc(x, y, w * 0.055, 0, 7);
    g.fill();
  }
  for (let i = 0; i < 4; i++) {
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate((i * PI) / 2);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(w * 0.12, -h * 0.1, w * 0.1, -h * 0.2, 0, -h * 0.27);
    g.stroke();
    g.fillStyle = '#c23a26';
    g.beginPath();
    g.moveTo(0, -h * 0.24);
    g.bezierCurveTo(-w * 0.1, -h * 0.32, -w * 0.05, -h * 0.42, -w * 0.055, -h * 0.46);
    g.lineTo(0, -h * 0.38);
    g.lineTo(w * 0.055, -h * 0.46);
    g.bezierCurveTo(w * 0.05, -h * 0.42, w * 0.1, -h * 0.32, 0, -h * 0.24);
    g.fill();
    g.fillStyle = '#2a9d8f';
    g.beginPath();
    g.ellipse(w * 0.11, -h * 0.13, w * 0.025, h * 0.075, 0.7, 0, 7);
    g.fill();
    g.restore();
  }
  g.fillStyle = '#1f4f8a';
  g.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2,
      r = i % 2 ? w * 0.06 : w * 0.11;
    g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
  }
  g.fill();
  g.fillStyle = '#e8c35a';
  g.beginPath();
  g.arc(w / 2, h / 2, w * 0.035, 0, 7);
  g.fill();
};
const haliCiz = (g, w, h) => {
  g.fillStyle = '#8c1f24';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1f3a5c';
  g.fillRect(0, 0, w, h * 0.05);
  g.fillStyle = '#d3ab5c';
  g.fillRect(0, h * 0.05, w, 3);
  g.strokeStyle = '#d3ab5c';
  g.lineWidth = 3;
  g.fillStyle = '#7a1a20';
  g.beginPath();
  g.moveTo(w * 0.1, h * 0.98);
  g.lineTo(w * 0.1, h * 0.34);
  g.quadraticCurveTo(w * 0.14, h * 0.2, w * 0.5, h * 0.11);
  g.quadraticCurveTo(w * 0.86, h * 0.2, w * 0.9, h * 0.34);
  g.lineTo(w * 0.9, h * 0.98);
  g.fill();
  g.stroke();
  g.fillStyle = '#d3ab5c';
  for (const [x, y, r] of [
    [0.5, 0.3, 9],
    [0.5, 0.42, 5],
    [0.5, 0.8, 7],
    [0.27, 0.55, 3],
    [0.73, 0.55, 3],
    [0.27, 0.72, 3],
    [0.73, 0.72, 3]
  ]) {
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * PI * 2,
        q = i % 2 ? r * 0.5 : r;
      g.lineTo(w * x + Math.cos(a) * q, h * y + Math.sin(a) * q);
    }
    g.fill();
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,220,190'},.05)`;
    g.fillRect(R() * w, R() * h, 2, 2);
  }
};
class Kurucuk {
  constructor(K) {
    this.K = K;
  }
  ic(pr, n, r) {
    const K = this.K,
      P = [];
    for (let j = 0; j < pr.length; j++) {
      const q = [];
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * PI * 2;
        q.push([Math.cos(t) * pr[j][0], pr[j][1], Math.sin(t) * pr[j][0]]);
      }
      P.push(q);
    }
    K.izgara(
      P,
      (j, i, k) => {
        k.mal(i % 4 < 2 !== j % 4 < 2 && j < 11 ? r : j > 11 ? '#1f5f8b' : '#f6f2e8', 0.8);
      },
      false,
      0.3
    );
    K.izgara(
      P,
      (j, i, k) => {
        k.mal(i % 4 < 2 !== j % 4 < 2 && j < 11 ? r : j > 11 ? '#1f5f8b' : '#f6f2e8', 0.8);
      },
      true,
      0.3
    );
  }
}
function sinif(ic, ad, kuran) {
  const O = new Oda(ic, 15, 13, 3.2),
    { K } = O,
    P = O.o.oy;
  O.kabuk({ zemin: kuran ? D.hali : D.terrazzo, zr: kuran ? '#7fb59a' : '#ffffff', zp: kuran ? 0.95 : 0.3, dr: kuran ? '#e6eee6' : '#eee9d8', cam: false, kapi: 1.6 });
  ic.ugultu = kuran ? 0.25 : 0.3;
  O.yazi(ad, 0, 2.85, -6.44, 7, 0.4, 0, '#1d5c4a', '#fff');
  K.mal('#6b4428', 0.6, 0, D.ceviz).kutu(0, 1.6, -6.42, 5.2, 1.7, 0.06);
  O.yazi(
    kuran
      ? 'ا  ب  ت  ث  ج  ح  خ\nد  ذ  ر  ز  س  ش  ص\nض  ط  ظ  ع  غ  ف  ق\nك  ل  م  ن  و  ه  ي'
      : "Bugünün dersi\nTürkiye'nin coğrafi bölgeleri\nMarmara - Ege - Akdeniz",
    0,
    1.6,
    -6.37,
    5,
    1.5,
    0,
    kuran ? '#f4f1e4' : '#1f4a3a',
    kuran ? '#15302a' : '#f1f1e4',
    { f: kuran ? 'serif' : undefined, k: 500, b: 0.74 }
  );
  K.mal('#cfe3ee', 0.1, 0, 0.8);
  for (const z of [-3, 0, 3]) K.kutu(7.46, 1.8, z, 0.02, 1.5, 2);
  if (kuran) {
    const h = O.kisi('dede', 0, -4.6, 0, 'kuran', { ek: ['takke'] });
    h.soz = ['Hoş geldin evladım', 'Harfleri mahrecinden çıkar', 'Tekrar edelim'];
    h.konusur = ['Tekrar edelim çocuklar', 'Aferin, güzel okudun', 'Bir daha baştan'];
    const rah = (x, z) => {
      K.yer(x, 0, z);
      K.mal('#7a4a22', 0.5, 0, D.ceviz);
      K.yer(x, 0.24, z, 0, 0.5).kutu(0, 0, 0, 0.5, 0.03, 0.42);
      K.yer(x, 0.2, z, 0, -0.6).kutu(0, 0, 0, 0.46, 0.03, 0.4);
      K.yer(x, 0.4, z + 0.03, 0, 0.5);
      K.mal('#f6f1e2', 0.8).kutu(0, 0, -0.03, 0.4, 0.025, 0.28, 0.004);
      K.mal('#1d5c4a', 0.5).kutu(0, -0.02, -0.03, 0.43, 0.015, 0.31, 0.004);
      K.donusum();
    };
    rah(0, -4.0);
    let bos = null;
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 1.9,
          z = -1.8 + j * 1.9;
        rah(x, z - 0.55);
        O.engel(x, z - 0.55, 0.5, 0.4, 0.6);
        if (j === 2 && i === 3) {
          bos = [x, z];
          continue;
        }
        if (R() < 0.12) continue;
        const kz = i > 2;
        O.kisi(kz ? 'kadin3' : sec(['erkek1', 'erkek2']), x, z, PI, 'kuran', { olcek: 0.78 + R() * 0.1, ek: kz ? null : ['takke'] });
      }
    O.nokta(
      bos[0],
      bos[1],
      1.3,
      'Derse katıl',
      () => {
        P.oturma = {
          x: bos[0],
          z: bos[1],
          y: 0,
          yon: PI,
          poz: 'kuran',
          kalk: () => {
            P.z += 0.3;
          }
        };
        O.o.ui.balon(h, 'Buyur, yerine geç');
      },
      { kosul: () => !P.oturma }
    );
  } else {
    const h = O.kisi('kadin2', 1.6, -5, 0.2, 'konus');
    h.konusur = ['Defterlerinizi açın', 'Kim cevaplamak ister?'];
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 3,
          z = -2 + j * 2.2;
        O.masa(x, z, 0, 0, 0, { genis: 1.5 });
        for (const q of [-0.4, 0.4]) {
          O.esya('chair_shell-stacking', x + q, z + 0.7, PI);
          if (R() < 0.8) O.kisi(sec(['erkek1', 'erkek2', 'kadin1', 'kadin3']), x + q, z + 0.7, PI, 'otur', { olcek: 0.8 });
        }
      }
  }
  return O;
}
function resmi(ic, ad, v, tur = 'resmi') {
  const O = new Oda(ic, 20, 18, 4.4),
    { K } = O,
    o = O.o;
  O.kabuk({ zemin: D.mermer, zp: 0.12, dr: '#efeae0' });
  O.yazi(ad, 0, 3.7, -8.94, 9, 0.6, 0, { resmi: '#12324a', karakol: '#14284f', hastane: '#0f6a72', otel: '#4a2f1c', ofis: '#2b2f33' }[tur], '#fff', { isikli: 1 });
  const bay = (x, z, ry) =>
    O.resim(x, 2.6, z, 1.8, 1.2, ry, (g, c) => {
      g.fillStyle = '#e30a17';
      g.fillRect(0, 0, c.width, c.height);
      const h = c.height;
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(h * 0.5, h / 2, h * 0.25, 0, 7);
      g.fill();
      g.fillStyle = '#e30a17';
      g.beginPath();
      g.arc(h * 0.5625, h / 2, h * 0.2, 0, 7);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = PI + (i * PI) / 5,
          r = i % 2 ? h * 0.048 : h * 0.125;
        g.lineTo(h * 0.7833 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
      }
      g.fill();
    });
  bay(-7.5, -8.92, 0);
  if (tur === 'hastane') {
    O.tezgah(0, -5.4, 5, 0.9, 0, '#dfeef0', '#1f7f88');
    O.kasa(-1, 1.07, -5.4, PI);
    O.kisi('kadin2', 0, -6.1, 0, 'kasa', { r1: [0.75, 1, 1, 0] }).soz = ['Geçmiş olsun', 'Sıra numaranızı alın'];
    for (let i = 0; i < 4; i++) {
      const x = -7.6 + i * 2.6,
        z = 1.5;
      K.mal('#e8ecee', 0.4, 0.3).kutu(x, 0.5, z, 0.95, 0.1, 2, 0.02);
      K.mal('#ffffff', 0.9).kutu(x, 0.62, z, 0.9, 0.16, 1.95, 0.05);
      K.mal('#9cc9d0', 0.9).kutu(x, 0.7, z + 0.4, 0.94, 0.06, 1.1, 0.03);
      K.mal('#c9cdd0', 0.3, 0.8).boru([x + 0.6, 0, z - 0.8], [x + 0.6, 1.8, z - 0.8], 0.02);
      K.mal('#d7eef2', 0.1).kutu(x + 0.6, 1.7, z - 0.8, 0.14, 0.22, 0.05, 0.02);
      O.engel(x, z, 1, 2, 1);
      if (i % 2) O.kisi(sec(HERKES), x, z - 0.1, 0, 'yat', { y: 0.74 });
    }
    const dk = O.kisi('erkek3', -4, 3.4, PI * 0.8, 'konus', { r1: [1.6, 1.6, 1.6, 0] });
    dk.konusur = ['Tahliller temiz çıktı', 'Bol bol dinlenin'];
    O.nokta(0, -4.2, 1.8, 'Muayene ol', () => {
      if (o.eko.ode(350, 'Muayene')) {
        o.oy.can = 100;
        o.ui.bildir('Tamamen iyileştin', 'iyi');
      }
    });
    sira(O, 3.6, 5, 6, PI);
  } else if (tur === 'karakol') {
    O.tezgah(0, -4.6, 5, 0.9, 0, '#33405c');
    O.kasa(1, 1.07, -4.6, PI);
    const p = O.kisi('polis', 0, -5.3, 0, 'kasa', { ek: ['sapka'] });
    p.soz = ['Buyurun, şikâyetiniz mi var?', 'Kimlik lütfen', 'Beklemeye alalım sizi'];
    O.kisi('polis', 6.6, 5.4, PI, 'nobet', { ek: ['sapka'] });
    const q = O.kisi('polis', -3, 0, 0, 'dur', { ek: ['sapka'] });
    q.rota = [
      [-3, 0, 'mesaj', 4, 0],
      [3, 1, 'dur', 3, PI],
      [3, 5, 'konus', 3, PI / 2]
    ];
    K.mal('#5b6066', 0.4, 0.7);
    for (let i = 0; i < 26; i++) K.boru([4.4 + i * 0.22, 0, -3], [4.4 + i * 0.22, 3, -3], 0.02, 0.02, 6);
    for (let i = 0; i < 26; i++) K.boru([4.4, 0, -3 - i * 0.22], [4.4, 3, -3 - i * 0.22], 0.02, 0.02, 6);
    O.engel(7.2, -3, 5.6, 0.1);
    O.engel(4.4, -6, 0.1, 6);
    O.kisi('erkek1', 7.5, -6, 0, 'otur', { y: 0.2 }).konusur = ['Ben masumum abi', 'Avukatımı isterim'];
    K.mal('#6b4a2c', 0.7).kutu(7.6, 0.3, -6.2, 3, 0.6, 0.6);
    O.yazi('NEZARETHANE', 7.2, 3.3, -2.94, 2.6, 0.35, 0, '#8a1f1a', '#fff');
    O.nokta(
      0,
      -3.4,
      1.8,
      () => (o.polis.s > 0 ? 'Teslim ol, cezanı öde' : 'Danış'),
      () => {
        if (o.polis.s > 0) {
          const c = o.polis.seviye * 3000;
          if (o.eko.ode(c, 'Para cezası')) {
            o.polis.temizle();
            o.ui.bildir('Hakkındaki arama kaldırıldı', 'iyi');
          }
        } else o.ui.balon(p, 'Bir sorununuz yoksa iyi günler');
      }
    );
    sira(O, -8, 6, 5, PI);
  } else if (tur === 'otel') {
    O.tezgah(0, -5.4, 5, 0.9);
    O.kisi('kadin2', 0, -6.1, 0, 'kasa').soz = ['Otelimize hoş geldiniz'];
    O.esya('sofa_three-seat', -5.6, 1, PI / 2);
    O.esya('sofa_two-seat', -3, 3.4, PI);
    O.esya('table_coffee-rect', -3.4, 1);
    O.esya('plant_floor-02', 8.6, 7);
    O.engel(-5.6, 1, 1, 2.2, 1);
    O.nokta(0, -4.2, 1.8, `Oda tut (${tl(1800)})`, async () => {
      if (!o.eko.ode(1800, 'Otel')) return;
      await o.karart(1);
      o.g.saat = 8;
      o.oy.can = 100;
      o.eko.D.gun++;
      o._sa = 8;
      o.eko.kaydet();
      await o.karart(0);
      o.ui.bildir('Dinlendin, oyun kaydedildi', 'iyi');
    });
    O.kisi('erkek3', 3, 0, -1, 'telefon', { ek: ['telefon'] });
  } else {
    for (const x of [-6, -2, 2, 6]) {
      O.tezgah(x, -5, 2.8, 0.8, 0, '#d8d2c4');
      O.kasa(x + 0.6, 1.07, -5, PI);
      O.kisi(sec(['kadin2', 'erkek3', 'erkek2', 'kadin1']), x, -5.7, 0, 'kasa').soz = ['Sıradaki', 'Evraklarınız tamam', 'Yan masaya geçin'];
      O.yazi(`${(x / 4 + 2.5) | 0}`, x, 2.5, -5, 0.5, 0.4, 0, '#c8262a', '#fff', { isikli: 1 });
    }
    O.nokta(-2, -3.8, 5, 'İşlem yap', () =>
      gir(
        O,
        ad,
        o.ui.satirlar([
          { ad: 'İkametgâh belgesi', alt: tl(45), dg: 'Al', f: () => o.eko.ode(45, 'İkametgâh belgesi') },
          {
            ad: 'Emlak vergisi',
            alt: `${o.eko.D.evler.filter(e => !e.kira).length} ev için`,
            dg: 'Öde',
            kapali: !o.eko.D.evler.some(e => !e.kira),
            f: () => o.eko.ode(1200 * o.eko.D.evler.filter(e => !e.kira).length, 'Emlak vergisi')
          }
        ])
      )
    );
    sira(O, -8, 3, 7, PI);
    sira(O, 2, 3, 7, PI);
    const s = O.kisi('erkek1', 4, 0, PI);
    s.rota = [
      [4, 0, 'mesaj', 3, PI],
      [6, -3.8, 'konus', 6, PI],
      [8, 6, 'dur', 3, 0]
    ];
  }
  return O;
}
function avm(ic, ad, v) {
  const y = O_avm(ic, ad);
  const O = new Oda(ic, 40, 56, 11),
    { K } = O,
    a = 20,
    b = 28,
    o = O.o;
  O.kabuk({ zemin: D.mermer, zr: '#f1ece2', zp: 0.08, dr: '#eceae4', kapi: 4 });
  ic.ugultu = 0.6;
  O.yazi(ad, 0, 9.6, -b + 0.1, 16, 1.4, 0, '#0f3d3a', '#fff', { isikli: 1 });
  O.kat = (x, z, yy) => (yy > 4.2 && (Math.abs(x) > 6.5 || Math.abs(z) > 20.5) ? 5.4 : 0);
  K.mal('#f1ece2', 0.1, 0, D.mermer);
  for (const s of [-1, 1]) K.kutu(s * 13.25, 5.25, 0, 13.5, 0.3, 56);
  for (const s of [-1, 1]) K.kutu(0, 5.25, s * 24.25, 13, 0.3, 7.5);
  K.mal('#c9e0e6', 0.05, 0.3);
  for (const s of [-1, 1]) {
    K.kutu(s * 6.45, 5.95, 0, 0.03, 1.05, 41);
    O.duvar(s * 6.45, -20.5, s * 6.45, 20.5, 7, 4.5);
    K.kutu(0, 5.95, s * 20.45, 12.9, 1.05, 0.03);
    O.duvar(-6.45, s * 20.45, 6.45, s * 20.45, 7, 4.5);
  }
  K.mal('#2b2e31', 0.3, 0.8);
  for (const s of [-1, 1]) {
    K.kutu(s * 6.45, 6.5, 0, 0.07, 0.05, 41);
    K.kutu(0, 6.5, s * 20.45, 12.9, 0.05, 0.07);
  }
  for (const kat of [0, 1])
    for (const s of [-1, 1])
      for (let i = 0; i < 7; i++) {
        const z = -b + 5.5 + i * 7.4,
          yy = kat * 5.4,
          m = y[(kat * 14 + (s > 0 ? 7 : 0) + i) % y.length],
          x = s * 13.4;
        K.mal('#dcd6ca', 0.7, 0, D.siva).kutu(x + s * 0.1, yy + 2.6, z + 3.7, 0.3, 5.0, 0.5);
        K.mal('#1b1f22', 0.3).kutu(x + s * 3.2, yy + 2.4, z, 0.1, 4.8, 7.2);
        K.mal('#fff1d8', 0.5, 0, 1.3).kutu(x + s * 1.6, yy + 4.3, z, 2.6, 0.05, 5);
        K.mal('#a9c4cc', 0.05, 0.5).kutu(x, yy + 1.9, z - 2, 0.04, 3.4, 2.8);
        K.kutu(x, yy + 1.9, z + 2, 0.04, 3.4, 2.8);
        O.duvar(x, z - 3.7, x, z + 3.7, yy + 4, yy - 1);
        for (let q = 0; q < 5; q++) {
          const zz = z - 2.8 + q * 1.4;
          if (Math.abs(zz - z) < 0.8) continue;
          K.mal(sec(['#7a2430', '#2c3e55', '#d9d2c2', '#8c6a42', '#3a4a38']), 0.8).kutu(x + s * 1.1, yy + 0.9, zz, 0.5, 1.3, 0.6, 0.05);
        }
        O.yazi(
          m[1],
          x - s * 0.04,
          yy + 4.0,
          z,
          5.2,
          0.7,
          s > 0 ? -PI / 2 : PI / 2,
          sec(['#1c1d20', '#7a1f1a', '#12324a', '#f4f1ea', '#24505a']) === '#f4f1ea' ? '#f4f1ea' : '#1c2a30',
          '#ffffff',
          { isikli: 1 }
        );
        O.nokta(x - s * 0.9, z, 1.5, `Gir: ${m[1]}`, () => ic.alt(ic.tur2(m[0], m[1]), m[1], { tip: m[0] }), { y: yy });
      }
  const yur = (x, z0, z1) => {
    K.mal('#3a3e42', 0.4, 0.6);
    const n = 22;
    for (let i = 0; i < n; i++) K.kutu(x, ((i + 0.5) / n) * 5.4 - 0.1, z0 + ((z1 - z0) * (i + 0.5)) / n, 1.1, 0.3, Math.abs(z1 - z0) / n + 0.02);
    K.mal('#a9c4cc', 0.05, 0.5);
    for (const s of [-0.62, 0.62]) {
      K.yer(x + s, 3.1, (z0 + z1) / 2, 0, Math.atan2(5.4, z0 - z1) * (z1 > z0 ? 1 : 1));
      K.donusum();
    }
    O.engel(x, (z0 + z1) / 2, 1.2, Math.abs(z1 - z0) - 1.6, 5, -1);
  };
  yur(-1.2, 8, -4);
  yur(1.2, 8, -4);
  O.nokta(
    0,
    9.2,
    1.8,
    'Yürüyen merdivenle yukarı çık',
    () => {
      o.oy.x = 9;
      o.oy.z = 0;
      o.oy.y = 5.4;
      o.oy.sert = true;
    },
    { y: 0 }
  );
  O.nokta(
    7.6,
    0,
    2,
    'Aşağı in',
    () => {
      o.oy.x = 0;
      o.oy.z = 10;
      o.oy.y = 0;
      o.oy.sert = true;
    },
    { y: 5.4 }
  );
  for (const z of [14, -10]) {
    O.esya('plant_floor-02', 0, z, 0, 1.5);
    O.engel(0, z, 0.8, 0.8, 1.5);
  }
  for (let i = 0; i < 22; i++) {
    const kt = i % 3 === 0 ? 5.4 : 0,
      x = kt ? (R() < 0.5 ? -1 : 1) * (8 + R() * 3.5) : (R() < 0.5 ? -1 : 1) * (3 + R() * 8),
      z = -20 + R() * 40,
      k = O.kisi(sec(HERKES), x, z, 0, 'dur', { y: kt, ek: R() < 0.5 ? ['canta'] : null });
    k.rota = [
      [x, z + (R() - 0.5) * 20, sec(['dur', 'mesaj', 'konus']), 2 + R() * 5],
      [x + (R() - 0.5) * 2, z + (R() - 0.5) * 24, 'dur', 2 + R() * 4]
    ];
    for (const r of k.rota) r[1] = Math.max(-24, Math.min(24, r[1]));
    k.konusur = ['Üst kata da bakalım', 'İndirim varmış', 'Acıktım, yemek katına çıkalım'];
  }
  O.isik = [
    [0, 9.5, -14, '#fff3de', 90, 34],
    [0, 9.5, 14, '#fff3de', 90, 34],
    [-14, 4.4, 0, '#fff3de', 40, 24],
    [14, 4.4, 0, '#fff3de', 40, 24]
  ];
  void v;
  return O;
}
const O_avm = (ic, ad) => {
  const A = ic.o.dis.B.yer.avm || {},
    k = Object.keys(A).find(q => q.toLocaleLowerCase('tr').replace(/\W/g, '').includes(ad.toLocaleLowerCase('tr').replace(/\W/g, '').slice(0, 7))),
    L = (k ? A[k].d : []).filter(d => d[1] && d[0] !== 21);
  return L.length > 5
    ? L
    : [
        ...L,
        [4, 'Giyim Dünyası'],
        [2, 'Kahve Durağı'],
        [9, 'Teknoloji Mağazası'],
        [1, 'Anadolu Sofrası'],
        [0, 'Market'],
        [5, 'Eczane'],
        [17, 'Döner Evi'],
        [14, 'Kitabevi'],
        [16, 'Kuyumcu'],
        [3, 'Kuaför'],
        [4, 'Ayakkabı Pazarı'],
        [15, 'Hediye Köşesi']
      ];
};
// --- metro: peron, gelen tren, binip başka istasyona gitme
function istasyon(ic, ad, v) {
  const O = new Oda(ic, 16, 96, 5.2),
    { K } = O,
    o = O.o,
    b = 48;
  O.kabuk({ zemin: D.terrazzo, zp: 0.2, duv: D.karo, dr: '#e6e9ea', cam: false, kapi: 4 });
  ic.ugultu = 0.35;
  O.bas = [2.5, 42, PI];
  K.mal('#16181a', 0.9).kutu(-5.4, -0.55, 0, 4.4, 1.1, 96, 0, 63);
  K.mal('#0e0f10', 0.9).kutu(-5.4, 0.01, 0, 4.4, 0.02, 96);
  K.mal('#8d9296', 0.3, 0.9);
  for (const x of [-6.15, -4.7]) K.kutu(x, 0.06, 0, 0.07, 0.1, 96);
  K.mal('#f2c21c', 0.6).kutu(-2.95, 0.012, 0, 0.35, 0.024, 96);
  O.duvar(-3.2, -b, -3.2, b);
  for (let i = 0; i < 9; i++) {
    const z = -40 + i * 10;
    K.mal('#dfe4e6', 0.15, 0, D.mermer).boru([3, 0, z], [3, 5.2, z], 0.42, 0.42, 24);
    O.engel(3, z, 0.8, 0.8);
    O.yazi(ad, -7.92, 2.6, z + 5, 5, 0.7, PI / 2, '#fff', '#12324a');
    if (i % 2) {
      K.mal('#7a4d2b', 0.7).kutu(6.6, 0.45, z + 4, 0.5, 0.07, 2.4, 0.01);
      K.mal('#3a3e42', 0.5, 0.6).kutu(6.6, 0.22, z + 4, 0.1, 0.44, 2);
      if (R() < 0.7) O.kisi(sec(HERKES), 6.6, z + 4, -PI / 2, 'otur');
    }
  }
  O.yazi(`${ad}   ·   M5 / M4 yönü   ·   Tren geliyor`, 0, 4.2, 30, 6, 0.5, 0, '#101418', '#f5b81c', { isikli: 1 });
  const G = new T.Group(),
    Q = new Oda(ic, 1, 1, 1),
    q = Q.K;
  for (let v2 = 0; v2 < 4; v2++) {
    const z0 = -33 + v2 * 22;
    q.mal('#e6e9eb', 0.3, 0.4).kutu(0, 0.55, z0, 2.9, 0.5, 21.4, 0.05);
    q.kutu(0, 3.35, z0, 2.9, 0.4, 21.4, 0.12);
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const z = z0 - 9.5 + i * 2.375,
          kp = i % 3 === 1;
        q.mal(kp ? '#b9c2c7' : '#e6e9eb', 0.3, 0.4).kutu(1.42 * s, 1.95, z + 1.05, 0.06, 2.4, 0.3);
        if (!kp) {
          q.mal('#e6e9eb', 0.3, 0.4).kutu(1.42 * s, 1.2, z, 0.06, 0.9, 2.1);
          q.mal('#101a20', 0.06, 0.4).kutu(1.42 * s, 2.3, z, 0.03, 1.3, 2.0);
        } else {
          q.mal('#101a20', 0.06, 0.4).kutu(1.42 * s, 2.0, z, 0.03, 1.9, 1.7);
        }
      }
    q.mal('#c8262a', 0.3).kutu(1.46, 0.75, z0, 0.02, 0.25, 21);
    q.mal('#fff6e6', 0.5, 0, 1.6).kutu(0, 3.1, z0, 0.4, 0.03, 19);
    q.mal('#2b4d7a', 0.7);
    for (const s of [-1, 1]) q.kutu(1.05 * s, 0.95, z0, 0.5, 0.4, 16, 0.05);
    q.mal('#15181b', 0.8).kutu(0, 0.28, z0 - 7, 2.2, 0.5, 2.4);
    q.kutu(0, 0.28, z0 + 7, 2.2, 0.5, 2.4);
  }
  q.mal('#c8262a', 0.3).kutu(0, 1.9, 43.9, 2.8, 3, 0.3, 0.1);
  q.mal('#0d1318', 0.05, 0.5).kutu(0, 2.4, 44.07, 2.3, 1.2, 0.02);
  q.mal('#fff6e0', 0.3, 0, 5).kutu(-0.9, 1.1, 44.08, 0.35, 0.14, 0.02);
  q.kutu(0.9, 1.1, 44.08, 0.35, 0.14, 0.02);
  const tr = new T.Mesh(q.geo(), ic.mal);
  tr.castShadow = true;
  G.add(tr);
  G.position.set(-5.42, 0.1, -200);
  ic.sahne.add(G);
  let t = 4,
    d = 0;
  for (let i = 0; i < 12; i++) O.kisi(sec(HERKES), -2.2 + R() * 0.8, -38 + R() * 74, -PI / 2, sec(['dur', 'mesaj', 'dur', 'telefon']));
  O.guncelle = dt => {
    t += dt;
    const c = t % 34;
    d = c < 7 ? -200 + 200 * (1 - (1 - c / 7) ** 2) : c < 23 ? 0 : 200 * ((c - 23) / 11) ** 2;
    G.position.z = d;
    if (c < 7 || c > 23) {
      if (R() < dt * 8) O.o.ses.darbe(0.5, 240, 0.12 * (1 - Math.min(1, Math.abs(d) / 160)));
    }
    if (c > 7 && c < 7 + dt * 1.5) O.o.ses.ton(880, 0.4, 0.1, 'sine', 660);
  };
  const L = [...(o.dis.B.m.istasyon || o.dis.B.y.m.istasyon || [])].filter(q2 => q2[1]).filter((q2, i, z) => z.findIndex(w => w[1] === q2[1]) === i);
  for (let z = -40; z <= 40; z += 8)
    O.nokta(
      -2.4,
      z,
      4.2,
      'Trene bin',
      () =>
        gir(
          O,
          'Hangi istasyona?',
          o.ui.satirlar(
            L.length
              ? L.map(s => ({
                  ad: s[1],
                  alt: 'Bilet ' + tl(27),
                  dg: 'Git',
                  kapali: s[1] === ad,
                  f: async () => {
                    if (!o.eko.ode(27, 'Metro bileti')) return;
                    o.ui.kapat();
                    o._km = true;
                    await o.karart(1);
                    o._km = false;
                    o.g.saat = (o.g.saat + 0.25) % 24;
                    o.isinla(o.bolge, { m: [s[2], s[3]], ad: s[1] });
                  }
                }))
              : [{ ad: 'Bu hatta sefer yok' }]
          )
        ),
      { kosul: () => Math.abs(d) < 1 }
    );
  void v;
  return O;
}
// --- havalimanı terminali
function havalimani(ic, ad, v) {
  const O = new Oda(ic, 90, 46, 13),
    { K } = O,
    o = O.o,
    b = 23;
  O.kabuk({ zemin: D.terrazzo, zr: '#e6e8ea', zp: 0.06, dr: '#e4e7ea', kapi: 6, panel: false });
  ic.ugultu = 0.6;
  for (let i = 0; i < 10; i++) {
    const x = -40.5 + i * 9;
    K.mal('#dfe3e6', 0.3, 0.4).boru([x, 0, -8], [x, 13, -8], 0.4, 0.35, 18);
    O.engel(x, -8, 0.7, 0.7);
    K.mal('#fff6e6', 0.5, 0, 1.3);
    for (const z of [-15, -2, 10]) K.kutu(x + 4.5, 12.9, z, 6, 0.06, 0.5, 0, 8);
  }
  K.mal('#9fc0cf', 0.03, 0.3, 0.55).kutu(0, 5, -b + 0.06, 88, 9, 0.02);
  K.mal('#3a3f44', 0.4, 0.6);
  for (let i = 0; i <= 22; i++) K.kutu(-44 + i * 4, 5, -b + 0.1, 0.12, 9, 0.12);
  for (const y of [0.5, 5, 9.5]) K.kutu(0, y, -b + 0.1, 88, 0.12, 0.12);
  for (let i = 0; i < 12; i++) {
    const x = -38 + i * 4,
      z = 2;
    if (i === 6) continue;
    O.tezgah(x, z, 2.6, 0.8, 0, '#24486b', '#dfe3e6');
    O.kasa(x + 0.5, 1.07, z, PI);
    O.yazi(`${i + 1}`, x, 3, z, 1.2, 0.7, 0, '#f5b81c', '#111', { isikli: 1 });
    if (R() < 0.7) O.kisi(i % 2 ? 'kadin2' : 'erkek3', x, z - 0.8, 0, 'kasa', { r1: [0.5, 0.6, 0.95, 0] });
    if (R() < 0.6)
      for (let q = 0; q < 1 + R() * 3; q++) {
        O.kisi(sec(HERKES), x + (R() - 0.5) * 0.5, z + 1.6 + q * 1.1, PI, sec(['dur', 'mesaj', 'konus']));
        K.mal(sec(['#7a2430', '#2c3e55', '#1c1d20', '#3d8f93']), 0.4).kutu(x + 0.6, 0.38, z + 1.7 + q * 1.1, 0.42, 0.66, 0.26, 0.05);
      }
  }
  O.yazi(
    'GİDEN YOLCU\n' +
      [
        'TK 2134  Ankara  14:20  Kapı 7',
        'PC 1290  İzmir  14:35  Kapı 3',
        'TK 1981  Londra  15:05  Kapı 12',
        'PC 2204  Antalya  15:10  Uçağa',
        'TK 2466  Trabzon  15:40  Kapı 9'
      ].join('\n'),
    24,
    6,
    1.4,
    12,
    5,
    0,
    '#0b1014',
    '#f5b81c',
    { isikli: 1, k: 500, b: 0.6 }
  );
  O.yazi(ad, 0, 10.6, 1.4, 22, 1.6, 0, null, '#1d3d5a');
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4; i++) {
      sira(O, -36 + i * 17, -13 - j * 2.2, 8, j % 2 ? 0 : PI);
      O.engel(-36 + i * 17 + 2.2, -13 - j * 2.2, 5, 0.6, 0.9);
    }
  for (let i = 0; i < 16; i++) {
    const x = -36 + R() * 72,
      z = 8 + R() * 11,
      k = O.kisi(sec(HERKES), x, z, 0);
    k.rota = [
      [x + (R() - 0.5) * 30, z, 'dur', R() * 4],
      [x, 7 + R() * 12, 'mesaj', 3 + R() * 4],
      [x + (R() - 0.5) * 20, z, 'telefon', 2]
    ];
    k.v0 = 1.3;
    k.ek = ['canta'];
  }
  O.kisi('polis', 8, 12, 2, 'nobet', { ek: ['sapka'] });
  O.kisi('polis', 9.4, 12, 2.4, 'nobet', { ek: ['sapka'] });
  for (const x of [-22, 18]) {
    const p = HavaArac.ucakGor(O.o.filo);
    p.position.set(x, -1, -b - 27);
    p.rotation.y = 0.3;
    ic.sahne.add(p);
  }
  const ap = new T.Mesh(new T.PlaneGeometry(260, 130).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: '#6d7072', roughness: 0.9 }));
  ap.position.set(0, -1.02, -b - 66);
  ic.sahne.add(ap);
  const gk = new T.Mesh(new T.PlaneGeometry(520, 180), new T.MeshBasicMaterial({ map: ic.disGor(), toneMapped: false }));
  gk.position.set(0, 40, -b - 120);
  ic.sahne.add(gk);
  O.isik = [
    [-26, 11, 2, '#fff4e2', 160, 46],
    [26, 11, 2, '#fff4e2', 160, 46],
    [0, 11, -12, '#eaf3ff', 160, 50]
  ];
  const U = [
    ['Sabiha Gökçen Havalimanı', 'anadolu', 1450],
    ['İstanbul Havalimanı', 'istair', 1650],
    ['Atatürk Havalimanı', 'ataturk', 1550]
  ];
  for (const x of [-34, -18, -2, 14, 30])
    O.nokta(x, 3.4, 6, 'Bilet al, uç', () =>
      gir(
        O,
        'Uçuş seç',
        o.ui.satirlar(
          U.map(([n, bl, f]) => ({
            ad: n,
            alt: 'Bilet ' + tl(f),
            dg: 'Uç',
            kapali: n === ad,
            f: async () => {
              if (!o.eko.ode(f, 'Uçak bileti')) return;
              o.ui.kapat();
              o.ui.bildir('Uçağa biniyorsun…');
              const { YERLER } = await import('./yerler.js');
              o.g.saat = (o.g.saat + 1) % 24;
              o.isinla(
                bl,
                YERLER.find(y => y.ad === n)
              );
            }
          }))
        )
      )
    );
  void v;
  return O;
}
// --- tarihi mekânlar
function carsi(ic, ad) {
  const O = new Oda(ic, 13, 74, 8),
    { K } = O,
    b = 37,
    T_ = [
      [16, 'Altın Kuyumcu'],
      [15, 'Bakır Hediyelik'],
      [11, 'Hereke Halı'],
      [19, 'Baharatçı Hacı Ömer'],
      [2, 'Çarşı Kahvecisi'],
      [4, 'Deri Dünyası'],
      [16, 'Gümüş Sokağı'],
      [15, 'Çini Atölyesi'],
      [19, 'Lokumcu Ali'],
      [15, 'Nargile Evi'],
      [16, 'Antika Saat'],
      [4, 'Şal ve Yazma']
    ];
  O.kabuk({ zemin: D.tas, zr: '#cfc4ae', dr: '#ead9b4', cam: false, kapi: 4, panel: false, tavan: false });
  ic.ugultu = 0.7;
  const n = 18;
  for (let j = 0; j < 9; j++) {
    const z0 = -b + j * 8.2,
      P = [];
    for (const zz of [z0, z0 + 8.2]) {
      const r = [];
      for (let i = 0; i <= n; i++) {
        const t = PI - (i / n) * PI;
        r.push([Math.cos(t) * 6.5, 4.4 + Math.sin(t) * 3.3, zz]);
      }
      P.push(r);
    }
    K.izgara(
      P,
      (a, i, k) => {
        k.mal(i % 3 === 0 ? '#b8372a' : i % 3 === 1 ? '#f0dfb4' : '#24607a', 0.85);
      },
      false,
      0.3
    );
    K.izgara(
      P,
      (a, i, k) => {
        k.mal(i % 3 === 0 ? '#b8372a' : i % 3 === 1 ? '#f0dfb4' : '#24607a', 0.85);
      },
      true,
      0.3
    );
    K.mal('#e2cf9f', 0.8);
    K.kutu(-6.2, 2.4, z0, 0.6, 4.8, 0.7);
    K.kutu(6.2, 2.4, z0, 0.6, 4.8, 0.7);
    K.mal('#ffcf8a', 0.4, 0, 3).kure(0, 5.2, z0 + 4, 0.22, 0.3, 0.22);
    if (j % 2 === 0) O.isik.push([0, 5, z0 + 4, '#ffcf96', 46, 17]);
  }
  let q = 0;
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) {
      const z = -b + 4.2 + i * 8.2,
        m = T_[q++ % T_.length];
      for (let r = 0; r < 46; r++)
        K.mal(sec(['#c9a24a', '#b8372a', '#24607a', '#d9d2c2', '#7a4a22', '#e2a52a', '#5f8f3a']), 0.35, R() < 0.4 ? 0.8 : 0).kutu(
          s * (5.6 + R() * 0.3),
          0.5 + R() * 2.4,
          z - 3 + R() * 6,
          0.2,
          0.12 + R() * 0.4,
          0.15 + R() * 0.35,
          0.03
        );
      K.mal('#6b4428', 0.6, 0, D.ceviz).kutu(s * 5.3, 0.45, z, 0.7, 0.9, 6);
      O.engel(s * 5.6, z, 1.3, 6.4);
      O.yazi(m[1], s * 5.4, 3.5, z, 3.6, 0.55, s > 0 ? -PI / 2 : PI / 2, '#1d3d3a', '#f5d27a', { isikli: 1 });
      O.nokta(s * 4.2, z, 1.5, `Gir: ${m[1]}`, () => ic.alt(ic.tur2(m[0], m[1]), m[1], { tip: m[0] }));
      O.kisi(sec(E), s * 4.6, z + 2.4, (-s * PI) / 2, sec(['konus', 'cay', 'dur'])).konusur = [
        'Buyur abi, bakmak serbest',
        'Sana özel fiyat yaparım',
        'Çay söyleyeyim mi?'
      ];
    }
  for (let i = 0; i < 18; i++) {
    const x = (R() - 0.5) * 5,
      z = -30 + R() * 60,
      k = O.kisi(sec(HERKES), x, z);
    k.rota = [
      [x, Math.max(-34, z - 12), 'mala', 3],
      [-x, Math.min(34, z + 14), 'konus', 3]
    ];
  }
  void ad;
  return O;
}
function saray(ic, ad) {
  const O = new Oda(ic, 24, 32, 9),
    { K } = O;
  O.kabuk({ zemin: D.hali, zr: '#c8605a', zp: 0.9, dr: '#efe6d2', cam: false, kapi: 3, panel: false });
  ic.ugultu = 0.1;
  O.yazi(ad, 0, 7.8, -15.9, 9, 0.8, 0, null, '#8a6a22');
  for (const [z, ry, w, x] of [
    [-15.95, 0, 24, 0],
    [0, PI / 2, 32, -11.95],
    [0, -PI / 2, 32, 11.95]
  ]) {
    K.yer(x, 0, z, ry);
    O.desen(x * 0.998, 1.75, z * 0.998, w, 3.5, ry, 0, [0.7, 0.7], [192, 192], ciniCiz, 0.2);
    for (let i = 0; i < w / 5 - 1; i++) K.mal('#dcefff', 0.2, 0, 1.2).kutu(-w / 2 + 4 + i * 5, 5.6, 0.02, 1.6, 2.2, 0.02);
    K.donusum();
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      K.mal('#e6ddc8', 0.2, 0, D.mermer).boru([s * 7, 0, -11 + i * 7.4], [s * 7, 9, -11 + i * 7.4], 0.36, 0.32, 24);
      O.engel(s * 7, -11 + i * 7.4, 0.7, 0.7);
    }
  K.mal('#c9a24a', 0.2, 0.9).kutu(0, 0.3, -13.4, 4, 0.6, 2.6, 0.05);
  K.mal('#8a1f2a', 0.8).kutu(0, 0.75, -13.4, 3, 0.4, 1.6, 0.12);
  K.kutu(0, 1.5, -14.2, 3, 1.4, 0.3, 0.1);
  O.engel(0, -13.4, 4, 2.6);
  for (let i = 0; i < 6; i++) {
    const x = (i % 2 ? 1 : -1) * 10,
      z = -9 + (i >> 1) * 8;
    K.mal('#3a2a1c', 0.5, 0, D.ceviz).kutu(x, 0.5, z, 1.2, 1, 1.2);
    K.mal('#cfe6ee', 0.04, 0.2).kutu(x, 1.45, z, 1.1, 0.9, 1.1);
    K.mal(['#c9a24a', '#2bb3a8', '#c8372a'][i % 3], 0.15, 0.9).kure(x, 1.35, z, 0.22, 0.3, 0.22);
    O.engel(x, z, 1.2, 1.2);
    O.nokta(x * 0.86, z, 1.5, 'Eseri incele', () =>
      O.o.ui.pencere(
        ['Hançer', 'Çini vazo', 'Kaşıkçı elması kopyası', 'Kaftan', 'Miğfer', 'El yazması'][i],
        '<p>Oyun için hazırlanmış temsili eser. Gerçek müze envanterini göstermez.</p>'
      )
    );
  }
  for (let i = 0; i < 10; i++) {
    const x = (R() - 0.5) * 12,
      z = -9 + R() * 20,
      k = O.kisi(sec(HERKES), x, z);
    k.rota = [
      [x, z - 5, 'mesaj', 4],
      [-x, z + 3, 'konus', 4]
    ];
  }
  O.isik = [
    [0, 7, -8, '#ffe3b0', 90, 26],
    [0, 7, 8, '#ffe3b0', 90, 26]
  ];
  return O;
}
function spor(ic, ad) {
  const O = new Oda(ic, 14, 16, 3.6),
    { K } = O;
  O.kabuk({ zemin: D.asfalt, zr: '#8a8d90', dr: '#d9dde0' });
  O.yazi(ad, 0, 3, -7.94, 6, 0.5, 0, '#c8262a', '#fff', { isikli: 1 });
  K.mal('#dfe9ee', 0.03, 0.98).kutu(-6.95, 1.6, 0, 0.02, 2.4, 13);
  for (let i = 0; i < 4; i++) {
    const z = -5 + i * 2.8;
    K.mal('#1c1d20', 0.5, 0.2).kutu(5, 0.15, z, 2, 0.22, 0.85, 0.04);
    K.boru([5.8, 0.2, z - 0.4], [6, 1.4, z - 0.4], 0.03);
    K.boru([5.8, 0.2, z + 0.4], [6, 1.4, z + 0.4], 0.03);
    K.kutu(6, 1.35, z, 0.1, 0.35, 0.8, 0.03);
    O.engel(5.1, z, 2, 0.9, 1);
    if (i % 2) {
      const k = O.kisi(sec(['erkek1', 'erkek2', 'kadin1']), 4.9, z, PI / 2, 'kos', { y: 0.26 });
      k.kosu = 1;
    }
    K.mal('#8d9296', 0.3, 0.9).boru([-3.4, 1.05, z - 0.9], [-3.4, 1.05, z + 0.9], 0.022);
    K.mal('#15171a', 0.6).boru([-3.4, 1.05, z - 0.85], [-3.4, 1.05, z - 0.78], 0.22, 0.22, 18);
    K.boru([-3.4, 1.05, z + 0.78], [-3.4, 1.05, z + 0.85], 0.22, 0.22, 18);
    K.mal('#7a1f1a', 0.5).kutu(-3, 0.45, z, 1.3, 0.1, 0.34, 0.03);
    K.mal('#33373b', 0.5, 0.5).kutu(-3, 0.2, z, 0.9, 0.4, 0.1);
    O.engel(-3.1, z, 1.4, 0.6, 0.8);
  }
  const P = O.o.oy;
  let t = 0;
  O.nokta(
    3.4,
    0.6,
    1.6,
    'Koşu bandında antrenman',
    () => {
      P.oturma = { x: 4.9, z: 0.6, y: 0.26, yon: PI / 2, poz: 'kos', kilit: true };
      t = 6;
    },
    { kosul: () => !P.oturma }
  );
  O.guncelle = dt => {
    for (const k of ic.kisi) if (k.kosu) k.faz += dt * 9;
    if (t > 0) {
      t -= dt;
      P.k.faz += dt * 10;
      O.o.ui.ilerleme(1 - t / 6);
      if (t <= 0) {
        P.oturma = null;
        P.x = 3.2;
        O.o.ui.ilerleme(null);
        P.nefes = 100;
        P.can = Math.min(100, P.can + 10);
        O.o.ui.bildir('Kendini daha zinde hissediyorsun', 'iyi');
      }
    }
  };
  return O;
}
// ---- Sultanbeyli Belediyesi: giriş holü, başkanlık makamı, nikâh salonu
const bayrakCiz = (g, c) => {
  const h = c.height,
    d = (x, r, q) => {
      g.fillStyle = q;
      g.beginPath();
      g.arc(x, h / 2, r, 0, 7);
      g.fill();
    };
  g.fillStyle = '#e30a17';
  g.fillRect(0, 0, c.width, h);
  d(h * 0.5, h * 0.25, '#fff');
  d(h * 0.5625, h * 0.2, '#e30a17');
  g.fillStyle = '#fff';
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = PI + (i * PI) / 5,
      r = i % 2 ? h * 0.048 : h * 0.125;
    g.lineTo(h * 0.7833 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
  }
  g.fill();
};
// direğe sarılı makam bayrağı
const makamBayragi = (K, x, z, r) => {
  K.mal('#c9a94a', 0.25, 0.9).boru([x, 0, z], [x, 2.5, z], 0.022, 0.022, 8);
  K.kure(x, 2.54, z, 0.05, 0.05, 0.05, 8, 6);
  K.kutu(x, 0.03, z, 0.4, 0.06, 0.4, 0.01);
  K.mal(r, 0.75);
  for (let i = 0; i < 5; i++)
    K.boru([x + 0.05 + i * 0.03, 2.38 - i * 0.05, z + (i % 2 ? 0.04 : -0.04)], [x + 0.04 + i * 0.045, 0.9 + i * 0.05, z + (i % 2 ? 0.05 : -0.05)], 0.055, 0.075, 8);
};
function belediye(ic, ad) {
  const O = new Oda(ic, 28, 24, 6),
    { K } = O,
    o = O.o;
  O.kabuk({ zemin: D.mermer, zp: 0.1, dr: '#efece4', kapi: 3 });
  ic.ugultu = 0.35;
  O.yazi('SULTANBEYLİ BELEDİYESİ', 0, 5.2, -11.94, 12, 0.8, 0, '#8a3a22', '#fff', { isikli: 1 });
  O.resim(-9, 4.2, -11.92, 2.7, 1.8, 0, bayrakCiz);
  // terrakota kaplı kolonlar
  for (const x of [-7.5, 7.5])
    for (const z of [-3.5, 4.5]) {
      K.mal('#b8542f', 0.75).kutu(x, 3, z, 0.8, 6, 0.8, 0.02);
      K.mal('#e9e6de', 0.6).kutu(x, 0.2, z, 0.95, 0.4, 0.95, 0.02);
      O.engel(x, z, 0.85, 0.85, 6);
    }
  // güvenlik: kapı dedektörü ve bagaj cihazı
  K.mal('#d6dadc', 0.35, 0.3);
  for (const s of [-0.55, 0.55]) {
    K.kutu(s, 1.1, 7.4, 0.14, 2.2, 0.6, 0.02);
    O.engel(s, 7.4, 0.16, 0.6, 2.2);
  }
  K.kutu(0, 2.25, 7.4, 1.24, 0.22, 0.6, 0.02);
  K.mal('#39d16a', 0.4, 0, 1.4).kutu(0, 2.25, 7.72, 0.3, 0.06, 0.02);
  K.mal('#c9ced0', 0.4, 0.4).kutu(2.4, 0.75, 7.2, 1.2, 1.1, 2.2, 0.04);
  K.mal('#1c1f22', 0.7).kutu(2.4, 0.62, 7.2, 0.72, 0.1, 3.6);
  O.engel(2.4, 7.2, 1.25, 3.6, 1.4);
  K.mal('#aab0b3', 0.3, 0.8);
  for (const [a, b] of [
    [-13.6, -0.8],
    [3.2, 13.6]
  ]) {
    K.boru([a, 0.95, 7.4], [b, 0.95, 7.4], 0.03, 0.03, 8);
    for (let x = a; x <= b; x += 2.1) K.boru([x, 0, 7.4], [x, 0.95, 7.4], 0.025, 0.025, 8);
    O.duvar(a, 7.4, b, 7.4, 1.1);
  }
  const KK = ['kulaklik', 'gozluk', 'rozet'];
  O.kisi('koruma', -1.7, 6.5, 0, 'koruma', { ek: ['kulaklik', 'rozet'] }).soz = ['Metal eşyaları kutuya bırakın.', 'Buyurun, geçebilirsiniz.'];
  O.kisi('polis', 3.9, 6.2, 0.2, 'telsiz', { ek: ['sapka', 'telsiz'] }).soz = ['Giriş kontrol normal.', 'Kimliğinizi görebilir miyim?'];
  // danışma
  O.tezgah(0, 0.4, 4.6, 0.9, 0, '#8a3a22', '#e9e4d8');
  O.kasa(-1.1, 1.07, 0.4, PI);
  O.yazi('DANIŞMA', 0, 0.62, 0.87, 2.6, 0.4, 0, null, '#fff');
  const dn = O.kisi('kadin2', 0.3, -0.4, 0, 'kasa');
  dn.soz = ['Hoş geldiniz, nasıl yardımcı olabilirim?', 'Sıra numaranızı alın lütfen.'];
  O.nokta(0, 1.6, 1.7, 'Danışmaya sor', () =>
    o.ui.balon(dn, sec(['Vergi ve belgeler arkadaki veznelerde.', 'Başkanlık makamı sağdaki kapıda.', 'Nikâh salonu solda, buyurun.']))
  );
  // vezneler
  ['EMLAK VERGİSİ', 'BEYAZ MASA', 'İMAR', 'ZABITA', 'RUHSAT'].forEach((t, i) => {
    const x = -8.8 + i * 4.4;
    O.tezgah(x, -8.6, 3.4, 0.85, 0, '#d9d3c6');
    O.kasa(x + 0.8, 1.07, -8.6, PI);
    K.mal('#a9c4cc', 0.05, 0.4).kutu(x - 0.6, 1.5, -8.4, 1.6, 0.8, 0.02);
    O.kisi(sec(['kadin2', 'erkek3', 'erkek2', 'kadin1', 'kadin3']), x, -9.4, 0, 'kasa').soz = ['Sıradaki lütfen', 'Evraklarınız tamam', 'Şuraya imza atın'];
    O.yazi(t, x, 3.0, -8.5, 3.1, 0.42, 0, '#8a3a22', '#fff', { isikli: 1 });
    O.yazi(String(101 + i * 17), x, 2.55, -8.5, 0.8, 0.4, 0, '#16191b', '#ff5a3c', { isikli: 1 });
  });
  O.nokta(-4.4, -7.4, 6.5, 'Belediye işlemleri', () =>
    gir(
      O,
      ad,
      o.ui.satirlar([
        { ad: 'İkametgâh belgesi', alt: tl(45), dg: 'Al', f: () => o.eko.ode(45, 'İkametgâh belgesi') },
        {
          ad: 'Emlak vergisi',
          alt: `${o.eko.D.evler.filter(e => !e.kira).length} ev için`,
          dg: 'Öde',
          kapali: !o.eko.D.evler.some(e => !e.kira),
          f: () => o.eko.ode(1200 * o.eko.D.evler.filter(e => !e.kira).length, 'Emlak vergisi')
        }
      ])
    )
  );
  sira(O, -5.5, -4.6, 7, PI);
  sira(O, 5.5, -4.6, 7, PI);
  // kapılar: makam ve nikâh salonu
  const kp = (x, ry, t, f) => {
    const s = Math.sign(x);
    K.mal('#5a3620', 0.45).kutu(x - s * 0.1, 1.35, -1, 0.2, 2.7, 2.2);
    K.mal('#c9a94a', 0.3, 0.9);
    for (const q of [-0.12, 0.12]) K.kutu(x - s * 0.22, 1.1, -1 + q, 0.05, 0.4, 0.03, 0.01);
    O.yazi(t, x - s * 0.14, 3.1, -1, 3.4, 0.5, ry, '#3a2314', '#f3e3b8', { isikli: 1 });
    O.nokta(x - s * 1, -1, 1.7, `Gir: ${t}`, f);
  };
  kp(14, -PI / 2, 'BAŞKANLIK MAKAMI', () => ic.alt('makam', 'Başkanlık Makamı', {}));
  kp(-14, PI / 2, 'NİKÂH SALONU', () => ic.alt('nikah', 'Nikâh Salonu', {}));
  O.kisi('koruma', 12.8, 0.9, -PI / 2, 'koruma', { ek: KK }).soz = ['Randevunuz var mıydı?', 'Başkan bey içeride, buyurun.'];
  O.kisi('koruma', 12.6, -3.0, -PI / 2, 'telsiz', { ek: ['kulaklik', 'rozet', 'telsiz'] });
  for (const [x, z] of [
    [-13, -10.6],
    [13, -10.6],
    [-13, 10.4],
    [13, 10.4],
    [-9, 1.4],
    [9, 1.4]
  ])
    O.esya('plant_floor-02', x, z);
  const g = O.kisi('erkek1', 5, 3, PI, 'yuru');
  g.rota = [
    [5, 3, 'mesaj', 4, PI],
    [4.6, -7.2, 'konus', 6, PI],
    [10, -6, 'dur', 2, 0],
    [10, 3, 'telefon', 4, 0]
  ];
  const h = O.kisi('teyze', -5, 3, PI, 'yuru');
  h.rota = [
    [-5, 3, 'dur', 3, PI],
    [-4.6, -7.2, 'konus', 7, PI],
    [-10, 3, 'dur', 2, 0]
  ];
  return O;
}
function makam(ic, ad) {
  const O = new Oda(ic, 12, 10, 3.6),
    { K } = O;
  O.kabuk({ zemin: D.ceviz, zp: 0.3, dr: '#e9e1d2', cam: false });
  K.mal('#6a4327', 0.45, 0, D.ceviz).kutu(0, 1.5, -4.92, 9, 3, 0.12);
  O.yazi('T.C.\nSULTANBEYLİ BELEDİYE BAŞKANLIĞI', 0, 2.65, -4.84, 4.4, 0.7, 0, null, '#f0d999');
  makamBayragi(K, -2.6, -4.2, '#d10a16');
  makamBayragi(K, 2.6, -4.2, '#f2efe6');
  // makam masası
  K.mal('#4a2c18', 0.3, 0, D.ceviz).kutu(0, 0.74, -2.6, 2.8, 0.08, 1.2, 0.02);
  K.kutu(0, 0.38, -2.1, 2.6, 0.68, 0.06, 0.01);
  for (const s of [-1.2, 1.2]) K.kutu(s, 0.36, -2.7, 0.3, 0.7, 0.9, 0.02);
  K.mal('#1b1d20', 0.3, 0.2).kutu(-0.75, 1.02, -2.7, 0.62, 0.38, 0.03, 0.01);
  K.mal('#e8dfc8', 0.7).kutu(0.3, 0.79, -2.5, 0.32, 0.02, 0.22);
  K.mal('#c9a94a', 0.3, 0.9).kutu(0, 0.83, -2.12, 0.6, 0.1, 0.05, 0.01);
  O.engel(0, -2.6, 2.9, 1.3, 1);
  O.esya('chair_arm-modern', 0, -3.6, 0);
  const b = O.kisi('erkek3', 0, -3.5, 0, 'otur', { y: 0.05 });
  b.soz = ['Hoş geldiniz, buyurun oturun.', 'Sultanbeyli için çalışıyoruz.', 'Talebinizi not aldım.'];
  O.nokta(0, -1.2, 1.7, 'Başkanla görüş', () => O.o.ui.balon(b, sec(b.soz)));
  O.esya('sofa_three-seat', -4.9, 1, PI / 2);
  O.esya('sofa_two-seat', 4.9, 1, -PI / 2);
  O.esya('table_coffee-rect', -3.2, 1, PI / 2);
  O.engel(-4.9, 1, 1, 2.2, 1);
  O.engel(4.9, 1, 1, 1.7, 1);
  O.esya('plant_floor-02', -5.2, -4);
  O.esya('plant_floor-02', 5.2, -4);
  O.esya('art_frame-landscape', -5.9, 1, PI / 2, 1, 1.8);
  O.kisi('koruma', 2, 3.7, PI, 'koruma', { ek: ['kulaklik', 'rozet'] });
  O.kisi('koruma', 4.4, -2.6, -PI / 2, 'koruma', { ek: ['kulaklik', 'gozluk', 'rozet'] });
  return O;
}
function nikah(ic, ad) {
  const O = new Oda(ic, 14, 18, 4.6),
    { K } = O;
  O.kabuk({ zemin: D.hali, zr: '#8c2a35', zp: 0.9, dr: '#f3ece4', cam: false });
  K.mal('#d8c7a4', 0.5).kutu(0, 0.15, -7.4, 10, 0.3, 3);
  O.kat = (x, z) => (Math.abs(x) < 5 && z < -5.9 ? 0.3 : 0);
  O.yazi('SULTANBEYLİ BELEDİYESİ\nNİKÂH SALONU', 0, 3.6, -8.92, 6, 0.9, 0, null, '#a3752c');
  K.mal('#f6f2ea', 0.5).kutu(0, 1.05, -7.2, 3.8, 0.08, 0.8, 0.02);
  K.kutu(0, 0.66, -6.84, 3.7, 0.74, 0.04);
  for (let i = 0; i < 26; i++) K.mal(sec(['#f7eef0', '#e7b7c2', '#ffffff']), 0.8).kure(-1.8 + i * 0.145, 1.12, -6.86, 0.08, 0.07, 0.08, 7, 5);
  O.engel(0, -7.1, 3.9, 0.9, 1.3);
  O.kisi('erkek3', -0.45, -7.9, 0, 'otur', { y: 0.35 });
  O.kisi('kadin2', 0.45, -7.9, 0, 'otur', { y: 0.35 }).r1 = [1.7, 1.7, 1.75, 0];
  O.kisi('erkek3', -1.9, -7.7, 0.5, 'konus', { y: 0.3 }).soz = ['Bir ömür mutluluklar!', 'Evet diyor musunuz?', 'Sizi karı koca ilan ediyorum.'];
  makamBayragi(K, -4.4, -8.4, '#d10a16');
  makamBayragi(K, 4.4, -8.4, '#f2efe6');
  for (let r = 0; r < 6; r++) {
    sira(O, -1.6, -3.4 + r * 1.5, 7, PI);
    sira(O, 5.4, -3.4 + r * 1.5, 7, PI);
  }
  return O;
}
export const ODALAR = {
  market,
  yemek: (i, a, v) => yemek(i, a, v, 'yemek'),
  kafe: (i, a, v) => yemek(i, a, v, 'kafe'),
  hizli: (i, a, v) => yemek(i, a, v, 'hizli'),
  firin: (i, a, v) => yemek(i, a, v, 'firin'),
  berber,
  giyim,
  galeri,
  dukkan,
  eczane,
  banka,
  ev,
  cami,
  kuran: (i, a) => sinif(i, a, true),
  okul: (i, a) => sinif(i, a, false),
  hastane: (i, a, v) => resmi(i, a, v, 'hastane'),
  karakol: (i, a, v) => resmi(i, a, v, 'karakol'),
  resmi,
  belediye,
  makam,
  nikah,
  otel: (i, a, v) => resmi(i, a, v, 'otel'),
  ofis: (i, a, v) => resmi(i, a, v, 'ofis'),
  avm,
  istasyon,
  havalimani,
  carsi,
  saray,
  spor,
  servis: (i, a) => dukkan(i, a, { tip: 8 })
};
