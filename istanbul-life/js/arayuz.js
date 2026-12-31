// Türkçe arayüz: ana menü, ayarlar, oyun göstergeleri, telefon, dükkân pencereleri, dokunmatik kumanda
import * as T from '../vendor/three/three.module.js';
import { BuyukHarita, mini } from './harita.js';
import { HAVA } from './gokyuzu.js';
const el = h => {
  const t = document.createElement('template');
  t.innerHTML = h.trim();
  return t.content.firstChild;
};
export const tl = n => '₺' + Math.round(n).toLocaleString('tr-TR');
const yz = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TUS = [
  ['W A S D', 'Yürü / aracı sür'],
  ['Fare', 'Etrafa bak'],
  ['Shift', 'Koş'],
  ['Boşluk', 'Zıpla / el freni'],
  ['E', 'Etkileşim (kapı, raf, kasa, konuş)'],
  ['F', 'Araca bin / in'],
  ['Sol tık veya G', 'Yumruk'],
  ['R', 'Tekme'],
  ['V', 'Kamera: takip, kaput, iç, sinematik'],
  ['H', 'Korna'],
  ['L', 'Farlar'],
  ['Z / X', 'Vites düşür / yükselt (düz vites)'],
  ['M', 'Harita ve ışınlanma'],
  ['T', 'Telefon'],
  ['Backspace', 'Devrilen aracı düzelt'],
  ['Esc', 'Duraklat'],
  ['Helikopter', 'Shift yüksel, C alçal, WASD yönel, Q E dön'],
  ['Uçak', 'Shift gaz aç, C gaz kes, S burun kaldır, A D yat']
];
const IK = {
  harita: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
  is: '<path d="M3 8h18v12H3zM8 8V5h8v3M3 13h18"/>',
  garaj: '<path d="M4 11l2-5h12l2 5v7H4zM7 18v2M17 18v2M7 14h2M15 14h2"/>',
  ev: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',
  hava: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  canta: '<path d="M5 8h14l1 13H4zM9 8V6a3 3 0 016 0v2"/>',
  taksi: '<path d="M4 12l2-5h12l2 5v6H4zM9 7V4h6v3"/>',
  ayar: '<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>',
  banka: '<path d="M3 9l9-6 9 6zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18"/>'
};
const svg = (k, r) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" style="--r:${r}">${IK[k]}</svg>`;
export class Arayuz {
  constructor(o) {
    this.o = o;
    this.k = document.getElementById('arayuz');
    this.hr = new BuyukHarita(o, this.k);
    this.pn = null;
    this.bl = [];
    this._p = new T.Vector3();
    this.hud();
  }
  hud() {
    const h = (this.h =
      el(`<div class="hud gizli"><div class="gorev"><h3></h3><p></p></div><div class="bildirim" role="status" aria-live="polite"></div><div class="sag"><div class="saat"></div><div class="para"></div><div class="yildiz" aria-label="Aranma seviyesi"></div></div><div class="balonlar"></div>
<div class="harita-k"><div class="sokak"></div><canvas></canvas><div class="ciftc"><div class="cubuk can"><i></i></div><div class="cubuk tok"><i></i></div></div><div class="cubuk nef"><i></i></div></div>
<div class="gosterge gizli"><div class="vit"></div><div class="hiz"><span>0</span><small>km/s</small></div><div class="dev"><i></i></div><div class="gst"><span>Yakıt</span><div class="cubuk tok yk"><i></i></div><span>Araç</span><div class="cubuk hs"><i></i></div></div><div class="ad"></div></div><button class="ipucu gizli"></button><div class="ilerle gizli"><i></i></div></div>`));
    this.k.append(h);
    const q = s => h.querySelector(s);
    this.e = {
      g: q('.gorev'),
      b: q('.bildirim'),
      s: q('.saat'),
      p: q('.para'),
      y: q('.yildiz'),
      bl: q('.balonlar'),
      so: q('.sokak'),
      m: q('canvas'),
      c: q('.can i'),
      t: q('.tok i'),
      n: q('.nef i'),
      go: q('.gosterge'),
      v: q('.vit'),
      hz: q('.hiz span'),
      d: q('.dev i'),
      yk: q('.yk i'),
      hs: q('.hs i'),
      a: q('.ad'),
      i: q('.ipucu'),
      il: q('.ilerle')
    };
    this.e.i.onclick = () => this.o.eylem();
  }
  // --- menüler
  menu() {
    this.kapat();
    this.h.classList.add('gizli');
    const o = this.o,
      kd = o.eko.kayitVar();
    const m = (this.mn = el(
      `<div class="menu"><div class="logo">ISTANBUL<b>LIFE</b></div><nav><button data-a="basla">Oyuna Başla</button><button data-a="devam" ${kd ? '' : 'disabled'}>Devam Et</button><button data-a="harita">Haritadan Başla</button><button data-a="ayar">Ayarlar</button><button data-a="grafik">Grafik Ayarları</button><button data-a="tus">Kontroller</button><button data-a="cik">Oyundan Çık</button></nav><p class="alt">Yollar, binaların yeri ve yüksekliği gerçek harita verisidir. Cepheler ve iç mekânlar oyun için tasarlanmıştır; resmî kurum veya kulüplerle bağlantısı yoktur. Harita: © OpenStreetMap katkıcıları, Overture Maps.</p></div>`
    ));
    this.k.append(m);
    m.onclick = e => {
      const a = e.target.dataset?.a;
      if (!a) return;
      o.ses.baslat();
      o.ses.tik();
      ({
        basla: () => (kd ? this.sor('Yeni oyun', 'Yeni oyun başlatırsan kayıtlı ilerlemen silinir.', 'Yeni oyuna başla', () => o.basla(true)) : o.basla(true)),
        devam: () => o.basla(false),
        harita: () => {
          m.classList.add('gizli');
          this.haritaAc(true);
        },
        ayar: () => this.ayarlar(),
        grafik: () => this.grafik(),
        tus: () => this.tuslar(),
        cik: () => o.cik()
      })[a]();
    };
    m.querySelector('button').focus();
  }
  oyunAc() {
    this.mn?.remove();
    this.mn = null;
    this.kapat();
    this.h.classList.remove('gizli');
    if (this.o.girdi.dok && !this.dk) this.dokun();
    this.dk?.classList.remove('gizli');
    document.body.classList.toggle('dokun', this.o.girdi.dok);
  }
  pencere(bas, ic, kap) {
    this.kapat(true);
    const p = (this.pn = el(
      `<section class="pencere" role="dialog" aria-modal="true"><header><h2></h2><button class="kapat" aria-label="Kapat">×</button></header><div class="ic"></div></section>`
    ));
    p.querySelector('h2').textContent = bas;
    const d = p.querySelector('.ic');
    typeof ic === 'string' ? (d.innerHTML = ic) : d.append(...[].concat(ic));
    p.kap = kap;
    p.querySelector('.kapat').onclick = () => this.kapat();
    this.k.append(p);
    this.o.fareBirak();
    (d.querySelector('button:not([disabled]),input') || p.querySelector('.kapat')).focus?.({ preventScroll: true });
    return d;
  }
  kapat(sus) {
    const p = this.pn;
    this.pn = null;
    p?.remove();
    if (p && !sus) p.kap?.();
    this.tl_?.remove();
    if (this.tl_) {
      this.tl_ = null;
      this.o.oy.tel = false;
    }
  }
  get acik() {
    return !!(this.pn || this.hr.e || this.mn || this.tl_);
  }
  sor(b, y, t, f) {
    const d = this.pencere(b, `<p>${yz(y)}</p><div class="sec" style="gap:10px"></div>`);
    const s = d.querySelector('.sec'),
      e = el('<button class="dg"></button>'),
      v = el('<button class="dg ikincil">Vazgeç</button>');
    e.textContent = t;
    s.replaceWith(Object.assign(el('<div style="display:flex;gap:10px;flex-wrap:wrap"></div>'), {}));
    d.lastChild.append(e, v);
    e.onclick = () => {
      this.kapat(true);
      f();
    };
    v.onclick = () => this.kapat();
  }
  satirlar(L) {
    return L.map(l => {
      const r = el(`<div class="satir"><div>${yz(l.ad)}${l.alt ? `<small>${yz(l.alt)}</small>` : ''}</div><div></div></div>`);
      const d = r.lastChild;
      if (l.dg) {
        const b = el('<button class="dg"></button>');
        b.textContent = l.dg;
        if (l.kapali) b.disabled = true;
        if (l.ikincil) b.classList.add('ikincil');
        b.onclick = () => l.f(b, r);
        d.append(b);
      }
      if (l.oge) d.append(l.oge);
      return r;
    });
  }
  secim(L, d, f) {
    const s = el('<div class="sec" role="group"></div>');
    for (const [k, a] of L) {
      const b = el('<button></button>');
      b.textContent = a;
      b.setAttribute('aria-pressed', k === d);
      b.onclick = () => {
        for (const q of s.children) q.setAttribute('aria-pressed', q === b);
        f(k);
        this.o.ayarYaz();
      };
      s.append(b);
    }
    return s;
  }
  kaydir(a, b, s, d, f, et = v => v) {
    const w = el('<div style="display:flex;gap:10px;align-items:center"><input type="range"><span style="min-width:44px;text-align:right"></span></div>'),
      i = w.firstChild;
    i.min = a;
    i.max = b;
    i.step = s;
    i.value = d;
    w.lastChild.textContent = et(d);
    i.oninput = () => {
      w.lastChild.textContent = et(+i.value);
      f(+i.value);
      this.o.ayarYaz();
    };
    return w;
  }
  geri() {
    if (!this.mn && this.o.basladi) this.duraklat();
  }
  ayarlar() {
    const a = this.o.ayar,
      o = this.o;
    this.pencere(
      'Ayarlar',
      this.satirlar([
        {
          ad: 'Ses düzeyi',
          oge: this.kaydir(
            0,
            1,
            0.05,
            a.ses,
            v => {
              a.ses = v;
              o.ses.sesDuzey();
            },
            v => Math.round(v * 100) + '%'
          )
        },
        {
          ad: 'Türkçe konuşmalar',
          alt: 'Tarayıcının Türkçe sesi varsa seslendirilir, yoksa yalnız balonla gösterilir',
          oge: this.secim(
            [
              [true, 'Açık'],
              [false, 'Kapalı']
            ],
            a.konusma !== false,
            v => (a.konusma = v)
          )
        },
        {
          ad: 'Fare / bakış hassasiyeti',
          oge: this.kaydir(
            0.3,
            2.5,
            0.1,
            a.hass,
            v => {
              a.hass = v;
              o.girdi.hass = v;
            },
            v => v.toFixed(1)
          )
        },
        {
          ad: 'Vites',
          oge: this.secim(
            [
              [true, 'Otomatik'],
              [false, 'Düz']
            ],
            a.otomatik !== false,
            v => {
              a.otomatik = v;
              if (o.oy.F) o.oy.F.otomatik = v;
            }
          )
        },
        {
          ad: 'Görüş açısı',
          oge: this.kaydir(
            50,
            85,
            1,
            a.fov,
            v => (a.fov = v),
            v => v + '°'
          )
        },
        {
          ad: 'Günün akışı',
          alt: 'Bir oyun günü 24 dakikadır. İstersen saati sabitleyebilirsin',
          oge: this.secim(
            [
              [1, 'Akıyor'],
              [0, 'Sabit']
            ],
            a.akis,
            v => {
              a.akis = v;
              o.g.akis = v;
            }
          )
        },
        {
          ad: 'Saat',
          oge: this.kaydir(
            0,
            23.75,
            0.25,
            Math.round(o.g.saat * 4) / 4,
            v => (o.g.saat = v),
            v => `${String(v | 0).padStart(2, '0')}:${String(Math.round((v % 1) * 60)).padStart(2, '0')}`
          )
        },
        {
          ad: 'Hava',
          oge: this.secim([['oto', 'Değişken'], ...Object.entries(HAVA).map(([k, v]) => [k, v.ad])], a.hava, v => {
            a.hava = v;
            if (v !== 'oto') o.g.havaSec(v);
          })
        },
        {
          ad: 'Trafik yoğunluğu',
          oge: this.kaydir(
            0,
            2,
            0.1,
            a.trafikY,
            v => (o.trafik.yogun = a.trafikY = v),
            v => Math.round(v * 100) + '%'
          )
        },
        {
          ad: 'Yaya yoğunluğu',
          oge: this.kaydir(
            0,
            2,
            0.1,
            a.yayaY,
            v => (o.yaya.yogun = a.yayaY = v),
            v => Math.round(v * 100) + '%'
          )
        }
      ]),
      () => this.geri()
    );
  }
  grafik() {
    const o = this.o,
      a = o.ayar;
    this.pencere(
      'Grafik Ayarları',
      this.satirlar([
        {
          ad: 'Kalite',
          alt: 'Görüş mesafesi, gölge, ağaç ve kalabalık sayısı',
          oge: this.secim(
            [
              ['dusuk', 'Düşük'],
              ['orta', 'Orta'],
              ['yuksek', 'Yüksek'],
              ['cok', 'Çok yüksek']
            ],
            a.kalite,
            v => {
              o.kalite(v);
            }
          )
        },
        {
          ad: 'Çözünürlük',
          oge: this.kaydir(
            0.5,
            1.5,
            0.05,
            a.coz,
            v => {
              a.coz = v;
              o.boyut();
            },
            v => Math.round(v * 100) + '%'
          )
        },
        {
          ad: 'Akıcılık için çözünürlüğü kendiliğinden ayarla',
          oge: this.secim(
            [
              [true, 'Açık'],
              [false, 'Kapalı']
            ],
            a.oto,
            v => {
              a.oto = v;
              o.otoK = 1;
              o.boyut();
            }
          )
        },
        {
          ad: 'Ortam gölgesi',
          oge: this.secim(
            [
              [true, 'Açık'],
              [false, 'Kapalı']
            ],
            a.ao,
            v => {
              a.ao = v;
              o.p.a.ao = v;
            }
          )
        },
        {
          ad: 'Işık parlaması',
          oge: this.secim(
            [
              [true, 'Açık'],
              [false, 'Kapalı']
            ],
            a.bloom,
            v => {
              a.bloom = v;
              o.p.a.bloom = v;
            }
          )
        },
        {
          ad: 'Alan derinliği (85mm)',
          alt: 'Sinematik kamerada her zaman açıktır',
          oge: this.secim(
            [
              [true, 'Açık'],
              [false, 'Kapalı']
            ],
            a.dof,
            v => (a.dof = v)
          )
        },
        {
          ad: 'Kare hızı göstergesi',
          oge: this.secim(
            [
              [true, 'Açık'],
              [false, 'Kapalı']
            ],
            !!a.fps,
            v => (a.fps = v)
          )
        }
      ]),
      () => this.geri()
    );
  }
  tuslar() {
    this.pencere(
      'Kontroller',
      `<div class="tuslar">${TUS.map(([a, b]) => `<div><span>${b}</span><kbd>${a}</kbd></div>`).join('')}</div><p>Telefonda solda yürüme kolu, sağda eylem düğmeleri çıkar. Ekranın boş yerini sürükleyerek etrafa bakarsın.</p>`,
      () => this.geri()
    );
  }
  duraklat() {
    const o = this.o;
    if (!o.basladi) return;
    o.dur = true;
    this.pencere(
      'Duraklatıldı',
      this.satirlar([
        { ad: 'Oyuna dön', dg: 'Devam et', f: () => this.kapat() },
        {
          ad: 'Harita',
          alt: 'Bir yere ışınlan ya da rota çiz',
          dg: 'Aç',
          ikincil: 1,
          f: () => {
            this.kapat(true);
            this.haritaAc();
          }
        },
        { ad: 'Ayarlar', dg: 'Aç', ikincil: 1, f: () => this.ayarlar() },
        { ad: 'Grafik ayarları', dg: 'Aç', ikincil: 1, f: () => this.grafik() },
        { ad: 'Kontroller', dg: 'Aç', ikincil: 1, f: () => this.tuslar() },
        {
          ad: 'Oyunu kaydet',
          alt: 'Kayıt bu tarayıcıda saklanır',
          dg: 'Kaydet',
          ikincil: 1,
          f: b => {
            b.textContent = o.eko.kaydet() ? 'Kaydedildi' : 'Kaydedilemedi';
          }
        },
        {
          ad: 'Ana menüye dön',
          dg: 'Çık',
          ikincil: 1,
          f: () => {
            this.kapat(true);
            o.anaMenu();
          }
        }
      ]),
      () => {
        o.dur = false;
      }
    );
  }
  haritaAc(bas) {
    if (this.hr.e) return this.haritaKapat();
    this.kapat(true);
    this.o.fareBirak();
    this.o.dur = true;
    this.hr.ac(bas);
  }
  haritaKapat() {
    this.hr.kapat();
    this.o.dur = false;
    if (this.mn) {
      this.mn.classList.remove('gizli');
    }
  }
  // --- telefon
  telefon() {
    const o = this.o;
    if (this.tl_) return this.kapat();
    if (!o.basladi) return;
    this.kapat(true);
    o.fareBirak();
    const t = (this.tl_ = el(`<section class="telefon" aria-label="Telefon"><div class="ekran"></div></section>`));
    this.k.append(t);
    o.oy.tel = !o.oy.arac;
    const e = (this.te = t.firstChild);
    const U = [
      [
        'harita',
        'Harita',
        '#2b7a4b',
        () => {
          this.kapat();
          this.haritaAc();
        }
      ],
      ['is', 'İşler', '#b5541c', () => this.isler()],
      ['garaj', 'Garaj', '#3d5a80', () => this.garaj()],
      ['ev', 'Emlak', '#7a4a2b', () => this.evler()],
      ['canta', 'Çanta', '#8a3b5c', () => this.cantam()],
      ['banka', 'Banka', '#1f5f8b', () => this.banka()],
      [
        'taksi',
        'Taksi çağır',
        '#c9930f',
        () => {
          this.kapat();
          o.taksiCagir();
        }
      ],
      ['hava', 'Hava ve saat', '#2a8c96', () => this.havaS()],
      [
        'ayar',
        'Ayarlar',
        '#56616a',
        () => {
          this.kapat(true);
          this.duraklat();
        }
      ]
    ];
    this.ana = () => {
      e.innerHTML = `<div class="ust"><span>${this.e.s.textContent}</span><span>İstanbul</span></div><div class="uyg"></div>`;
      for (const [i, a, r, f] of U) {
        const b = el(`<button>${svg(i, r)}<span>${a}</span></button>`);
        b.onclick = f;
        e.lastChild.append(b);
      }
      e.querySelector('button').focus({ preventScroll: true });
    };
    this.ana();
  }
  tsay(b, L, not) {
    const e = this.te;
    e.innerHTML = `<div class="ust"><button>‹ Geri</button><span></span></div><h3></h3>`;
    e.querySelector('button').onclick = this.ana;
    e.querySelector('h3').textContent = b;
    if (not) {
      const p = el('<p style="font-size:14px;margin:0 0 6px"></p>');
      p.textContent = not;
      e.append(p);
    }
    e.append(...this.satirlar(L));
  }
  isler() {
    const o = this.o,
      E = o.eko;
    this.tsay(
      'İşler',
      E.is
        ? [
            {
              ad: E.is.ad,
              alt: E.is.yazi,
              dg: 'Bırak',
              f: () => {
                E.isBitir(false);
                this.isler();
              }
            }
          ]
        : E.isListe().map(i => ({
            ad: i.ad,
            alt: i.alt,
            dg: 'Başla',
            f: () => {
              this.kapat();
              E.isBasla(i.id);
            }
          }))
    );
  }
  garaj() {
    const o = this.o;
    this.tsay(
      'Garajım',
      o.eko.D.arac.map((a, i) => ({
        ad: a.ad,
        alt: `Yakıt ${Math.round(a.yakit)} L`,
        dg: 'Getir',
        f: () => {
          this.kapat();
          o.aracGetir(i);
        }
      })),
      'Aracın bulunduğun yere en yakın yola getirilir.'
    );
  }
  evler() {
    const o = this.o;
    this.tsay(
      'Emlak',
      o.eko.evListe().map(e => ({
        ad: e.ad,
        alt: e.alt,
        dg: e.dg,
        f: () => {
          e.f();
          this.evler();
        },
        ikincil: e.ikincil
      })),
      'Yakınındaki apartmanın kapısında E ile de daire alabilir ya da kiralayabilirsin.'
    );
  }
  cantam() {
    const E = this.o.eko,
      L = Object.entries(E.D.canta).filter(a => a[1] > 0);
    this.tsay(
      'Çanta',
      L.map(([a, n]) => ({
        ad: `${a} × ${n}`,
        dg: 'Kullan',
        f: () => {
          E.ye(a);
          this.cantam();
        }
      })),
      L.length ? '' : 'Çantan boş. Marketten yiyecek alabilirsin.'
    );
  }
  banka() {
    const E = this.o.eko.D;
    this.tsay('Banka', [
      { ad: tl(E.para), alt: 'Hesap bakiyesi' },
      ...E.hrk
        .slice(-9)
        .reverse()
        .map(h => ({ ad: h[0], alt: (h[1] > 0 ? '+' : '−') + tl(Math.abs(h[1])) }))
    ]);
  }
  havaS() {
    const o = this.o;
    this.tsay('Hava ve saat', [
      { ad: HAVA[o.g.hava].ad, alt: 'Şu anki hava' },
      ...[
        ['Sabah', 8],
        ['Öğle', 13],
        ['Gün batımı', 18.9],
        ['Gece', 22.5]
      ].map(([a, s]) => ({
        ad: a,
        dg: 'Geç',
        ikincil: 1,
        f: () => {
          o.g.saat = s;
        }
      })),
      ...Object.entries(HAVA).map(([k, v]) => ({
        ad: v.ad,
        dg: 'Seç',
        ikincil: 1,
        f: () => {
          o.ayar.hava = k;
          o.g.havaSec(k);
          this.havaS();
        }
      })),
      {
        ad: 'Zaman akışı',
        alt: o.g.akis ? 'Akıyor' : 'Sabit',
        dg: o.g.akis ? 'Sabitle' : 'Başlat',
        f: () => {
          o.ayar.akis = o.g.akis = o.g.akis ? 0 : 1;
          o.ayarYaz();
          this.havaS();
        }
      }
    ]);
  }
  // --- oyun içi
  bildir(s, t = '') {
    const d = document.createElement('div');
    d.textContent = s;
    d.className = t;
    const b = this.e.b;
    b.append(d);
    while (b.childElementCount > 4) b.firstChild.remove();
    setTimeout(() => d.remove(), 4200);
  }
  ipucu(s, tus = 'E') {
    const k = s ? tus + s : '';
    if (k === this._ip) return;
    this._ip = k;
    this.e.i.classList.toggle('gizli', !s);
    if (s) this.e.i.innerHTML = (this.o.girdi.dok ? '' : `<kbd>${tus}</kbd>`) + yz(s);
  }
  gorev(b, p) {
    const k = b + p;
    if (k === this._gr) return;
    this._gr = k;
    this.e.g.children[0].textContent = b || '';
    this.e.g.children[1].textContent = p || '';
  }
  ilerleme(v) {
    this.e.il.classList.toggle('gizli', v == null);
    if (v != null) this.e.il.firstChild.style.width = Math.round(v * 100) + '%';
  }
  buyuk(b, a, sn = 3) {
    const d = el('<div class="buyuk"></div>');
    d.textContent = b;
    if (a) {
      const s = document.createElement('small');
      s.textContent = a;
      d.append(s);
    }
    this.k.append(d);
    setTimeout(() => d.remove(), sn * 1000);
  }
  balon(k, s) {
    const d = this.o.kam.position;
    const u = Math.hypot(k.x - d.x, k.z - d.z);
    if (u > 24) return;
    this.o.ses.konus(k, s, u);
    for (const b of this.bl)
      if (b.k === k) {
        b.t = 0;
      }
    if (this.bl.length > 5) return;
    const e = document.createElement('span');
    e.textContent = s;
    this.e.bl.append(e);
    this.bl.push({ k, e, t: 2.2 + s.length * 0.06 });
  }
  guncelle(dt) {
    const o = this.o,
      e = this.e,
      P = o.oy,
      D = o.eko.D;
    for (let i = this.bl.length; i--;) {
      const b = this.bl[i];
      b.t -= dt;
      if (b.t <= 0 || !b.k.bas) {
        b.e.remove();
        this.bl.splice(i, 1);
        continue;
      }
      const p = this._p.set(b.k.x, (b.k.bas?.[1] ?? b.k.y + 1.7) + 0.28, b.k.z).project(o.kam);
      b.e.style.display = p.z < 1 && !b.k.gizli ? '' : 'none';
      b.e.style.transform = `translate(${(p.x * 0.5 + 0.5) * innerWidth}px,${(0.5 - p.y * 0.5) * innerHeight}px) translateY(-100%)`;
    }
    if ((this._t = (this._t || 0) - dt) > 0) return;
    this._t = 0.08;
    const s = o.g.saat,
      sa = String(s | 0).padStart(2, '0') + ':' + String(((s % 1) * 60) | 0).padStart(2, '0') + (o.ayar.fps ? ` · ${o.fps | 0} kare` : '');
    if (sa !== this._s) e.s.textContent = this._s = sa;
    const pr = tl(D.para);
    if (pr !== this._pr) {
      e.p.textContent = this._pr = pr;
      e.p.classList.toggle('eksi', D.para < 0);
    }
    const yl = o.polis.seviye + (o.polis.goruldu ? 'g' : 's');
    if (yl !== this._y) {
      this._y = yl;
      e.y.innerHTML = o.polis.seviye ? Array.from({ length: 5 }, (_, i) => (i < o.polis.seviye ? '<b>★</b>' : '★')).join('') : '';
      e.y.classList.toggle('sakli', !o.polis.goruldu);
    }
    e.c.style.width = `calc(${P.can}% - 2px)`;
    e.c.style.background = P.can < 30 ? '#d8372a' : '';
    e.t.style.width = `calc(${D.tok}% - 2px)`;
    e.n.style.width = `calc(${P.nefes}% - 2px)`;
    const a = P.arac;
    if (!!a !== this._a) {
      this._a = !!a;
      e.go.classList.toggle('gizli', !a);
    }
    if (a) {
      const v = Math.round(Math.abs(a.hiz) * 3.6);
      if (v !== this._v) e.hz.textContent = this._v = v;
      const F = P.F,
        vt = a.hava ? Math.round(a.y - o.d.zemin(a.x, a.z)) + ' m' : F.vites < 0 ? 'R' : F.vites === 0 ? 'N' : F.otomatik && v < 1 && !o.girdi.v.gaz ? 'N' : F.vites;
      if (vt !== this._vt) e.v.textContent = this._vt = vt;
      e.d.style.width = (a.hava ? a.gaz * 100 || a.rot * 60 : F.devir / 69) + '%';
      e.yk.style.width = `calc(${Math.min(100, (a.yakit / a.depo) * 100)}% - 2px)`;
      e.hs.style.width = `calc(${100 - a.hasar}% - 2px)`;
      const ad = a.sahip ? a.m.ad + ' (senin)' : a.m.ad;
      if (ad !== this._ad) e.a.textContent = this._ad = ad;
    }
    if (!o.icte && o.zeminR) {
      mini(o, e.m);
      const n = o.d.B.yakin(P.x, P.z, 40, q => o.d.B.y.s[q] < 12 && !!o.d.B.yolAdi(q));
      const so = n ? o.d.B.yolAdi(n.e) : '';
      if (so !== this._so) e.so.textContent = this._so = so;
    } else if (o.icte && o.ic?.ad !== this._so) e.so.textContent = this._so = o.ic?.ad || '';
    if (this.dk) this.dokGun(a);
  }
  // --- dokunmatik
  dokun() {
    const g = this.o.girdi,
      k = (this.dk = el('<div class="dok"></div>'));
    this.k.prepend(k);
    const kol = el('<div class="kol" aria-hidden="true"><i></i></div>');
    k.append(kol);
    let id = null;
    const git = e => {
      const r = kol.getBoundingClientRect(),
        x = ((e.clientX - r.left) / r.width) * 2 - 1,
        y = ((e.clientY - r.top) / r.height) * 2 - 1,
        l = Math.max(1, Math.hypot(x, y));
      g.d.x = -x / l;
      g.d.y = -y / l;
      g.d.kos = Math.hypot(x, y) > 0.96 && y < -0.5 ? 1 : 0;
      kol.firstChild.style.transform = `translate(${(x / l) * 38}px,${(y / l) * 38}px)`;
    };
    kol.onpointerdown = e => {
      id = e.pointerId;
      kol.setPointerCapture(id);
      git(e);
    };
    kol.onpointermove = e => {
      if (e.pointerId === id) git(e);
    };
    kol.onpointerup = kol.onpointercancel = () => {
      id = null;
      g.d.x = g.d.y = g.d.kos = 0;
      kol.firstChild.style.transform = '';
    };
    const D = (this.db = {});
    const ek = (ad, y, st, bas, bir, buy) => {
      const b = el('<button></button>');
      b.textContent = y;
      b.style.cssText = st + (buy ? `;width:${buy}px;height:${buy}px` : '');
      b.onpointerdown = e => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        b.classList.add('basili');
        bas?.();
      };
      b.onpointerup = b.onpointercancel = () => {
        b.classList.remove('basili');
        bir?.();
      };
      k.append(b);
      D[ad] = b;
    };
    const v = (a, d) => [() => (g.d[a] = d), () => (g.d[a] = 0)];
    const sg = 'right:max(18px,env(safe-area-inset-right));';
    ek('bin', 'BİN', sg + 'bottom:26px', () => g.bas('KeyF'), null, 74);
    ek('vur', 'VUR', 'right:calc(max(18px,env(safe-area-inset-right)) + 88px);bottom:22px', () => g.f.fare0?.());
    ek('zip', 'ZIPLA', 'right:calc(max(18px,env(safe-area-inset-right)) + 70px);bottom:96px', ...v('zip', 1));
    ek('kos', 'KOŞ', sg + 'bottom:114px', () => {
      g.d.kosK = !g.d.kosK;
    });
    ek('sol', '◀', 'left:max(20px,env(safe-area-inset-left));bottom:30px', ...v('dir', 1), 80);
    ek('sagb', '▶', 'left:calc(max(20px,env(safe-area-inset-left)) + 96px);bottom:30px', ...v('dir', -1), 80);
    ek('gaz', 'GAZ', sg + 'bottom:26px', ...v('gaz', 1), 84);
    ek('fren', 'FREN', 'right:calc(max(18px,env(safe-area-inset-right)) + 98px);bottom:26px', ...v('fren', 1), 74);
    ek('el', 'EL FR.', 'right:calc(max(18px,env(safe-area-inset-right)) + 92px);bottom:112px', ...v('el', 1), 56);
    ek('in', 'İN', sg + 'bottom:124px', () => g.bas('KeyF'), null, 60);
    ek('korna', 'KORNA', 'left:max(22px,env(safe-area-inset-left));bottom:124px', () => g.bas('KeyH'), null, 54);
    ek('yuk', 'YÜKSEL', sg + 'bottom:104px', ...v('yuk', 1), 70);
    ek('alc', 'ALÇAL', sg + 'bottom:24px', ...v('alc', 1), 70);
    ek('yl', '↺', 'right:calc(max(18px,env(safe-area-inset-right)) + 152px);bottom:28px', ...v('yaw', 1), 56);
    ek('yr', '↻', 'right:calc(max(18px,env(safe-area-inset-right)) + 86px);bottom:28px', ...v('yaw', -1), 56);
    ek('hin', 'İN', 'right:calc(max(18px,env(safe-area-inset-right)) + 86px);bottom:104px', () => g.bas('KeyF'), null, 56);
    const us = 'right:max(12px,env(safe-area-inset-right));';
    ek('dur', '≡', us + 'top:max(10px,env(safe-area-inset-top))', null, () => g.bas('Escape'), 44);
    ek('tel', 'TEL', us + 'top:calc(max(10px,env(safe-area-inset-top)) + 52px)', null, () => g.bas('KeyT'), 44);
    ek('kam', 'KAM', us + 'top:calc(max(10px,env(safe-area-inset-top)) + 104px)', () => g.bas('KeyV'), null, 44);
    this.kol = kol;
    this._dm = null;
  }
  dokGun(a) {
    const m = !a ? 'y' : a.hava ? 'h' : 'a';
    if (m === this._dm) return;
    this._dm = m;
    const D = this.db,
      G = { y: ['bin', 'vur', 'zip', 'kos'], a: ['sol', 'sagb', 'gaz', 'fren', 'el', 'in', 'korna'], h: ['yuk', 'alc', 'yl', 'yr', 'hin'] };
    for (const k in G) for (const b of G[k]) D[b].classList.toggle('gizli', k !== m);
    this.kol.classList.toggle('gizli', m === 'a');
    const d = this.o.girdi.d;
    for (const k in d) d[k] = 0;
  }
}
