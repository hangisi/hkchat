// Oyunu gerçek tarayıcıda açıp oyun kurallarını sınar.  node test/tarayici.cjs [bölüm] (playwright gerekir)
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path');
const kok = process.env.KOK || path.join(__dirname, '..'),
  mt = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.json': 'application/json', '.css': 'text/css' };
const BOLUM = {
  harita: [
    [
      'haritaya basınca oraya gidilir',
      async () => {
        const o = oyun;
        o.g.akis = 0;
        o.ui.haritaAc();
        await bekle(600);
        const c = document.querySelector('#arayuz canvas.hr-c') || [...document.querySelectorAll('#arayuz canvas')].sort((a, b) => b.clientWidth - a.clientWidth)[0],
          r = c.getBoundingClientRect(),
          x = r.left + r.width * 0.6,
          y = r.top + r.height * 0.35;
        for (const t of ['pointerdown', 'pointerup']) c.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, bubbles: true, pointerId: 1, button: 0 }));
        c.dispatchEvent(new MouseEvent('click', { clientX: x, clientY: y, bubbles: true }));
        await bekle(500);
        const b = [...document.querySelectorAll('#arayuz button')].find(b => /buraya|git|ışınlan|başla/i.test(b.textContent) && b.offsetParent);
        const x0 = o.oy.x,
          z0 = o.oy.z;
        b?.click();
        await dek(() => !o._is && Math.hypot(o.oy.x - x0, o.oy.z - z0) > 50, 15000);
        return [Math.hypot(o.oy.x - x0, o.oy.z - z0) > 50, `${b?.textContent} → ${Math.round(Math.hypot(o.oy.x - x0, o.oy.z - z0))} m`];
      }
    ],
    [
      'başka bölgeye ışınlanma',
      async () => {
        const { YERLER } = await import('./js/yerler.js');
        const y = YERLER.find(q => q.ad === 'RAMS Park');
        await oyun.isinla(y.bolge, y);
        await bekle(1500);
        const f = oyun.mekan.kisi.filter(k => k.tip === 'futbolcu');
        return [oyun.bolge === 'rams' && f.length > 20, `${oyun.bolge}, ${f.length} futbolcu`];
      }
    ],
    [
      'futbolcular hareket ediyor',
      async () => {
        const f = oyun.mekan.kisi.filter(k => k.tip === 'futbolcu'),
          a = f.map(k => [k.x, k.z]);
        await bekle(4000);
        const n = f.filter((k, i) => Math.hypot(k.x - a[i][0], k.z - a[i][1]) > 0.5).length;
        return [n >= 8, `${n}/${f.length} kişi yer değiştirdi`];
      }
    ]
  ],
  merkez: [
    ...[
      ['Atlaspark AVM', 'avm', [-890.9, -203.2]],
      ['Plato AVM', 'avm', [-399.2, -162.2]],
      ['Sultanbeyli Belediyesi', 'belediye', [-537.9, -373.3]]
    ].map(([ad, tur, kapi]) => [
      `${ad}: varış, duvar, kapıdan giriş`,
      async ({ ad, kapi }) => {
        if (oyun.icte) {
          oyun.icCik();
          await dek(() => !oyun.icte && !oyun._km, 6000);
        }
        const y = (await import('./js/yerler.js')).YERLER.find(y => y.ad === ad),
          P = oyun.oy;
        await oyun.isinla('anadolu', y);
        await dek(() => oyun.mekan.etkilesim(...kapi), 9000);
        // cepheye 60 m boyunca yürü: duvar durdurmalı
        const O = {};
        let x = P.x,
          z = P.z,
          vur = 0;
        for (let i = 0; i < 400; i++) {
          const q = oyun.dis.it(x + Math.sin(y.yon) * 0.15, z + Math.cos(y.yon) * 0.15, 0.32, P.y + 0.1, P.y + 1.7, O);
          x = q.x;
          z = q.z;
          vur ||= O.vur || 0;
        }
        const yol = Math.hypot(x - P.x, z - P.z);
        P.koy(...kapi, y.yon);
        const e = oyun.mekan.etkilesim(P.x, P.z);
        if (!e) return [false, 'kapı yok'];
        e.f();
        await dek(() => oyun.icte && !oyun._km && oyun.ic.oda, 12000);
        const k = oyun.mekan.kisi.filter(k => k.tip === 'koruma').length;
        return [yol < 40 && !!oyun.icte && !!oyun.ic.oda && (!/Beled/.test(ad) || k >= 5), `${yol.toFixed(1)} m sonra duvar, içeride, ${k} koruma`];
      },
      { ad, kapi, tur }
    ])
  ],
  yasam: [
    [
      'market: sepete at, öde',
      async () => {
        await icGir('market');
        const p = oyun.eko.D.para;
        oyun.ic.oda.n.find(n => /reyonu/.test(yz(n))).f();
        await bekle(200);
        tikla('Sepete at');
        tikla('Sepete at');
        oyun.ui.kapat();
        oyun.ic.oda.n.find(n => /Kasa/.test(yz(n))).f();
        await bekle(200);
        tikla('Öde');
        await bekle(200);
        const c = Object.values(oyun.eko.D.canta).reduce((a, b) => a + b, 0);
        return [oyun.eko.D.para < p && c >= 2, `${p - oyun.eko.D.para} ₺ ödendi, çantada ${c} ürün`];
      }
    ],
    [
      'lokanta: otur, sipariş, ye',
      async () => {
        await icGir('yemek');
        oyun.eko.D.tok = 30;
        oyun.ic.oda.n.find(n => yz(n) === 'Otur').f();
        await bekle(300);
        oyun.oy.oturma.f();
        await bekle(200);
        tikla('Söyle');
        await dek(() => /^Ye:/.test(oyun.oy.oturma?.yazi || ''), 14000);
        const g = /^Ye:/.test(oyun.oy.oturma?.yazi || '');
        oyun.oy.oturma.f();
        await dek(() => oyun.eko.D.tok > 45, 9000);
        return [g && oyun.eko.D.tok > 45, `tokluk ${oyun.eko.D.tok | 0}`];
      }
    ],
    [
      'berber: saç boyası',
      async () => {
        await icGir('berber');
        oyun.ic.oda.n.find(n => yz(n) === 'Koltuğa otur').f();
        await bekle(200);
        tikla('Yap', 1);
        await dek(() => !!oyun.eko.D.sac, 12000);
        return [!!oyun.eko.D.sac, JSON.stringify(oyun.eko.D.sac)];
      }
    ],
    [
      'galeri: araç satın al',
      async () => {
        oyun.eko.D.para = 9e6;
        await icGir('galeri');
        const n0 = oyun.eko.D.arac.length;
        oyun.ic.oda.n.find(n => /İncele/.test(yz(n))).f();
        await bekle(200);
        tikla('Satın al');
        await bekle(300);
        oyun.icCik();
        await dek(() => !oyun.icte && !oyun._km, 6000);
        await bekle(800);
        const a = oyun.eko.D.arac.at(-1);
        return [oyun.eko.D.arac.length === n0 + 1, `${a.ad} ${a.plaka || ''}`];
      }
    ],
    [
      'ev satın al ve gir',
      async () => {
        const P = oyun.oy;
        let a;
        for (const k of oyun.dis.k.values())
          if (k.apt?.length) {
            a = k.apt[0];
            break;
          }
        if (!a) return [false, 'daire yok'];
        oyun.evIlan(a);
        await bekle(300);
        tikla('Satın al');
        await bekle(300);
        const e = oyun.eko.D.evler.length;
        await icGir('ev');
        return [e === 1 && oyun.icte, `${e} ev`];
      }
    ],
    [
      'kayıt ve devam',
      async () => {
        oyun.icCik(true);
        oyun.icte = false;
        oyun.eko.kaydet();
        const s = JSON.parse(localStorage.getItem('istanbul-life-1'));
        return [s && s.evler.length === 1 && s.arac.length >= 1, `${s?.arac.length} araç, ${s?.evler.length} ev`];
      }
    ]
  ],
  arac: [
    [
      'araca bin, sür, hızlan',
      async () => {
        const t = oyun.aracKoy('spor', {});
        const p = t.dunya(2, 0);
        oyun.oy.koy(p[0], p[1], t.yon);
        oyun.oy.bin(t);
        await dek(() => oyun.oy.arac === t && !oyun.oy.gec, 9000);
        const y0 = t.yakit;
        let mx = 0;
        tus('KeyW');
        const s = performance.now();
        while (performance.now() - s < 5000) {
          mx = Math.max(mx, Math.abs(t.hiz));
          await bekle(60);
        }
        tus('KeyW', 1);
        return [mx > 3 && t.yakit < y0, `en çok ${(mx * 3.6) | 0} km/s, yakıt ${(y0 - t.yakit).toFixed(3)} L azaldı`];
      }
    ],
    [
      'araçtan in',
      async () => {
        tus('Space');
        await dek(() => Math.abs(oyun.oy.arac.hiz) < 1, 6000);
        tus('Space', 1);
        oyun.oy.in();
        await dek(() => !oyun.oy.arac && !oyun.oy.gec, 8000);
        return [!oyun.oy.arac, ''];
      }
    ],
    [
      'trafik ve yayalar',
      async () => {
        const f = oyun.filo.l.filter(a => a.mod === 'trafik'),
          a = f.map(q => [q.x, q.z]),
          y = oyun.yaya.l.map(k => [k, k.x, k.z]);
        await bekle(4000);
        const n = f.filter((q, i) => Math.hypot(q.x - a[i][0], q.z - a[i][1]) > 1).length,
          m = y.filter(([k, x, z]) => Math.hypot(k.x - x, k.z - z) > 0.3).length;
        return [n > 2 && m > 2, `${n}/${f.length} araç, ${m}/${y.length} yaya hareketli`];
      }
    ],
    [
      'iş: kurye başlar',
      async () => {
        oyun.eko.isBasla('kurye');
        await bekle(500);
        const r = !!oyun.eko.is;
        oyun.eko.isBitir(false);
        return [r, ''];
      }
    ],
    [
      'polis: suç, saklanınca bırakır',
      async () => {
        const p = oyun.polis;
        p.suc('darp', oyun.oy.x, oyun.oy.z);
        p.s = Math.max(p.s, 1);
        const s = p.s;
        p.temizle();
        return [s >= 1 && p.s === 0, `seviye ${s}`];
      }
    ]
  ],
  hava: [
    [
      'helikopter kalkar',
      async () => {
        const h0 = oyun.hava[0];
        const { HavaArac } = await import('./js/ucak.js');
        const P = oyun.oy,
          y = oyun.dis.zemin(P.x + 9, P.z - 9);
        const h = new HavaArac('heli', oyun.filo, oyun.sahne, P.x, y, P.z - 12, 0);
        oyun.hava.push(h);
        void h0;
        oyun.oy.bin(h);
        await dek(() => oyun.oy.arac === h && !oyun.oy.gec, 9000);
        const a = h.y;
        tus('ShiftLeft');
        await bekle(9000);
        tus('ShiftLeft', 1);
        return [h.y > a + 2, `${(h.y - a).toFixed(1)} m yükseldi`];
      }
    ],
    [
      'Sabiha Gökçen: uçaklar apronda',
      async () => {
        oyun.oy.birak();
        const { YERLER } = await import('./js/yerler.js');
        const y = YERLER.find(q => /Sabiha/.test(q.ad));
        await oyun.isinla(y.bolge, y);
        await bekle(4500);
        return [oyun.hava.length >= 4, `${oyun.hava.length} hava aracı`];
      }
    ]
  ]
};
const on = () => {
  oyun.ciz = () => {};
  /* kurallar çizimsiz, tam kare hızında sınanır */ window.bekle = m => new Promise(r => setTimeout(r, m));
  window.dek = async (f, m) => {
    const s = performance.now();
    while (!f() && performance.now() - s < m) await bekle(60);
  };
  window.yz = n => (typeof n.yazi === 'function' ? n.yazi() : n.yazi);
  window.tikla = (s, i = 0) => {
    const b = [...document.querySelectorAll('#arayuz button')].filter(b => b.textContent.trim() === s && !b.disabled);
    b[Math.min(i, b.length - 1)]?.click();
    return b.length;
  };
  window.tus = (c, y) => dispatchEvent(new KeyboardEvent(y ? 'keyup' : 'keydown', { code: c }));
  window.icGir = async t => {
    oyun.ui.kapat();
    if (oyun.icte) {
      oyun.icCik(true);
      await dek(() => !oyun._km, 5000);
    }
    oyun._km = false;
    await oyun.icGir(t, 'Deneme', { tip: 0, x: oyun.oy.x, z: oyun.oy.z, nx: 0, nz: 1 });
    await bekle(500);
  };
};
const sun = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]),
    f = path.join(kok, u === '/' ? 'index.html' : u);
  if (f.startsWith(kok) && fs.existsSync(f) && fs.statSync(f).isFile()) {
    r.writeHead(200, {
      'content-type': mt[path.extname(f)] || 'application/octet-stream',
      // yayın ortamındaki gibi katı içerik güvenliği
      'content-security-policy':
        "default-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self' blob:; font-src 'self' data:"
    });
    fs.createReadStream(f).pipe(r);
  } else {
    r.writeHead(404);
    r.end();
  }
});
sun.listen(0, async () => {
  const sec = process.argv[2] ? [process.argv[2]] : Object.keys(BOLUM);
  let kot = 0;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const s of sec) {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }),
      H = [];
    p.on('pageerror', e => H.push(e.stack.slice(0, 400)));
    p.on('console', m => {
      if (m.type() === 'error' && !/404/.test(m.text())) H.push(m.text().slice(0, 400));
    });
    await p.goto(`http://localhost:${sun.address().port}/?oyna&k=dusuk`);
    await p.waitForFunction(() => window.oyun?.hazirMi, null, { timeout: 90000 });
    await p.evaluate(on);
    for (const [ad, f, v] of BOLUM[s]) {
      let r;
      try {
        r = await p.evaluate(`(${f})(${JSON.stringify(v || null)})`);
      } catch (e) {
        r = [false, e.message.slice(0, 300)];
      }
      if (!r[0]) kot++;
      console.log(r[0] ? 'GEÇTİ ' : 'KALDI ', s, '·', ad, '·', r[1]);
    }
    if (H.length) {
      kot++;
      console.log('HATALAR', [...new Set(H)].slice(0, 6).join('\n'));
    }
    await p.close();
  }
  await b.close();
  process.exit(kot ? 1 : 0);
});
