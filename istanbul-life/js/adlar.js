// Türkçe dükkân adları, tabela çizimi. Gerçek adı bilinmeyen dükkânlara uydurma, tarafsız adlar verilir.
const S = (a, r) => a[Math.floor(r * a.length) % a.length];
const AD = [
  'Yıldız',
  'Umut',
  'Bereket',
  'Kardeşler',
  'Güven',
  'Deniz',
  'Anadolu',
  'Öz Emek',
  'Karadeniz',
  'Doğuş',
  'Mavi',
  'Yeni',
  'Merkez',
  'Huzur',
  'Çınar',
  'Ege',
  'Nur',
  'Şafak',
  'Elit',
  'Vatan',
  'Can',
  'Gül',
  'Aydın',
  'Boğaz',
  'Marmara',
  'Zirve',
  'Uğur',
  'Hilal',
  'Dostlar',
  'Sahil'
];
const EK = {
  0: ['Market', 'Bakkaliye', 'Manav', 'Gıda Pazarı', 'Şarküteri'],
  1: ['Lokantası', 'Kebap Salonu', 'Ev Yemekleri', 'Pide Salonu', 'Çorbacısı'],
  2: ['Kafe', 'Çay Ocağı', 'Kahve Evi', 'Pastanesi', 'Kıraathanesi'],
  3: ['Erkek Kuaförü', 'Berber Salonu', 'Kuaför', 'Güzellik Salonu'],
  4: ['Giyim', 'Tekstil', 'Ayakkabı', 'Moda', 'Tuhafiye'],
  5: ['Eczanesi'],
  6: ['Bankası'],
  7: ['Oto Galeri', 'Otomotiv'],
  8: ['Oto Servis', 'Oto Elektrik', 'Lastik', 'Oto Yıkama'],
  9: ['İletişim', 'Bilgisayar', 'Elektronik', 'Beyaz Eşya'],
  10: ['Hırdavat', 'Yapı Market', 'Nalbur', 'Boya'],
  11: ['Mobilya', 'Halı', 'Perde', 'Züccaciye'],
  12: ['Ekmek Fırını', 'Unlu Mamuller', 'Simit Fırını'],
  13: ['Emlak', 'Sigorta', 'Gayrimenkul'],
  14: ['Kırtasiye', 'Kitabevi'],
  15: ['Çiçekçilik', 'Hediyelik'],
  16: ['Kuyumculuk', 'Optik', 'Saat'],
  17: ['Döner', 'Tantuni', 'Çiğ Köfte', 'Büfe'],
  18: ['Spor Salonu', 'Fitness'],
  19: ['Ticaret', 'Terzi', 'Kuru Temizleme', 'Tekel Büfe', 'Pet Shop', 'Su Bayii']
};
const DAG = [0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 9, 9, 10, 11, 12, 13, 13, 14, 15, 16, 17, 17, 19, 19, 5, 8];
const REN = {
  0: ['#c2201c', '#0f7a3a', '#e07a10', '#124c9a'],
  1: ['#8c1d18', '#5a2d14', '#1f1f1f', '#b5651d'],
  2: ['#3b2a20', '#14463a', '#1c1c1e', '#6a4b2f'],
  3: ['#101820', '#7a1f3d', '#2a2a2e'],
  4: ['#1b1b1f', '#7b2d50', '#ffffff', '#20405c'],
  5: ['#ffffff'],
  6: ['#c8102e', '#0b5ba8', '#00703c'],
  7: ['#101418', '#0d3b66', '#a11212'],
  8: ['#123a6b', '#b8860b', '#222'],
  9: ['#0b57a4', '#e2001a', '#1d1d1f', '#0a7d64'],
  10: ['#e4a400', '#0f5132', '#a8201a'],
  11: ['#4a2c17', '#264653', '#7a1c1c'],
  12: ['#b8641b', '#7a3e12', '#e0a030'],
  13: ['#0f3d66', '#a01c20', '#e0b000'],
  14: ['#1f5fa8', '#d35400'],
  15: ['#2e7d4f', '#b0306a'],
  16: ['#14213d', '#5c1d2e', '#111'],
  17: ['#c21807', '#e67700', '#1c1c1c'],
  18: ['#111', '#c1121f'],
  19: ['#234', '#5b3f8c', '#8a1c1c', '#0f6e6e'],
  20: ['#1b2a41'],
  22: ['#e2001a', '#0055a5'],
  23: ['#7a1040'],
  24: ['#12357a'],
  25: ['#b3151b']
};
export const dukkanAdi = (t, s) => {
  const e = EK[t] || EK[19];
  if (t === 6) return 'ATM - Bankamatik';
  return S(AD, (s * 7.77) % 1) + ' ' + S(e, (s * 31.1) % 1);
};
const ayd = c => {
  const n = parseInt(c.length === 4 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1), 16);
  return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 150;
};
export const TABELA = {
  sec: r => DAG[Math.floor(r * 911.7) % DAG.length],
  zemin: (t, s) => S(REN[t] || REN[19], (s * 13.7) % 1),
  ciz(x, X, Y, w, h, d) {
    const z = this.zemin(d.tip, d.sd),
      a = ayd(z),
      y = a ? (d.tip === 5 ? '#c8102e' : '#1a1a1a') : d.tip === 16 || d.tip === 3 ? '#e8cf8a' : (d.sd * 5) % 1 < 0.3 ? '#ffe45c' : '#ffffff';
    x.fillStyle = z;
    x.fillRect(X, Y, w, h);
    const g = x.createLinearGradient(0, Y, 0, Y + h);
    g.addColorStop(0, 'rgba(255,255,255,.12)');
    g.addColorStop(1, 'rgba(0,0,0,.18)');
    x.fillStyle = g;
    x.fillRect(X, Y, w, h);
    let bas = X + 14;
    if (d.tip === 5) {
      x.fillStyle = '#c8102e';
      x.fillRect(X + 8, Y + 6, 52, 52);
      x.fillStyle = '#fff';
      x.font = '900 46px Arial';
      x.textAlign = 'center';
      x.fillText('E', X + 34, Y + 34);
      bas = X + 70;
    } else if ((d.sd * 11) % 1 < 0.5) {
      x.fillStyle = y;
      x.globalAlpha = 0.9;
      x.beginPath();
      x.arc(X + 34, Y + 32, 20, 0, 7);
      x.fill();
      x.globalAlpha = 1;
      x.fillStyle = z;
      x.font = '900 26px Georgia';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText((d.ad || '?')[0].toLocaleUpperCase('tr'), X + 34, Y + 34);
      bas = X + 62;
    }
    x.textBaseline = 'middle';
    x.textAlign = 'center';
    const F = ['900 $px Arial,sans-serif', 'bold $px Georgia,serif', '800 $px "Trebuchet MS",sans-serif', 'italic bold $px Georgia,serif', '700 $px Verdana,sans-serif'];
    const ad = (d.sd * 3) % 1 < 0.7 ? d.ad.toLocaleUpperCase('tr') : d.ad,
      f = S(F, (d.sd * 17) % 1);
    let p = 42;
    x.font = f.replace('$', p);
    const g2 = X + w - 10 - bas;
    while (p > 13 && x.measureText(ad).width > g2) {
      p -= 2;
      x.font = f.replace('$', p);
    }
    x.fillStyle = y;
    x.fillText(ad, bas + g2 / 2, Y + h / 2 + 2, g2);
  }
};
export const ISIM = {
  e: [
    'Ahmet',
    'Mehmet',
    'Mustafa',
    'Ali',
    'Hüseyin',
    'Hasan',
    'İbrahim',
    'Yusuf',
    'Ömer',
    'Emre',
    'Burak',
    'Murat',
    'Kemal',
    'Serkan',
    'Recep',
    'Osman',
    'Kadir',
    'Salih',
    'Bilal',
    'Cemal'
  ],
  k: ['Ayşe', 'Fatma', 'Emine', 'Zeynep', 'Hatice', 'Elif', 'Merve', 'Esra', 'Büşra', 'Sevgi', 'Hülya', 'Derya', 'Gülsüm', 'Meryem', 'Selin', 'Nurcan'],
  s: [
    'Yılmaz',
    'Kaya',
    'Demir',
    'Çelik',
    'Şahin',
    'Yıldız',
    'Aydın',
    'Öztürk',
    'Arslan',
    'Doğan',
    'Kılıç',
    'Aslan',
    'Çetin',
    'Kara',
    'Koç',
    'Kurt',
    'Özdemir',
    'Şimşek',
    'Polat',
    'Korkmaz'
  ]
};
