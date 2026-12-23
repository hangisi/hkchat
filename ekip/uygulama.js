/* HK Ekip Portalı: tek sayfalık uygulama. Veriler veri.js'te, kişisel kayıtlar bu cihazın tarayıcısında. */
{
  const V = window.VERI, $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const ESKI = 'https://hk-orhan-ekip.orhansipalli34.chatgpt.site/';   // etap takibi, sohbet ve yapay zekâ hâlâ burada

  /* ---------- kayıt ---------- */
  const oku = (k, y) => { try { const x = JSON.parse(localStorage.getItem('hkp:' + k)); return x ?? y; } catch { return y; } };
  const yaz = (k, d) => { try { localStorage.setItem('hkp:' + k, JSON.stringify(d)); } catch { bildir('Tarayıcı kayda izin vermedi. Değişiklik bu sekme kapanınca silinir.'); } };
  const K = { fav: oku('fav', []), say: oku('say', {}), son: oku('son', []), ekle: oku('ekle', []), duzen: oku('duzen', {}), cop: oku('cop', []), notlar: oku('notlar', []), hesap: oku('hesap', { satir: {}, butce: '', ad: '' }), olay: oku('olay', []), tablo: oku('tablo', {}), menu: oku('menu', { sira: [], gizli: [] }) };
  const kaydet = k => yaz(k, K[k]);

  /* ---------- yardımcılar ---------- */
  const kac = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', '’': "'" };
  const sade = s => String(s).toLocaleLowerCase('tr').replace(/[çğıöşüâîû’]/g, c => TR[c]);
  const tl = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
  const ik = (a, c = 'ik') => `<svg class="${c}" aria-hidden="true"><use href="#i-${a}"/></svg>`;
  const tekSatir = s => s.replace(/\s+/g, ' ').trim();
  const kimlik = () => 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  function vurgula(metin, ara) {
    const ps = sade(ara).split(/\s+/).filter(p => p.length > 1); if (!ps.length) return kac(metin);
    const s = sade(metin); if (s.length !== metin.length) return kac(metin);
    const im = new Uint8Array(metin.length);
    for (const p of ps) for (let i = s.indexOf(p); i >= 0; i = s.indexOf(p, i + p.length)) im.fill(1, i, i + p.length);
    let o = '', a = 0; for (let i = 0; i < metin.length; i++) { if (im[i] !== a) { o += im[i] ? '<mark>' : '</mark>'; a = im[i]; } o += kac(metin[i]); }
    return o + (a ? '</mark>' : '');
  }
  const uyar = (metin, ara) => { const s = sade(metin); return sade(ara).split(/\s+/).filter(Boolean).every(p => s.includes(p)); };

  const SIMGE = {
    ana: '<path d="M4 20V10l8-6.5L20 10v10h-5v-6H9v6z"/>', mesaj: '<path d="M4 5h16v11H10l-4.5 4v-4H4zM8 9h8M8 12.5h5"/>', komut: '<path d="M15 4 9 20M5 8l-3 4 3 4M19 8l3 4-3 4"/>',
    hesap: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/>', proje: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 17 5-5 4 4 3-3 4 4M15.5 9h.01"/>',
    vakit: '<path d="M4 20h16M6 20v-7a6 6 0 0 1 12 0v7M12 7V3M12 3l2 1"/>', arac: '<path d="M14 6a4 4 0 0 1 5.5-2.8L17 6l1 1 2.8-2.5A4 4 0 0 1 15 10l-8.5 9.5a2 2 0 0 1-3-3L13 8.5"/>', not: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5"/>',
    kullanim: '<path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/>', dis: '<path d="M8 5h11v11M19 5 6 18"/>', ara: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>', kapat: '<path d="m6 6 12 12M18 6 6 18"/>',
    kopya: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>', yildiz: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z"/>', kalem: '<path d="m4 20 1-4L16 5l3 3L8 19zM14 7l3 3"/>',
    sol: '<path d="m14.5 5-7 7 7 7"/>', sag: '<path d="m9.5 5 7 7-7 7"/>', yukari: '<path d="m6 14.5 6-6 6 6"/>', asagi: '<path d="m6 9.5 6 6 6-6"/>', goz: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    zeytin: '<path d="M5 21C7 13 11 8 19 4M10.5 11.5C7 11.5 5 9.500 5 6.500c3.500 0 5.500 2 5.500 5zM13 14c0-3 2.500-4.500 6.500-4.500C19.500 13 17 14.500 13 14zM14 7.500C12.500 6 12.500 4 14 2.500 15.500 4 15.500 6 14 7.500z"/>', damla: '<path d="M12 3s6 6.500 6 10.500a6 6 0 0 1-12 0C6 9.500 12 3 12 3zM9.500 14a2.600 2.600 0 0 0 2.500 2.500"/>', zeka: '<rect x="6" y="6" width="12" height="12" rx="2.500"/><path d="M12 9.300 12.800 11.200 14.700 12 12.800 12.800 12 14.700 11.200 12.800 9.300 12 11.200 11.200zM9.500 6V3M14.500 6V3M9.500 21v-3M14.500 21v-3M6 9.500H3M6 14.500H3M21 9.500h-3M21 14.500h-3"/>', ekip: '<circle cx="9" cy="8.500" r="3.300"/><path d="M3 20c0-4 2.500-6 6-6s6 2 6 6M15.500 5.500a3.200 3.200 0 0 1 0 6M17.500 14.500c2.300.6 3.500 2.500 3.500 5.500"/>',
    telefon: '<path d="M6 3.500h3l1.500 4-2 1.500a11 11 0 0 0 6 6l1.500-2 4 1.500v3a2 2 0 0 1-2.200 2A16 16 0 0 1 4 5.700 2 2 0 0 1 6 3.500z"/>', radyo: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M6 9l10-5"/><circle cx="15.500" cy="14.500" r="2.500"/><path d="M6.500 13h4M6.500 16h4"/>', tablo: '<rect x="3.500" y="4.500" width="17" height="15" rx="2"/><path d="M3.500 9.500h17M3.500 14.500h17M9.500 9.500v10"/>', bag: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>', dunya: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>', ceviri: '<path d="M3 6h9M7.500 4v2M10 6c-.5 4-3 7-6.500 8.500M5 9c1 2.500 3 4.500 6 5.500M12.500 20l4-10 4 10M14 17h5"/>', saat: '<path d="M4 5v4.500h4.500M4.500 9A8.300 8.300 0 1 1 3.700 13M12 8v4.500l3 2"/>', soru: '<circle cx="12" cy="12" r="8.500"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 16.500h.01"/>', kalkan: '<path d="M12 3 5 5.500V11c0 5 3 8 7 10 4-2 7-5 7-10V5.500zM9 11.800l2.200 2.200 4-4"/>', sirala: '<path d="M8 5v14M8 19l-3-3M8 19l3-3M16 19V5M16 5l-3 3M16 5l3 3"/>',
    gonder: '<path d="M4 12 20 4l-5 16-3.500-6.500zM11.500 13.500 20 4"/>', mik: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', tamam: '<path pathLength="1" d="m5 12.500 4.500 4.500L19 7.500"/>', sesli: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',
    isik: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', arti: '<path d="M12 5v14M5 12h14"/>', cal: '<path d="M8 5v14l11-7z"/>', dur: '<path d="M8 5v14M16 5v14"/>', cop: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', geri: '<path d="M4 10h10a5 5 0 0 1 0 10h-3M4 10l4-4M4 10l4 4"/>'
  };
  $('#simgeler').innerHTML = Object.entries(SIMGE).map(([k, p]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${p}</symbol>`).join('');

  /* ---------- hareket ---------- */
  const sakin = matchMedia('(prefers-reduced-motion:reduce)');
  /* Görünümü değiştirirken eski ve yeni hâl arasında yumuşak geçiş; destek yoksa doğrudan çizer */
  const gecis = f => { if (!document.startViewTransition || sakin.matches || document.hidden) { f(); return null; } const g = document.startViewTransition(f); g.ready.catch(() => {}); g.finished.catch(() => {}); return g; };
  const yumusak = t => 1 - (1 - t) ** 3;
  function sayGit(el, once, simdi, bicim) {
    if (!el) return; if (sakin.matches || once === simdi) return void (el.textContent = bicim(simdi));
    const b = performance.now(), adim = z => { if (!el.isConnected) return; const t = Math.min(1, (z - b) / 450); el.textContent = bicim(once + (simdi - once) * yumusak(t)); if (t < 1) requestAnimationFrame(adim); }; requestAnimationFrame(adim);
  }
  /* Kendiliğinden akan şerit: üzerine gelince yavaşlayıp durur, sürüklenir, oklarla ilerler */
  let akis = null;
  function akisKur(kutu) {
    akis = null; const yol = kutu?.firstElementChild; if (!yol) return;
    if (sakin.matches) return kutu.classList.add('elle');
    const HIZ = .045, yari = yol.scrollWidth / 2, sure = yari / HIZ, a = yol.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${-yari}px,0,0)` }], { duration: sure, iterations: Infinity });
    a.currentTime = sure * 2;   // geriye sürüklenince başa dayanmasın
    let acik = oku('akis', true), ustte = false, tut = null, sonra = 0, surdu = false, kare = 0;
    const it = px => { let t = a.currentTime - px / HIZ; if (t < sure) t += sure; a.currentTime = t; };
    const hizla = h => { cancelAnimationFrame(kare); const b = performance.now(), h0 = a.playbackRate, ad = z => { const t = Math.min(1, (z - b) / 380); a.playbackRate = h0 + (h - h0) * yumusak(t); if (t < 1) kare = requestAnimationFrame(ad); }; kare = requestAnimationFrame(ad); };
    const ayar = () => hizla(acik && !ustte && !tut ? 1 : 0);
    if (!acik) a.playbackRate = 0;
    kutu.onpointerenter = e => { if (e.pointerType === 'mouse') { ustte = true; ayar(); } };
    kutu.onpointerleave = e => { if (e.pointerType === 'mouse') { ustte = false; ayar(); } };
    kutu.onpointerdown = e => { if (e.button) return; cancelAnimationFrame(sonra); surdu = false; tut = { x: e.clientX, x0: e.clientX, z: e.timeStamp, v: 0 }; ayar(); };
    kutu.onpointermove = e => { if (!tut) return; const d = e.clientX - tut.x; if (!surdu && Math.abs(e.clientX - tut.x0) < 6) return; if (!surdu) { surdu = true; try { kutu.setPointerCapture(e.pointerId); } catch { } } it(d); tut.v = .7 * tut.v + .3 * d / Math.max(1, e.timeStamp - tut.z); tut.x = e.clientX; tut.z = e.timeStamp; };
    const birak = () => { if (!tut) return; let v = surdu ? tut.v : 0; tut = null; let z0 = performance.now(); const kay = z => { const dt = Math.min(40, z - z0); z0 = z; it(v * dt); v *= .994 ** dt; if (Math.abs(v) > .03 && !tut && kutu.isConnected) sonra = requestAnimationFrame(kay); else ayar(); }; if (Math.abs(v) > .03) sonra = requestAnimationFrame(kay); else ayar(); };
    kutu.onpointerup = kutu.onpointercancel = birak;
    kutu.addEventListener('click', e => { if (surdu) { e.stopPropagation(); e.preventDefault(); surdu = false; } }, true);
    kutu.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); it(-e.deltaX); } }, { passive: false });
    kutu.ondragstart = e => e.preventDefault();
    kutu.addEventListener('focusin', e => { if (!e.target.matches(':focus-visible')) return; ustte = true; ayar(); kutu.scrollLeft = 0; const k = e.target.getBoundingClientRect(), c = kutu.getBoundingClientRect(); if (k.left < c.left + 20 || k.right > c.right - 20) it(c.left + 60 - k.left); });
    kutu.addEventListener('focusout', () => { ustte = false; ayar(); });
    new IntersectionObserver(([g]) => { kutu.classList.toggle('gorunur', g.isIntersecting); if (g.isIntersecting) a.play(); else a.pause(); }).observe(kutu);
    akis = {
      get acik() { return acik; },
      cevir() { acik = !acik; ustte = false; yaz('akis', acik); ayar(); },
      kaydir(yon) { cancelAnimationFrame(sonra); const top = yon * Math.min(kutu.clientWidth * .8, 950), b = performance.now(); let gitti = 0; const ad = z => { const t = Math.min(1, (z - b) / 650), h = top * yumusak(t); it(-(h - gitti)); gitti = h; if (t < 1) sonra = requestAnimationFrame(ad); }; sonra = requestAnimationFrame(ad); }
    };
  }
  /* Kopyalanan düğme kısa süre onay işaretine döner */
  const onayla = el => { const u = el?.closest('li')?.querySelector('.simge[data-kopya] use, .is [data-kopya] use') || el?.querySelector('use'); if (!u || u.dataset.eski) return; u.dataset.eski = u.getAttribute('href'); u.setAttribute('href', '#i-tamam'); const s = u.closest('svg'); s.classList.add('onay'); el.closest('li')?.classList.add('kopyalandi'); setTimeout(() => { u.setAttribute('href', u.dataset.eski); delete u.dataset.eski; s.classList.remove('onay'); el.closest('li')?.classList.remove('kopyalandi'); }, 1300); };

  let bilT;
  function bildir(m, geri) {
    const b = $('#bildirim'); b.innerHTML = `<span>${kac(m)}</span>`;
    if (geri) { const d = document.createElement('button'); d.type = 'button'; d.textContent = 'Geri al'; d.onclick = () => { geri(); b.classList.remove('gor'); }; b.append(d); }
    b.classList.add('gor'); clearTimeout(bilT); bilT = setTimeout(() => b.classList.remove('gor'), geri ? 6000 : 2400);
  }
  async function kopyala(metin, ne = 'Kopyalandı') {
    try { await navigator.clipboard.writeText(metin); }
    catch {
      const kutu = $('dialog[open]') || document.body, t = document.createElement('textarea'); t.value = metin; t.style.cssText = 'position:fixed;opacity:0'; kutu.append(t); t.select();
      const ok = document.execCommand('copy'); t.remove();
      if (!ok) { bildir('Tarayıcı kopyalamaya izin vermedi. Metni seçip elle kopyala.'); return false; }
    }
    bildir(ne); return true;
  }
  const kullan = id => { K.say[id] = (K.say[id] || 0) + 1; K.son = [id, ...K.son.filter(x => x !== id)].slice(0, 30); kaydet('say'); kaydet('son'); olay('kopya', id); };
  const olay = (tur, id) => { K.olay = [{ tur, id, z: Date.now() }, ...K.olay].slice(0, 200); kaydet('olay'); };

  /* ---------- kütüphane verisi ---------- */
  const ozgun = new Map([...V.mesajlar, ...V.komutlar].map(x => [x.id, x]));
  const oge = id => { const x = ozgun.get(id) || K.ekle.find(y => y.id === id); return x && { ...x, metin: K.duzen[id] ?? x.metin }; };
  const hepsi = tur => (tur === 'komut' ? V.komutlar : [...K.ekle, ...V.mesajlar]).map(x => oge(x.id));
  const katAd = id => V.kategoriler.find(k => k.id === id)?.ad || 'Eklediklerim';
  const adi = x => x.etiket || tekSatir(x.metin);
  async function ogeKopyala(id) {
    const x = oge(id); if (!x) return;
    if (x.gorsel) return gorselKopyala(x);
    if (await kopyala(x.metin, x.etiket ? x.etiket + ' kopyalandı' : 'Mesaj kopyalandı')) kullan(id);
  }
  async function gorselKopyala(x) {
    try {
      const png = fetch(x.gorsel).then(r => r.blob()).then(createImageBitmap).then(b => new Promise(ok => { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); c.toBlob(ok, 'image/png'); }));
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); bildir('Görsel kopyalandı'); kullan(x.id);
    } catch { bildir('Görsel kopyalanamadı. Üzerine sağ tıklayıp ya da basılı tutup kopyala.'); }
  }

  /* ---------- vakit ---------- */
  const istanbul = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date()).map(x => [x.type, +x.value])); return { y: p.year, a: p.month, g: p.day, dk: p.hour * 60 + p.minute }; };
  const gunKay = (t, n) => { const d = new Date(Date.UTC(t.y, t.a - 1, t.g + n)); return { y: d.getUTCFullYear(), a: d.getUTCMonth() + 1, g: d.getUTCDate() }; };
  const tarihYaz = (t, o) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'UTC', ...o }).format(new Date(Date.UTC(t.y, t.a - 1, t.g)));
  function siradaki() {
    const t = istanbul(), b = VAKIT.gun(t.y, t.a, t.g); let i = b.findIndex(v => v > t.dk), kalan;
    if (i < 0) { const y = gunKay(t, 1); i = 0; const v = VAKIT.gun(y.y, y.a, y.g)[0]; kalan = v + 1440 - t.dk; return { t, b, i, saat: v, kalan, simdi: 5 }; }
    return { t, b, i, saat: b[i], kalan: b[i] - t.dk, simdi: (i + 5) % 6 };
  }
  const kalanYaz = k => (k >= 60 ? Math.floor(k / 60) + ' sa ' : '') + (k % 60 || k < 60 ? k % 60 + ' dk' : '') + ' kaldı';
  const yaklasan = n => { const t = istanbul(), bug = Date.UTC(t.y, t.a - 1, t.g); return V.gunler.map(g => ({ ...g, kalan: Math.round((Date.parse(g.bas + 'T00:00:00Z') - bug) / 864e5) })).filter(g => g.kalan >= 0).slice(0, n); };
  const gunlerHTML = n => `<ul class="gunler">${yaklasan(n).map((g, i) => { const [y, a, d] = g.bas.split('-').map(Number); return `<li class="${i ? '' : 'yakin'}"><b>${g.kalan || 'Bugün'}${g.kalan ? '<small>gün</small>' : ''}</b><span>${kac(g.ad)}<br><span class="soluk kucukyazi">${tarihYaz({ y, a, g: d }, { day: 'numeric', month: 'long', weekday: 'long' })}</span></span></li>`; }).join('')}</ul>`;

  /* ---------- özel günler ---------- */
  /* Tarihler veri.js'teki Diyanet takviminden gelir. Kandil görünümü ertesi sabah 08.00'e kadar sürer. */
  const HAYIRLI = ['KANDİLİNİZ', 'MÜBAREK OLSUN'];
  const OZEL = {
    regaib: { ad: 'Regaib Kandili', ne: 'Asılı kandiller', yazi: HAYIRLI, ara: 'Kandil', soz: ['Her iyilik bir sadakadır.', 'Hadislerle İslam, Diyanet', 'https://hadislerleislam.diyanet.gov.tr/sayfa.php?CILT=2&SAYFA=488'] },
    mirac: { ad: 'Miraç Kandili', ne: 'Yükselen yıldızlar', yazi: HAYIRLI, ara: 'Kandil', soz: ['Kulun Rabbine en yakın olduğu an secde hâlidir.', 'Diyanet, 100 Hadis-i Şerif', 'https://dinhizmetleri.diyanet.gov.tr/ResimKitapligi/Ha%E2%80%8Bdis%20Metinleri%20%28100%20Hadis-i%20%C5%9Eerif%29.pdf'] },
    berat: { ad: 'Berat Kandili', ne: 'Kapıdan yayılan halkalar', yazi: HAYIRLI, ara: 'Kandil', soz: ['Her insan hata yapar; hata yapanların en hayırlısı ise hatasına tövbe edendir.', 'Diyanet İşleri Başkanlığı', 'https://diyanet.gov.tr/tr-TR/Kurumsal/Detay/38277'] },
    ramazan: { ad: 'Ramazan', ne: 'Fenerler ve yıldızlar', yazi: ['HOŞ GELDİN', 'RAMAZAN'], ara: 'Kumanya' },
    kadir: { ad: 'Kadir Gecesi', ne: 'Gökten inen ışık', yazi: ['KADİR GECENİZ', 'MÜBAREK OLSUN'], ara: 'Kandil', soz: ['Allah’ım! Sen affedicisin, Kerîm’sin, affetmeyi seversin, beni de affet.', 'Diyanet İşleri Başkanlığı', 'https://diyanet.gov.tr/tr-TR/Kurumsal/Detay/28343'] },
    'ramazan-bayrami': { ad: 'Ramazan Bayramı', ne: 'Açılan yıldız çiçekler', yazi: ['BAYRAMINIZ', 'MÜBAREK OLSUN'], ara: 'Bayram' },
    kurban: { ad: 'Kurban Bayramı', ne: 'Altın yıldız çiçekler', yazi: ['BAYRAMINIZ', 'MÜBAREK OLSUN'], ara: 'Kurban' },
    mevlid: { ad: 'Mevlid Kandili', ne: 'Süzülen gül yaprakları', yazi: HAYIRLI, ara: 'Kandil', soz: ['Ben güzel ahlakı tamamlamak için gönderildim.', 'Diyanet İşleri Başkanlığı', 'https://www.diyanet.gov.tr/icerik/44051'] }
  };
  const ozelAnahtar = ad => Object.keys(OZEL).find(k => OZEL[k].ad === ad);
  let deneme = null;   // Görünüm sayfasında denenen gün; kaydedilmez, portal kapanınca biter
  function ozelGun() {
    if (deneme) return deneme; if (!oku('ozelGun', true)) return '';
    const t = istanbul(), iki = n => String(n).padStart(2, '0'), z = `${t.y}-${iki(t.a)}-${iki(t.g)}T${iki(t.dk / 60 | 0)}:${iki(t.dk % 60)}`;
    const l = V.gunler.filter(g => g.bas + 'T00:00' <= z && z < g.bit).sort((a, b) => (a.tur === 'ramazan') - (b.tur === 'ramazan')); return l[0] ? ozelAnahtar(l[0].ad) || '' : '';
  }

  /* ---------- arama (ana sayfa ve Ctrl K ortak) ---------- */
  /* Menü: [adres, ad, simge, sayı] — dördüncü değer yerine dis: '#...' verilirse mevcut portalın o bölümü açılır */
  const MENU = [
    ['Mesaj', [['mesajlar', 'Hazır mesajlar', 'mesaj', V.mesajlar.length], ['komutlar', 'Komut kısayolları', 'komut', V.komutlar.length], ['hesap', 'Bağış hesaplama', 'hesap'], ['projeler', 'Projeler', 'proje', V.projeler.length], ['favoriler', 'Favoriler', 'yildiz'], ['ceviri', 'Mesaj çevirisi', 'ceviri'], ['yazim', 'Yazım düzeltici', 'kalem'], ['telefon', 'Telefon temizleyici', 'telefon']]],
    ['Takip', [['x-gazze', 'Gazze etap takibi', 'zeytin', '#yolculuk'], ['x-su', 'Hisseli su kuyusu', 'damla', '#hisseli-su'], ['atlas', 'Yardım atlası', 'dunya'], ['kaynaklar', 'Tablo kaynakları', 'tablo']]],
    ['Ekip', [['asistan', 'HK Yapay Zekâ', 'zeka'], ['x-ekip', 'Ekip mesajlaşması', 'ekip', ''], ['x-pano', 'Yönetici ekip panosu', 'kalkan', '#yonetici-ekip']]],
    ['Vakit', [['namaz', 'Namaz vakitleri', 'vakit'], ['radyo', 'Kur’an radyosu', 'radyo']]],
    ['Bana özel', [['notlar', 'Not defteri', 'not'], ['istatistik', 'İstatistikler', 'kullanim'], ['hareketler', 'Son hareketler', 'saat'], ['gecmis', 'Mesaj geçmişi', 'geri'], ['baglantilar', 'Bağlantılar ve yedek', 'bag']]],
    ['Portal', [['gorunum', 'Görünüm ve tema', 'isik'], ['tanitim', 'Portal tanıtımı', 'soru'], ['sirala', 'Sekmeleri sırala', 'sirala']]]
  ];
  const disMi = x => typeof x[3] === 'string';
  const SAYFALAR = [['ana', 'Ana sayfa'], ...MENU.flatMap(g => g[1])];
  const dis = url => { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.click(); }, disAc = id => dis(ESKI + SAYFALAR.find(x => x[0] === id)[3]);
  const BAGLAR = [['Hayır Kapısı', 'https://www.hayirkapisi.org.tr/', 'Dernek sitesi', 'hk'], ['Stk pro', 'https://hayirkapisi.stkpro.tr/panel', 'Yönetim paneli', 'stk'], ['MonoChat', 'https://app.monochat.ai/tenants/hayirkapisiinsaniyardimdernegi?tab=messages&sessionTab=opened', 'Mesaj ekranı', 'mono'], ['Drive', 'https://drive.google.com/', 'Google Drive dosyaları', 'drive']];
  const logo = k => `<span class="lg lg-${k}">${k === 'hk' ? '<svg viewBox="96 40 320 354" aria-hidden="true"><use href="#kapi-isaret"/></svg>' : k === 'tablo' ? ik('tablo') : `<img src="img/logo-${k}.${k === 'stk' ? 'webp' : 'svg'}" alt="">`}</span>`;
  const bagKart = ([ad, url, ne, k]) => `<a class="bagkart isikli" data-lg="${k}" href="${kac(url)}" ${url[0] === '#' ? '' : 'target="_blank" rel="noopener"'}>${logo(k)}<span><b>${ad}</b><small>${ne}</small></span></a>`;
  const kisaHTML = () => BAGLAR.map(([ad, url, , k]) => `<a href="${kac(url)}" target="_blank" rel="noopener" title="${ad}" aria-label="${ad}">${logo(k)}</a>`).join('');
  /* Ekrana ilk girişte kartların kenarından bir ışık geçer */
  const isilt = kok => { const g = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('geldi'); g.unobserve(x.target); } }), { threshold: .6 }); $$('.bagkart', kok).forEach((x, i) => { x.style.setProperty('--sira', i); g.observe(x); }); };
  const tarAd = x => `${x.ad} (${x.bolge.replace(' · ', ', ')})`;
  function aramaYap(q) {
    q = q.trim(); if (!q) return [];
    const s = sade(q), o = [], puan = (m, taban) => taban + (sade(m).startsWith(s) ? 5 : 0) + (sade(m).includes(s) ? 3 : 0);
    for (const [id, ad] of SAYFALAR) if (uyar(ad, q)) o.push({ p: puan(ad, 1), b: ad, a: 'Bölüm', e: 'Aç', f: () => { if (id.startsWith('x-')) disAc(id); else location.hash = id; } });
    for (const [ad, url, ne] of BAGLAR) if (uyar(ad + ' ' + ne, q)) o.push({ p: puan(ad, 2), b: ad, a: ne, e: 'Aç', f: () => dis(url) });
    for (const x of hepsi('komut')) if (!K.cop.includes(x.id) && uyar(x.etiket + ' ' + x.metin, q)) o.push({ p: puan(x.etiket.slice(s[0] === '/' ? 0 : 1), 2), b: x.etiket, a: tekSatir(x.metin), e: 'Kopyala', f: () => ogeKopyala(x.id) });
    for (const x of hepsi('mesaj')) if (!K.cop.includes(x.id) && uyar(x.metin + ' ' + katAd(x.kat), q)) o.push({ p: puan(x.metin, 2) + Math.min(3, K.say[x.id] || 0), b: tekSatir(x.metin), a: katAd(x.kat), e: 'Kopyala', f: () => ogeKopyala(x.id) });
    for (const x of V.tarifeler) if (uyar(x.ad + ' ' + x.bolge + ' ' + x.grup, q)) o.push({ p: puan(x.ad, 2.5), b: tarAd(x), a: `${tl(x.fiyat)} / ${x.birim}`, e: 'Hesaba ekle', f: () => { adetVer(x.id, (K.hesap.satir[x.id]?.a || 0) + 1); location.hash = 'hesap'; if (sayfa === 'hesap') ciz(); } });
    V.projeler.forEach((x, i) => { if (uyar(x.ad + ' ' + x.ara.join(' '), q)) o.push({ p: puan(x.ad, 1.5), b: x.ad, a: 'Proje', e: 'Aç', f: () => projeAc(i) }); });
    return [...o.sort((a, b) => b.p - a.p).slice(0, 13), ...(q.length > 3 && q[0] !== '/' ? [{ b: `Yapay zekâya sor: ${q}`, a: 'HK Yapay Zekâ', e: 'Sor', f: () => zekayaGit(q) }] : [])];
  }
  function aramaKur(giris, kutu, bitti = () => {}) {
    let son = [], od = 0;
    const cizS = () => { kutu.innerHTML = giris.value.trim() ? (son.length ? son.map((x, i) => `<button type="button" class="${i === od ? 'odak' : ''}" data-i="${i}"><b>${vurgula(x.b.slice(0, 140), giris.value)}</b><small>${kac(x.a.slice(0, 120))}</small><em>${x.e}</em></button>`).join('') : `<p class="yok">“${kac(giris.value)}” için sonuç yok. Daha kısa bir kelime dene, örneğin “kuyu”.</p>`) : ''; };
    const sec = i => { const x = son[i]; if (!x) return; giris.value = ''; son = []; cizS(); bitti(); x.f(); };
    giris.oninput = () => { son = aramaYap(giris.value); od = 0; cizS(); };
    giris.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); od = Math.max(0, Math.min(son.length - 1, od + (e.key === 'ArrowDown' ? 1 : -1))); cizS(); $('.odak', kutu)?.scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); sec(od); }
      else if (e.key === 'Escape' && giris.value) { e.preventDefault(); giris.value = ''; giris.oninput(); }
    };
    kutu.onclick = e => { const b = e.target.closest('[data-i]'); if (b) sec(+b.dataset.i); };
  }
  const araP = $('#araPencere'); aramaKur($('#araGiris'), $('#araSonuc'), () => araP.close());
  const araAc = () => { if (sayfa === 'ana' && !matchMedia('(max-width:900px)').matches) { scrollTo(0, 0); $('#kapiGiris').focus(); } else if (!araP.open) { araP.showModal(); $('#araGiris').focus(); } };
  $('#araAc').onclick = araAc;
  addEventListener('keydown', e => {
    const yazi = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); araAc(); }
    else if (e.key === 'Escape' && $('.duzen.acik')) duzenKapat();
    else if (e.key === '/' && !yazi && !$('dialog[open]')) { e.preventDefault(); araAc(); }
  });
  for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-kapat]')) d.close(); });

  /* ---------- sayfalar ---------- */
  const S = {};
  let sayfa = '', birakSayfa = () => {};

  /* Ana sayfa: kapı saati */
  function kapiSaati() {
    const s = siradaki(), bas = s.b[0], son = s.b[5], yer = v => (v - bas) / (son - bas) * 100, yol = 'M80 372V196q0-26 19-43L220 36l121 117q19 17 19 43v176';
    const doluluk = Math.max(0, Math.min(100, yer(s.t.dk)));
    const olc = document.createElementNS('http://www.w3.org/2000/svg', 'path'); olc.setAttribute('d', yol); const uz = olc.getTotalLength();
    const nokta = s.b.map((v, i) => {
      const p = olc.getPointAtLength(uz * yer(v) / 100), tepe = Math.abs(p.x - 220) < 34, sol = p.x < 220, simdi = i === s.i;
      const x = tepe ? p.x : p.x + (sol ? -22 : 22), y = tepe ? p.y - 38 : p.y - (i === 0 || i === 5 ? 32 : 6), a = tepe ? 'middle' : sol ? 'end' : 'start';
      return `<g class="${simdi ? 'simdi' : ''}"><circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${simdi ? 9 : 6}" fill="${simdi ? 'var(--pirinc)' : 'var(--k1)'}" stroke="var(--alan)" stroke-width="3"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}">${VAKIT.adlar[i]}<tspan class="sa" x="${x.toFixed(1)}" dy="1.2em">${VAKIT.yaz(v)}</tspan></text></g>`;
    }).join('');
    return `<svg viewBox="-22 -30 484 402" role="img" aria-label="Sıradaki namaz ${VAKIT.adlar[s.i]}, saat ${VAKIT.yaz(s.saat)}, ${kalanYaz(s.kalan)}">
      <defs><linearGradient id="isik" x2="0" y2="1"><stop stop-color="#fdf6e2"/><stop offset="1" stop-color="#efd79b"/></linearGradient><linearGradient id="yer" x2="0" y2="1"><stop stop-color="#efd79b" stop-opacity=".5"/><stop offset="1" stop-color="#efd79b" stop-opacity="0"/></linearGradient></defs>
      <path d="M150 326 96 372H344L290 326Z" fill="url(#yer)"/>
      <g fill="none" stroke-width="12" stroke-linejoin="round"><path d="${yol}" stroke="var(--k3)" stroke-opacity=".38"/>${doluluk ? `<path class="dolu" d="${yol}" pathLength="100" stroke="var(--k1)" style="--d:${doluluk.toFixed(2)}"/>` : ''}
      <path class="ice" pathLength="1" d="M112 372V207q0-20 14-33l94-91 94 91q14 13 14 33v165" stroke="var(--k2)" stroke-width="9"/></g>
      <path class="kapi-isik" d="M142 372V217q0-15 11-26l67-64 67 64q11 11 11 26v155Z" fill="url(#isik)"/>
      <text class="ic ic1" x="220" y="226">${VAKIT.adlar[s.i]}</text><text class="ic ic2" x="220" y="272">${VAKIT.yaz(s.saat)}</text><text class="ic ic3" x="220" y="300">${kalanYaz(s.kalan)}</text>
      ${nokta}</svg>`;
  }
  const selam = (dk, cuma) => cuma && dk >= 360 && dk < 1080 ? 'Hayırlı cumalar' : dk < 360 ? 'Hayırlı geceler' : dk < 660 ? 'Hayırlı sabahlar' : dk < 1080 ? 'Hayırlı günler' : 'Hayırlı akşamlar';
  const BASLANGIC = ['k1-1', 'c/ibanvakif', 'c/kurban1', 'c/gazzeyemek', 'c/sukuyu1', 'c/telefon'];
  function sikKullanilan(n) {
    const sirali = Object.entries(K.say).sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(id => oge(id) && !K.cop.includes(id)).slice(0, n);
    return { kendi: sirali.length >= 3, liste: (sirali.length >= 3 ? sirali : [...sirali, ...BASLANGIC.filter(b => !sirali.includes(b))]).slice(0, n).map(oge).filter(Boolean) };
  }
  /* Işık sahnesi: sayfadan çıkınca ya da ışık kapatılınca durur */
  let isiklar = [];
  function isikKur() {
    isiklar.forEach(x => x.dur()); isiklar = []; const oz = ozelGun(), acik = oku('isik', true);
    if (oz) isiklar.push(ISIK.mahya($('#mahya'), OZEL[oz].yazi, acik));
    if (acik) isiklar.push(ISIK.sahne($('#isikTuval'), $('#kapiSaat'), oz));
    birakSayfa = () => { isiklar.forEach(x => x.dur()); isiklar = []; };
  }
  S.ana = {
    html() {
      const t = istanbul(), sik = sikKullanilan(6), gs = Math.floor(Date.UTC(t.y, t.a - 1, t.g) / 864e5), ay = V.ayetler[gs % V.ayetler.length], oz = ozelGun(), O = OZEL[oz], ha = O?.soz ? { metin: O.soz[0], kaynak: O.soz[1], url: O.soz[2] } : V.hadisler[gs % V.hadisler.length], bas = gs * 5 % V.projeler.length;
      return `<section class="kapi"><canvas class="isik-tuval" id="isikTuval" aria-hidden="true"></canvas>
        <div class="kapi-sol">${O ? `<div class="mahya" role="img" aria-label="${O.yazi.join(' ').toLocaleLowerCase('tr')}"><canvas id="mahya"></canvas></div>` : ''}<p class="gun">${deneme ? `${O.ad} denemesi <button type="button" class="dene-bit" data-dene-bit>Bitir</button><br>` : (O ? O.ad : selam(t.dk, (gs + 4) % 7 === 5)) + '. '}${tarihYaz(t, { day: 'numeric', month: 'long', weekday: 'long' })}</p>
          <h1>Ne göndermek istiyorsun?</h1>
          <div class="kapi-ara">${ik('ara')}<input id="kapiGiris" type="search" autocomplete="off" placeholder="Mesaj, komut, bağış ya da proje ara" aria-label="Portalda ara"><div class="sonuclar" id="kapiSonuc"></div></div>
          <div class="oneri">${[...new Set([...(O ? [O.ara] : []), 'IBAN', 'Kurban', 'Su kuyusu', 'Gazze yemek', 'Vekâlet', 'Yetim'])].slice(0, 6).map(o => `<button type="button" data-oneri="${o}">${o}</button>`).join('')}</div>
        </div>
        <a class="saat" href="#namaz" id="kapiSaat">${kapiSaati()}</a>
      </section>
      <section class="bol baglar-ana" aria-label="Bağlantılar"><div class="bagkartlar">${BAGLAR.map(bagKart).join('')}</div></section>
      <section class="bol ikili">
        <div><div class="bol-bas"><h2>${sik.kendi ? 'Sık kullandıkların' : 'Buradan başla'}</h2><a class="dug sikisik" href="#mesajlar">Tüm mesajlar</a></div>
          <ul class="hizli">${sik.liste.map(x => `<li><button type="button" class="metin" data-kopya="${kac(x.id)}"><span>${kac(tekSatir(x.metin))}</span><small>${kac(x.etiket || katAd(x.kat))}${K.say[x.id] ? `, ${K.say[x.id]} kez kopyalandı` : ''}</small></button><button type="button" class="simge" data-kopya="${kac(x.id)}" aria-label="Kopyala">${ik('kopya')}</button></li>`).join('')}</ul></div>
        <div><div class="bol-bas"><h2>Yaklaşan günler</h2></div>${gunlerHTML(4)}</div>
      </section>
      <section class="bol" style="padding-top:0"><div class="bol-bas"><h2>Sahadan projeler</h2><div class="sira"><button type="button" class="simge" data-akis aria-label="Akışı durdur">${ik(oku('akis', true) ? 'dur' : 'cal')}</button><button type="button" class="simge genis" data-kay="-1" aria-label="Önceki projeler">${ik('sol')}</button><button type="button" class="simge genis" data-kay="1" aria-label="Sonraki projeler">${ik('sag')}</button><a class="dug sikisik" href="#projeler">Tümü (${V.projeler.length})</a></div></div>
        <div class="akis" id="serit" role="group" aria-label="Projeler"><div class="akis-yol">${(l => l.map(i => kareHTML(i)).join('') + l.map(i => kareHTML(i, true)).join(''))(V.projeler.map((_, i) => (bas + i) % V.projeler.length))}</div></div></section>
      <section class="bol ayet"><div class="ikili"><div><p class="ar" lang="ar">${kac(ay.ar)}</p></div><div><p class="meal">${kac(ay.tr)}</p><cite>${kac(ay.yer)}, Diyanet İşleri meali</cite><p class="meal" style="margin-top:26px">${kac(ha.metin)}</p><cite><a href="${kac(ha.url)}" target="_blank" rel="noopener">${kac(ha.kaynak)}</a></cite></div></div></section>`;
    },
    kur(k) {
      aramaKur($('#kapiGiris'), $('#kapiSonuc')); isilt(k); isikKur(); akisKur($('#serit')); if (!akis) $('[data-akis]').hidden = true;
      k.onclick = e => {
        if (e.target.closest('[data-dene-bit]')) return isikla(e, () => { deneme = null; gorunumUygula(); ciz(); });
        const o = e.target.closest('[data-oneri]'); if (o) { const g = $('#kapiGiris'); g.value = o.dataset.oneri; g.focus(); g.oninput(); return; }
        const y = e.target.closest('[data-kay]'); if (y) return akis ? akis.kaydir(+y.dataset.kay) : $('#serit').scrollBy({ left: y.dataset.kay * $('#serit').clientWidth * .8 });
        const d = e.target.closest('[data-akis]'); if (d && akis) { akis.cevir(); d.innerHTML = ik(akis.acik ? 'dur' : 'cal'); d.setAttribute('aria-label', akis.acik ? 'Akışı durdur' : 'Akışı başlat'); return; }
        if (!e.target.closest('.kapi-ara') && $('#kapiGiris').value) { $('#kapiGiris').value = ''; $('#kapiGiris').oninput(); }
      };
    }
  };
  const kareHTML = (i, es) => { const p = V.projeler[i]; return `<button type="button" class="kare" data-proje="${i}" ${es === true ? 'tabindex="-1" aria-hidden="true"' : ''}><img draggable="false" src="${kac(p.img)}" alt="" width="500" height="250" loading="lazy" decoding="async"><span>${kac(p.ad)}</span></button>`; };

  /* Mesajlar ve komutlar aynı görünümü kullanır */
  const kut = { mesaj: { kat: 'tum', ara: '', sec: null }, komut: { kat: 'tum', ara: '', sec: null } };
  let duzenKapat = () => {};
  function kutuphane(tur) {
    const d = kut[tur], ad = tur === 'komut' ? 'komut' : 'mesaj';
    const suz = () => {
      let l = hepsi(tur); const cop = d.kat === 'cop'; l = l.filter(x => K.cop.includes(x.id) === cop);
      if (d.kat === 'fav') l = l.filter(x => K.fav.includes(x.id));
      else if (d.kat === 'sik') l = l.filter(x => K.say[x.id]).sort((a, b) => K.say[b.id] - K.say[a.id]);
      else if (d.kat === 'ekle') l = l.filter(x => !x.kat || x.kat === 'ekle' || K.ekle.some(y => y.id === x.id));
      else if (d.kat[0] === 'k') l = l.filter(x => x.kat === d.kat);
      if (d.ara.trim()) l = l.filter(x => uyar((x.etiket || '') + ' ' + x.metin, d.ara));
      return l;
    };
    const katlar = () => {
      const h = hepsi(tur), c = h.filter(x => !K.cop.includes(x.id)), b = (id, a, n) => `<button type="button" data-kat="${id}" aria-pressed="${d.kat === id}"><span>${kac(a)}</span><i>${n}</i></button>`;
      return b('tum', tur === 'komut' ? 'Tüm komutlar' : 'Tüm mesajlar', c.length) + b('fav', 'Favoriler', c.filter(x => K.fav.includes(x.id)).length) + b('sik', 'Sık kullanılan', c.filter(x => K.say[x.id]).length) +
        (tur === 'mesaj' ? '<hr>' + (K.ekle.length ? b('ekle', 'Eklediklerim', c.filter(x => K.ekle.some(y => y.id === x.id)).length) : '') + V.kategoriler.map(k => b(k.id, k.ad, c.filter(x => x.kat === k.id).length)).join('') : '') + '<hr>' + b('cop', 'Çöp kutusu', h.length - c.length);
    };
    const satir = x => { const f = K.fav.includes(x.id), cop = K.cop.includes(x.id); return `<li class="${d.sec === x.id ? 'secili' : ''}" data-id="${kac(x.id)}"><button type="button" class="metin" data-kopya="${kac(x.id)}" title="Kopyalamak için tıkla">${x.etiket ? `<span class="etiket">${vurgula(x.etiket, d.ara)}</span>` : ''}${vurgula(x.metin, d.ara)}</button>
      <div class="is">${cop ? `<button type="button" class="dug sikisik" data-is="geri">${ik('geri')}Geri al</button>` : `<button type="button" class="dug sikisik" data-kopya="${kac(x.id)}">${ik('kopya')}Kopyala</button><button type="button" class="simge" data-is="duzen" aria-label="Aç ve düzenle">${ik('kalem')}</button><button type="button" class="simge" data-is="fav" aria-pressed="${f}" aria-label="Favori">${ik('yildiz')}</button>`}
      ${tur === 'mesaj' && d.kat[0] !== 'k' ? `<span class="yer">${kac(katAd(x.kat))}</span>` : ''}</div></li>`; };
    const bos = () => d.ara ? `<b>“${kac(d.ara)}” bulunamadı</b>Daha kısa bir kelime dene ya da ${d.kat === 'tum' ? 'başka bir yazımla ara' : 'tüm listede ara'}.` : { fav: '<b>Henüz favorin yok</b>Bir satırdaki yıldıza bas, burada toplansın.', sik: '<b>Henüz kopyalama yok</b>Kopyaladıkların en çok kullanılandan başlayarak burada sıralanır.', cop: '<b>Çöp kutusu boş</b>Sildiklerin burada durur, istediğinde geri alırsın.' }[d.kat] || '<b>Bu bölüm boş</b>Yeni mesaj ekleyerek başlayabilirsin.';
    return {
      html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>${tur === 'komut' ? 'Komut kısayolları' : 'Hazır mesajlar'}</h1><p>${tur === 'komut' ? 'Kısa adını bildiğin metinler. Arama kutusuna /kurban1 gibi yazman yeterli.' : 'Metne tıkla, kopyalansın. Kişiye özel hâle getirmek için kalemi aç.'}</p></div>${tur === 'mesaj' ? `<button type="button" class="dug" id="yeniMesaj">${ik('arti')}Yeni mesaj</button>` : ''}</div>
        <div class="kutup"><div class="katlar" id="katlar"></div><div><div class="liste-ust"><input class="giris" id="kutAra" type="search" placeholder="${tur === 'komut' ? 'Komutlarda ara' : 'Mesajlarda ara'}" aria-label="Listede ara" value="${kac(d.ara)}"></div><ul class="liste" id="liste"></ul></div><aside class="duzen" id="duzen" aria-label="Mesajı düzenle"></aside></div></div>`,
      kur(k) {
        const pan = $('#duzen');
        const listele = () => { const l = suz(); $('#katlar').innerHTML = katlar(); $('#liste').innerHTML = l.length ? l.map(satir).join('') : `<li style="border:0"><p class="bos">${bos()}</p></li>`; };
        const bosPanel = () => { pan.innerHTML = `<h2>Kişiye özel hazırla</h2><p class="soluk">Listeden bir ${ad} seçtiğinde burada açılır. İsim ekleyip metni değiştirebilir, sonra kopyalayabilirsin. Asıl metin bozulmaz.</p>`; };
        const isaretle = () => $$('#liste li').forEach(li => li.classList.toggle('secili', li.dataset.id === d.sec));
        duzenKapat = () => { d.sec = null; pan.classList.remove('acik'); bosPanel(); isaretle(); };
        const panel = (id, odak) => {
          const x = oge(id); if (!x) return bosPanel(); d.sec = id; isaretle();
          const kendi = K.ekle.some(y => y.id === id), degisti = id in K.duzen;
          pan.innerHTML = `<div class="duzen-bas"><h2>${kac(x.etiket || 'Kişiye özel hazırla')}</h2><button type="button" class="simge panel-kapat" aria-label="Kapat">${ik('kapat')}</button></div>
            ${x.gorsel ? `<img src="${kac(x.gorsel)}" alt="Doldurulmuş örnek iade dilekçesi"><p class="soluk">Bu bir örnek formdur.</p><button type="button" class="dug ana" data-p="gorsel">${ik('kopya')}Görseli kopyala</button>` : `
            <label class="alan-l">Kime<input class="giris" id="dAd" placeholder="Örneğin Ayşe Hanım" autocomplete="off"></label>
            <label class="alan-l">Mesaj<textarea class="giris" id="dMetin">${kac(x.metin)}</textarea></label><span class="say" id="dSay"></span>
            <div class="sira"><button type="button" class="dug ana" data-p="kopya">${ik('kopya')}Kopyala</button><a class="dug" id="dWa" target="_blank" rel="noopener">WhatsApp’ta aç</a><button type="button" class="dug" data-p="cevir">Çevir</button><button type="button" class="dug" data-p="zeka">${ik('zeka')}Yapay zekâ</button></div>
            <div class="sira"><button type="button" class="dug sikisik" data-p="kaydet">Metni böyle kaydet</button>${degisti ? '<button type="button" class="dug sikisik" data-p="asil">Aslına döndür</button>' : ''}<button type="button" class="dug sikisik tehlike" data-p="sil">${kendi ? 'Sil' : 'Çöpe at'}</button></div>`}`;
          pan.classList.add('acik');
          const son = () => { const a = $('#dAd').value.trim(), m = $('#dMetin').value; return a ? `${a},\n${m}` : m; };
          const tazele = () => { const m = son(); $('#dSay').textContent = `${m.length.toLocaleString('tr-TR')} karakter`; $('#dWa').href = 'https://wa.me/?text=' + encodeURIComponent(m); };
          if (!x.gorsel) { $('#dAd').oninput = $('#dMetin').oninput = tazele; tazele(); if (odak) $('#dAd').focus(); $('#dWa').onclick = () => kullan(id); }
          pan.onclick = async e => {
            if (e.target.closest('.panel-kapat')) return duzenKapat();
            const p = e.target.closest('[data-p]')?.dataset.p; if (!p) return;
            if (p === 'gorsel') return gorselKopyala(x);
            if (p === 'kopya') { if (await kopyala(son(), 'Hazırladığın mesaj kopyalandı')) kullan(id); }
            if (p === 'zeka') return zekayaGit(`Bu mesajı daha anlaşılır hâle getir, anlamını koru:\n\n${son()}`, false);
            if (p === 'cevir') { yaz('ceviri', { m: son(), d: oku('ceviri', {}).d || 'ar' }); location.hash = 'ceviri'; }
            if (p === 'kaydet') { const m = $('#dMetin').value.trim(); if (!m) return bildir('Boş mesaj kaydedilemez.'); if (kendi) { K.ekle.find(y => y.id === id).metin = m; kaydet('ekle'); } else { K.duzen[id] = m; kaydet('duzen'); } olay('duzen', id); listele(); panel(id); bildir('Bu cihazda kaydedildi'); }
            if (p === 'asil') { const es = K.duzen[id]; delete K.duzen[id]; kaydet('duzen'); listele(); panel(id); bildir('Mesaj aslına döndü', () => { K.duzen[id] = es; kaydet('duzen'); ciz(); }); }
            if (p === 'sil') { K.cop.push(id); kaydet('cop'); olay('cop', id); duzenKapat(); listele(); bildir('Çöp kutusuna taşındı', () => { K.cop = K.cop.filter(y => y !== id); kaydet('cop'); ciz(); }); }
          };
        };
        const yeni = () => {
          d.sec = null; isaretle(); pan.classList.add('acik');
          pan.innerHTML = `<div class="duzen-bas"><h2>Yeni mesaj</h2><button type="button" class="simge panel-kapat" aria-label="Kapat">${ik('kapat')}</button></div><label class="alan-l">Bölüm<select class="giris" id="yKat">${V.kategoriler.map(c => `<option value="${c.id}" ${c.id === d.kat ? 'selected' : ''}>${kac(c.ad)}</option>`).join('')}</select></label><label class="alan-l">Mesaj<textarea class="giris" id="yMetin" placeholder="Mesajını yaz"></textarea></label><button type="button" class="dug ana" data-p="ekle">Mesajı kaydet</button><p class="soluk kucukyazi">Yalnız bu cihazda görünür.</p>`;
          $('#yMetin').focus();
          pan.onclick = e => {
            if (e.target.closest('.panel-kapat')) return duzenKapat();
            if (!e.target.closest('[data-p=ekle]')) return; const m = $('#yMetin').value.trim(); if (!m) return bildir('Önce mesajı yaz.');
            const yid = kimlik(); K.ekle.unshift({ id: yid, kat: $('#yKat').value, metin: m }); kaydet('ekle'); olay('ekle', yid); duzenKapat(); listele(); bildir('Mesaj kaydedildi');
          };
        };
        bosPanel(); listele(); if (d.sec && !matchMedia('(max-width:1280px)').matches) panel(d.sec); else d.sec = null;
        $('#kutAra').oninput = e => { d.ara = e.target.value; listele(); isaretle(); };
        if ($('#yeniMesaj')) $('#yeniMesaj').onclick = yeni;
        k.onclick = e => {
          const kt = e.target.closest('[data-kat]'); if (kt) { d.kat = kt.dataset.kat; listele(); isaretle(); if (scrollY > 200) scrollTo(0, 0); return; }
          const b = e.target.closest('[data-is]'); if (!b) return; const id = b.closest('li').dataset.id;
          if (b.dataset.is === 'duzen') panel(id, true);
          if (b.dataset.is === 'fav') { K.fav = K.fav.includes(id) ? K.fav.filter(y => y !== id) : [id, ...K.fav]; kaydet('fav'); if (d.kat === 'fav') listele(); else { b.setAttribute('aria-pressed', K.fav.includes(id)); $('#katlar').innerHTML = katlar(); } }
          if (b.dataset.is === 'geri') { K.cop = K.cop.filter(y => y !== id); kaydet('cop'); listele(); bildir('Geri alındı'); }
        };
      }
    };
  }
  S.mesajlar = kutuphane('mesaj'); S.komutlar = kutuphane('komut');

  /* Bağış hesaplama */
  const tarife = new Map(V.tarifeler.map(x => [x.id, x])), sayi = s => { const n = parseFloat(String(s).replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, '')); return Number.isFinite(n) ? n : 0; };
  const adetVer = (id, a) => { a = Math.max(0, Math.min(99999, Math.floor(a) || 0)); if (a) K.hesap.satir[id] = { a }; else delete K.hesap.satir[id]; kaydet('hesap'); };
  const satirTl = ([id, s]) => s.t !== undefined ? s.t : s.a * tarife.get(id).fiyat;
  const satirlar = () => Object.entries(K.hesap.satir).filter(([id]) => tarife.has(id)), toplam = () => satirlar().reduce((n, s) => n + satirTl(s), 0);
  function hesapMetni() {
    const l = satirlar().filter(s => satirTl(s) > 0).map(([id, s]) => { const x = tarife.get(id); return `• ${tarAd(x)}${s.t !== undefined ? '' : `, ${s.a} ${x.birim}`}: ${tl(satirTl([id, s]))}`; });
    const ad = K.hesap.ad.trim();
    return `${ad ? ad + ', bağış' : 'Bağış'} dağılımınızı aşağıda paylaşıyorum 🤲\n\n${l.join('\n')}\n\nToplam: ${tl(toplam())}\n\nBağışınızın kimin adına olacağını paylaşabilir misiniz?`;
  }
  const hs = { grup: 'Tümü', ara: '' };
  const GRUP = ['Gıda ve acil yardım', 'Su', 'Kurban', 'Çocuk ve yetim', 'Barınma', 'Sağlık', 'Diğer'];
  S.hesap = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>Bağış hesaplama</h1><p>Bağışları seç, toplamı gör, bağışçıya gidecek mesajı kopyala. Fiyatlar ${V.tarih} tarihinde ekip portalından alındı, işlemden önce güncelliğini kontrol et.</p></div></div>
      <div class="hesap"><div class="tar"><input class="giris" id="tarAra" type="search" placeholder="Bağış ya da bölge ara" aria-label="Bağış ara" value="${kac(hs.ara)}"><div class="suz" id="tarSuz"></div><div id="tarListe"></div></div><div class="fis-kol"><section class="fis" id="fis" aria-label="Hesap özeti"></section><section class="arac makine"><h2>Hesap makinesi</h2><input class="giris" id="hmGir" placeholder="3 x 2.950 + 1.500" aria-label="İşlem" autocomplete="off"><output class="sonuc" id="hmCik" for="hmGir"></output></section></div></div></div>`,
    kur(k) {
      const kalem = x => { const s = K.hesap.satir[x.id], celiski = /çelişiyor/.test(x.not || ''); return `<li><div><b>${kac(x.ad)}</b><small>${kac(x.bolge.replace(' · ', ', '))}</small>${x.not ? `<small class="${celiski ? 'uyar' : ''}">${celiski ? 'Tek koli 1.500 TL iken 10 koli 10.500 TL görünüyor. Yetkiliye sormadan paylaşma.' : kac(x.not)}</small>` : ''}</div>
        <div class="fiyat"><b>${tl(x.fiyat)}</b><small>${kac(x.birim)}</small></div><div class="ek">${s && s.a ? `<div class="adim"><button type="button" data-ad="${x.id}" data-n="-1" aria-label="Azalt">−</button><input type="number" inputmode="numeric" min="0" value="${s.a}" data-adet="${x.id}" aria-label="${kac(x.ad)} adedi"><button type="button" data-ad="${x.id}" data-n="1" aria-label="Artır">+</button></div>` : s ? `<span class="soluk">${tl(s.t)} eklendi</span>` : `<button type="button" class="ekle" data-ad="${x.id}" data-n="1" aria-label="${kac(tarAd(x))} ekle">Ekle</button>`}</div></li>`; };
      const listele = () => {
        const l = V.tarifeler.filter(x => (hs.grup === 'Tümü' || x.grup === hs.grup) && (!hs.ara.trim() || uyar(x.ad + ' ' + x.bolge + ' ' + x.grup, hs.ara)));
        $('#tarSuz').innerHTML = ['Tümü', ...GRUP].map(g => `<button type="button" data-grup="${g}" aria-pressed="${g === hs.grup}">${g}</button>`).join('');
        $('#tarListe').innerHTML = GRUP.filter(g => l.some(x => x.grup === g)).map(g => `<h2>${g}</h2><ul>${l.filter(x => x.grup === g).map(kalem).join('')}</ul>`).join('') || `<p class="bos"><b>Eşleşen bağış yok</b>Aramayı kısalt ya da Tümü’nü seç.</p>`;
      };
      let oncekiTop = toplam();
      const fis = () => {
        const l = satirlar(), top = toplam(), but = sayi(K.hesap.butce);
        $('#fis').innerHTML = `<h2>Hesap</h2>${l.length ? `<ul>${l.map(([id, s]) => { const x = tarife.get(id), kalan = but - top + satirTl([id, s]), sig = Math.floor(kalan / x.fiyat); return `<li><div class="sat"><b>${kac(x.ad)}</b><span>${tl(satirTl([id, s]))}</span></div><small>${kac(x.bolge.replace(' · ', ', '))}${s.t === undefined ? `, ${s.a} ${kac(x.birim)}` : ', serbest tutar'}</small>
            ${s.t !== undefined ? `<input class="giris" inputmode="decimal" data-tutar="${id}" value="${s.t || ''}" placeholder="Tutarı yaz, örneğin 420" aria-label="Serbest tutar">` : ''}
            <div class="sira"><button type="button" class="bag" data-serbest="${id}">${s.t === undefined ? 'Serbest tutar gir' : 'Adetle hesapla'}</button>${but && s.t === undefined && sig > 0 && sig !== s.a ? `<button type="button" class="bag" data-doldur="${id}" data-n="${sig}">Bütçeyle doldur (${sig.toLocaleString('tr-TR')})</button>` : ''}<button type="button" class="bag" data-cikar="${id}">Çıkar</button></div></li>`; }).join('')}</ul>` : '<p style="color:var(--alan-soluk)">Listeden bir bağış ekle, dökümü burada oluşsun.</p>'}
          <div class="toplam"><span>Toplam</span><b>${tl(top)}</b></div>
          <label class="alan-l">Bağışçının bütçesi<input class="giris" id="hButce" inputmode="numeric" placeholder="İsteğe bağlı, örneğin 10.000" value="${kac(K.hesap.butce)}"></label>
          ${but ? `<p class="kalan" id="hKalan">${top <= but ? tl(but - top) + ' kalıyor' : tl(top - but) + ' bütçeyi aşıyor'}</p>` : ''}
          <label class="alan-l">Kime<input class="giris" id="hAd" placeholder="Örneğin Mehmet Bey" value="${kac(K.hesap.ad)}" autocomplete="off"></label>
          <div class="sira"><button type="button" class="dug ana" id="hKopya" ${top ? '' : 'disabled style="opacity:.5"'}>${ik('kopya')}Mesajı kopyala</button>${l.length ? '<button type="button" class="dug" id="hTemiz">Temizle</button>' : ''}</div>`;
        sayGit($('#fis .toplam b'), oncekiTop, top, tl); oncekiTop = top;
        $('#hButce').onchange = e => { K.hesap.butce = e.target.value; kaydet('hesap'); fis(); };
        $('#hAd').oninput = e => { K.hesap.ad = e.target.value; kaydet('hesap'); };
      };
      const hep = () => { listele(); fis(); }; hep();
      $('#hmGir').oninput = e => { const c = $('#hmCik'); if (!e.target.value.trim()) return c.textContent = ''; try { c.textContent = islem(e.target.value).toLocaleString('tr-TR', { maximumFractionDigits: 6 }); } catch { c.textContent = '…'; } };
      $('#tarAra').oninput = e => { hs.ara = e.target.value; listele(); };
      k.onchange = e => { const a = e.target.dataset; if (a.adet) { adetVer(a.adet, +e.target.value); hep(); } if (a.tutar) { K.hesap.satir[a.tutar] = { t: sayi(e.target.value) }; kaydet('hesap'); hep(); } };
      k.onclick = async e => {
        const b = e.target.closest('button'); if (!b) return; const a = b.dataset;
        if (a.grup) { hs.grup = a.grup; return listele(); }
        if (a.ad) { adetVer(a.ad, (K.hesap.satir[a.ad]?.a || 0) + +a.n); hep(); $(`[data-ad="${a.ad}"][data-n="${a.n}"]`)?.focus(); }
        if (a.doldur) { adetVer(a.doldur, +a.n); hep(); }
        if (a.cikar) { delete K.hesap.satir[a.cikar]; kaydet('hesap'); hep(); }
        if (a.serbest) { const s = K.hesap.satir[a.serbest]; K.hesap.satir[a.serbest] = s.t === undefined ? { t: satirTl([a.serbest, s]) } : { a: Math.max(1, Math.floor(s.t / tarife.get(a.serbest).fiyat)) }; kaydet('hesap'); hep(); $(`[data-tutar="${a.serbest}"]`)?.select(); }
        if (b.id === 'hTemiz') { const es = K.hesap; K.hesap = { satir: {}, butce: '', ad: '' }; kaydet('hesap'); hep(); bildir('Hesap temizlendi', () => { K.hesap = es; kaydet('hesap'); ciz(); }); }
        if (b.id === 'hKopya') kopyala(hesapMetni(), 'Bağış mesajı kopyalandı');
      };
    }
  };

  /* Projeler */
  let prAra = '';
  function projeAc(i, kart) {
    const im = kart?.querySelector('img'); if (!im || $('dialog[open]')) return projeYaz(i);
    im.style.viewTransitionName = 'proje';
    const g = gecis(() => { im.style.viewTransitionName = ''; projeYaz(i); if (!sakin.matches) $('#projePencere img').style.viewTransitionName = 'proje'; });
    if (g) g.finished.finally(() => { const b = $('#projePencere img'); if (b) b.style.viewTransitionName = ''; }).catch(() => {}); else $('#projePencere img').style.viewTransitionName = '';
  }
  function projeYaz(i) {
    const p = V.projeler[i], w = $('#projePencere'), koc = p.ara.map(sade);
    const ilgi = [...hepsi('mesaj'), ...hepsi('komut')].filter(x => !K.cop.includes(x.id)).map(x => { const m = sade((x.etiket || '') + ' ' + x.metin); return { x, p: koc.filter(t => m.includes(t)).length }; }).filter(o => o.p && o.p >= Math.min(2, koc.length)).sort((a, b) => b.p - a.p).slice(0, 6);
    w.innerHTML = `<img src="${kac(p.img)}" alt=""><button type="button" class="simge kapat" data-kapat aria-label="Kapat">${ik('kapat')}</button><div class="proje-ic"><h2>${kac(p.ad)}</h2><div class="sira"><a class="dug ana" href="${kac(p.url)}" target="_blank" rel="noopener">Bağış sayfasını aç</a><button type="button" class="dug" data-link="${kac(p.url)}">${ik('kopya')}Bağlantıyı kopyala</button></div>
      ${ilgi.length ? `<div><h3 style="margin:8px 0 4px">İlgili mesajlar</h3><ul class="hizli">${ilgi.map(({ x }) => `<li><button type="button" class="metin" data-kopya="${kac(x.id)}"><span>${kac(tekSatir(x.metin))}</span><small>${kac(x.etiket || katAd(x.kat))}</small></button><button type="button" class="simge" data-kopya="${kac(x.id)}" aria-label="Kopyala">${ik('kopya')}</button></li>`).join('')}</ul></div>` : '<p class="soluk">Bu projeyle eşleşen hazır mesaj yok.</p>'}</div>`;
    if (!w.open) w.showModal(); w.scrollTop = 0;
  }
  S.projeler = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>Projeler</h1><p>Bir projeyi aç, bağış sayfasının bağlantısına ve ilgili hazır mesajlara ulaş.</p></div></div><input class="giris" id="prAra" type="search" style="max-width:520px;margin-bottom:24px" placeholder="Proje ara" aria-label="Proje ara" value="${kac(prAra)}"><div class="izgara" id="prListe"></div></div>`,
    kur() { const l = () => { $('#prListe').innerHTML = V.projeler.map((p, i) => !prAra.trim() || uyar(p.ad + ' ' + p.ara.join(' '), prAra) ? kareHTML(i) : '').join('') || `<p class="bos"><b>Eşleşen proje yok</b>Örneğin “kuyu” ya da “Gazze” yaz.</p>`; }; l(); $('#prAra').oninput = e => { prAra = e.target.value; l(); }; }
  };

  /* Vakitler ve radyo */
  const RADYO = [['Kur’an tilavetleri', 'MP3Quran, karma tilavet', 'https://qurango.net/radio/mix', 'https://www.mp3quran.net/tr'], ['Diyanet Kur’an', 'Kur’an-ı Kerim tilaveti', 'broadcast_5e3c14192aa92', 'https://diyanetkuranradyo.com/canli-dinle'], ['Diyanet Radyo', 'Din, hayat ve kültür programları', 'broadcast_5e3c1171d7d2a', 'https://diyanetradyo.com/canli-dinle'], ['Diyanet Risalet', 'Siyer, hadis ve sohbet', 'broadcast_5e3c1520b2626', 'https://risaletradyo.com/canli-dinle']];
  const ses = $('#radyo'), rd = { i: -1, durum: '', hls: null };
  const radyoYaz = m => { rd.durum = m; const k = $('#radyoKutu'); if (k) k.innerHTML = radyoHTML(); };
  const radyoHTML = () => `<ul>${RADYO.map(([a, d], i) => `<li><button type="button" data-radyo="${i}" aria-pressed="${rd.i === i}"><span class="dgm">${ik(rd.i === i ? 'dur' : 'cal')}</span><span><b>${a}</b><small>${d}</small></span>${rd.i === i ? `<span class="dalga ${/çalıyor/.test(rd.durum) ? 'ses' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>` : ''}</button></li>`).join('')}</ul><p role="status">${rd.durum}</p>`;
  const radyoDur = () => { ses.pause(); rd.hls?.destroy(); rd.hls = null; ses.removeAttribute('src'); rd.i = -1; };
  async function radyoCal(i) {
    if (rd.i === i) { radyoDur(); return radyoYaz('Yayın durdu.'); }
    radyoDur(); rd.i = i; const [ad, , u, resmi] = RADYO[i]; radyoYaz(ad + ' yayınına bağlanıyor…');
    const olmadi = () => { if (rd.i !== i) return; radyoDur(); radyoYaz(`Yayına bağlanılamadı. <a href="${resmi}" target="_blank" rel="noopener">${ad} resmî sayfasından dinle</a>`); };
    try {
      const url = u.startsWith('http') ? u : `https://eustr76.mediatriple.net/videoonlylive/mtikoimxnztxlive/${u}.smil/playlist.m3u8`;
      if (url.endsWith('.m3u8') && !ses.canPlayType('application/vnd.apple.mpegurl')) {
        if (!window.Hls) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.17/hls.light.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
        if (rd.i !== i) return; rd.hls = new Hls(); rd.hls.on(Hls.Events.ERROR, (_, d) => d.fatal && olmadi()); rd.hls.loadSource(url); rd.hls.attachMedia(ses);
      } else ses.src = url;
      await ses.play(); if (rd.i === i) radyoYaz(ad + ' çalıyor. Başka bölüme geçsen de devam eder.');
    } catch { olmadi(); }
  }
  S.namaz = {
    html() {
      const s = siradaki(), haft = Array.from({ length: 7 }, (_, i) => gunKay(s.t, i));
      return `<div class="sayfa"><div class="sayfa-bas"><div><h1>Namaz vakitleri</h1><p>İstanbul, ${tarihYaz(s.t, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })}. Vakitler bu cihazda hesaplanır ve 1–2 dakika oynayabilir. Kesin saat için <a href="https://namazvakitleri.diyanet.gov.tr/tr-TR/9541/istanbul-icin-namaz-vakti" target="_blank" rel="noopener">Diyanet’in sayfasına</a> bak.</p></div></div>
        <div class="vakit-izg">${s.b.map((v, i) => { const kalan = s.i === i && !(s.simdi === 5 && s.t.dk >= s.b[5]); return `<div class="${kalan ? 'simdi' : v <= s.t.dk ? 'gecti' : ''}">${VAKIT.adlar[i]}<b>${VAKIT.yaz(v)}</b><small>${kalan ? kalanYaz(s.kalan) : v <= s.t.dk ? 'Girdi' : '&nbsp;'}</small></div>`; }).join('')}</div>
        <div class="ikili" style="margin-top:44px"><div><h2 style="margin-bottom:10px">Bu hafta</h2><div class="kaydir"><table><thead><tr><th>Gün</th>${VAKIT.adlar.map(a => `<th>${a}</th>`).join('')}</tr></thead><tbody>${haft.map((g, i) => `<tr><td>${i ? tarihYaz(g, { day: 'numeric', month: 'short', weekday: 'short' }) : 'Bugün'}</td>${VAKIT.gun(g.y, g.a, g.g).map(v => `<td>${VAKIT.yaz(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        </div><div><h2 style="margin-bottom:6px">Dinî günler</h2>${gunlerHTML(8)}</div></div></div>`;
    }
  };
  S.radyo = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>Kur’an radyosu</h1><p>Bir yayını başlat, portalda gezerken çalmaya devam eder.</p></div></div><div class="radyo" id="radyoKutu">${radyoHTML()}</div></div>`,
    kur(k) { k.onclick = e => { const b = e.target.closest('[data-radyo]'); if (b) radyoCal(+b.dataset.radyo); }; }
  };

  /* Araçlar */
  const telTemiz = s => { let n = s.replace(/\D/g, '').replace(/^0+/, ''); if (n.length > 10 && n.startsWith('90')) n = n.slice(2); return n.replace(/^0+/, ''); };
  const SOZ = { slm: 'selam', mrb: 'merhaba', merhabalar: 'merhabalar', tşk: 'teşekkürler', tsk: 'teşekkürler', tesekkurler: 'teşekkürler', tesekkur: 'teşekkür', teşekürler: 'teşekkürler', tskler: 'teşekkürler', herkez: 'herkes', yanlız: 'yalnız', yalnış: 'yanlış', hergün: 'her gün', herşey: 'her şey', hersey: 'her şey', birşey: 'bir şey', bişey: 'bir şey', birsey: 'bir şey', hiçbirşey: 'hiçbir şey', tabiki: 'tabii ki', tabi: 'tabii', yada: 'ya da', malesef: 'maalesef', orjinal: 'orijinal', şuan: 'şu an', şuanda: 'şu anda', suan: 'şu an', hoşgeldiniz: 'hoş geldiniz', hosgeldiniz: 'hoş geldiniz', hoşbulduk: 'hoş bulduk', insallah: 'inşallah', inşaallah: 'inşallah', insan: 'insan', bagis: 'bağış', bagış: 'bağış', bagisiniz: 'bağışınız', bağısınız: 'bağışınız', bagislariniz: 'bağışlarınız', gorsel: 'görsel', gonderilecek: 'gönderilecek', gonderdik: 'gönderdik', yardim: 'yardım', icin: 'için', lutfen: 'lütfen', degil: 'değil', nasil: 'nasıl', hanimefendi: 'hanımefendi', beyfendi: 'beyefendi', dernegi: 'derneği', dernegimiz: 'derneğimiz', video: 'video', dekond: 'dekont', dekontu: 'dekontu', vekalet: 'vekâlet', telefonunuz: 'telefonunuz' };
  const OZELAD = [['allah', 'Allah'], ['gazze', 'Gazze'], ['afrika', 'Afrika'], ['afganistan', 'Afganistan'], ['istanbul', 'İstanbul'], ['türkiye', 'Türkiye'], ['nijerya', 'Nijerya'], ['tanzanya', 'Tanzanya'], ['somali', 'Somali'], ['yemen', 'Yemen'], ['suriye', 'Suriye'], ['bangladeş', 'Bangladeş'], ['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['iban', 'IBAN'], ['ramazan', 'Ramazan']];
  const EKLER = '(?:[’\']?(?:y[ae]|n[ıiuü]n|n[ae]|d[ae]n?|t[ae]n?|[ıiuü]n|[ae]|y[ıiuü]|[ıiuü]|l[ıiuü]))?';
  function duzelt(m) {
    const deg = new Set(), sak = [];
    let t = m.replace(/\r/g, '').replace(/(https?:\/\/|www\.)\S+|\S+@\S+\.\S+|\bTR\d[\d ]{20,}\d|\b[\w-]+(\.[\w-]+)*\.(com|org|net|tr)(\/\S*)?/gi, x => { sak.push(x); return `\u0001${sak.length - 1}\u0002`; });
    const say = (yeni, ad) => { if (yeni !== t) deg.add(ad); t = yeni; };
    t = t.replace(/[\p{L}]+/gu, w => { const k = w.toLocaleLowerCase('tr'), y = SOZ[k]; if (!y || y === k || !Object.hasOwn(SOZ, k)) return w; const s = w[0] === w[0].toLocaleUpperCase('tr') ? y[0].toLocaleUpperCase('tr') + y.slice(1) : y; deg.add(`${w} → ${s}`); return s; });
    for (const [k, o] of OZELAD) t = t.replace(new RegExp(`(?<![\\p{L}])${k}(${EKLER})(?![\\p{L}])`, 'gu'), (w, ek) => { const s = o + (ek ? '’' + ek.replace(/^[’']/, '') : ''); if (s !== w) deg.add(`${w} → ${s}`); return s; });
    say(t.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim(), 'boşluklar');
    say(t.replace(/ +([,.;:!?])/g, '$1').replace(/([,;!?])(?=[\p{L}\d])/gu, (x, a, i, s) => /\d/.test(s[i - 1] || '') && /\d/.test(s[i + 1]) ? x : a + ' ').replace(/(\p{Ll})([.:])(?=\p{L})/gu, '$1$2 ').replace(/([!?])\1{1,}/g, '$1').replace(/\.{4,}/g, '…').replace(/,{2,}/g, ','), 'noktalama');
    say(t.replace(/(^|[.!?…]\s+|\n\s*)(\p{Ll})/gu, (x, a, h) => a + h.toLocaleUpperCase('tr')), 'büyük harfler');
    say(t.replace(/(\p{L})(\s*)$/u, '$1.'), 'son nokta');
    return { metin: t.replace(/\u0001(\d+)\u0002/g, (_, i) => sak[i]), deg: [...deg] };
  }
  /* Güvenli dört işlem: 1.500,50 ve % yazımını anlar */
  function islem(s) {
    const h = s.replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(/,/g, '.').replace(/[x×]/gi, '*').replace(/[÷:]/g, '/').replace(/−/g, '-'); let i = 0;
    const sn = () => { if (h[i] === '-') { i++; return -sn(); } if (h[i] === '(') { i++; const v = tp(); if (h[i++] !== ')') throw 0; return yz(v); } const m = /^\d*\.?\d+|^\d+\.?/.exec(h.slice(i)); if (!m) throw 0; i += m[0].length; return yz(+m[0]); };
    const yz = v => { while (h[i] === '%') { i++; v /= 100; } return v; };
    const cp = () => { let v = sn(); while (h[i] === '*' || h[i] === '/') v = h[i++] === '*' ? v * sn() : v / sn(); return v; };
    const tp = () => { let v = cp(); while (h[i] === '+' || h[i] === '-') v = h[i++] === '+' ? v + cp() : v - cp(); return v; };
    const v = tp(); if (i !== h.length || !Number.isFinite(v)) throw 0; return Math.round(v * 1e6) / 1e6;
  }
  let yazimEski = null;
  S.yazim = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>Yazım düzeltici</h1><p>Boşluk, noktalama, büyük harf ve sık yapılan yazım hatalarını düzeltir. Bağlantı, IBAN ve rakamlara dokunmaz. Göndermeden önce bir kez oku.</p></div></div><section class="arac dar"><textarea class="giris" id="yzMetin" rows="11" aria-label="Düzeltilecek metin" placeholder="Metni buraya yapıştır">${kac(oku('yazim', ''))}</textarea><div class="sira"><button type="button" class="dug ana" id="yzDuz">Düzelt</button><button type="button" class="dug" id="yzKop">${ik('kopya')}Kopyala</button><button type="button" class="dug" id="yzGeri" hidden>Önceki metne dön</button></div><div class="degisim" id="yzDeg" role="status"></div></section></div>`,
    kur() {
      const m = $('#yzMetin'); m.oninput = () => yaz('yazim', m.value);
      $('#yzDuz').onclick = () => { if (!m.value.trim()) return bildir('Önce düzeltilecek metni yapıştır.'); const es = m.value, r = duzelt(es); m.value = r.metin; m.oninput(); yazimEski = es; $('#yzGeri').hidden = r.metin === es; $('#yzDeg').innerHTML = r.metin === es ? '<span>Değişiklik gerekmedi</span>' : r.deg.map(x => `<span>${kac(x)}</span>`).join(''); };
      $('#yzKop').onclick = () => m.value.trim() ? kopyala(m.value, 'Metin kopyalandı') : bildir('Kopyalanacak metin yok.');
      $('#yzGeri').onclick = e => { m.value = yazimEski; m.oninput(); e.currentTarget.hidden = true; $('#yzDeg').innerHTML = ''; };
    }
  };
  S.telefon = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>Telefon temizleyici</h1><p>Numaraları yapıştır, her satıra bir tane. Başındaki 0, +90 ve aradaki boşluklar silinir.</p></div></div><section class="arac dar"><textarea class="giris" id="tlGir" rows="5" placeholder="+90 (555) 000 00 00" aria-label="Telefon numaraları">${kac(oku('tel', ''))}</textarea><ul class="tel" id="tlCik"></ul></section></div>`,
    kur() {
      const g = $('#tlGir'), l = () => { yaz('tel', g.value); $('#tlCik').innerHTML = g.value.split(/[\n,;]+/).filter(x => /\d/.test(x)).map(x => { const n = telTemiz(x), ok = n.length === 10; return `<li><b>${kac(n)}</b>${ok ? '' : `<span class="soluk kucukyazi">${n.length} hane, 10 olmalı</span>`}<button type="button" class="dug sikisik" data-tel="${n}">${ik('kopya')}Kopyala</button>${ok ? `<a class="dug sikisik" href="https://wa.me/90${n}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</li>`; }).join(''); };
      g.oninput = l; l(); $('#tlCik').onclick = e => { const b = e.target.closest('[data-tel]'); if (b) kopyala(b.dataset.tel, 'Numara kopyalandı'); };
    }
  };

  /* Mesaj çevirisi: metni Google Çeviri'de açar */
  const DIL = [['ar', 'Arapça'], ['en', 'İngilizce'], ['de', 'Almanca'], ['fr', 'Fransızca'], ['nl', 'Felemenkçe'], ['es', 'İspanyolca'], ['ru', 'Rusça'], ['az', 'Azerbaycanca'], ['uz', 'Özbekçe'], ['fa', 'Farsça'], ['ps', 'Peştuca'], ['ur', 'Urduca'], ['bn', 'Bengalce'], ['id', 'Endonezce'], ['ku', 'Kürtçe'], ['so', 'Somalice'], ['sw', 'Svahili'], ['ha', 'Hausa'], ['mg', 'Malgaşça']];
  S.ceviri = {
    html: () => { const c = oku('ceviri', { m: '', d: 'ar' }); return `<div class="sayfa"><div class="sayfa-bas"><div><h1>Mesaj çevirisi</h1><p>Metni yaz ya da bir hazır mesajdaki Çevir düğmesini kullan. İsim, tutar ve bağlantıları göndermeden önce kontrol et.</p></div></div><section class="arac dar"><label class="alan-l">Türkçe metin<textarea class="giris" id="cvMetin" rows="9" maxlength="4500" placeholder="Çevrilecek mesaj">${kac(c.m)}</textarea></label><label class="alan-l">Çevrilecek dil<select class="giris" id="cvDil">${DIL.map(([k, a]) => `<option value="${k}" ${k === c.d ? 'selected' : ''}>${a}</option>`).join('')}</select></label><div class="sira"><button type="button" class="dug ana" id="cvYap">Çevir</button><a class="dug" id="cvAc" target="_blank" rel="noopener">Google Çeviri’de aç${ik('dis')}</a></div><p id="cvDurum" role="status"></p><div id="cvSonuc" hidden><p class="cevrilmis" id="cvYazi" dir="auto"></p><button type="button" class="dug" id="cvKop" style="margin-top:12px">${ik('kopya')}Çeviriyi kopyala</button></div></section></div>`; },
    kur() {
      const m = $('#cvMetin'), d = $('#cvDil'), y = () => { yaz('ceviri', { m: m.value, d: d.value }); $('#cvAc').href = `https://translate.google.com/?sl=tr&tl=${d.value}&op=translate&text=${encodeURIComponent(m.value)}`; }; y(); m.oninput = d.onchange = y;
      $('#cvYap').onclick = async () => {
        if (!m.value.trim()) return bildir('Önce çevrilecek metni yaz.'); const du = $('#cvDurum'), b = $('#cvYap'); b.disabled = true; du.textContent = 'Çevriliyor…'; $('#cvSonuc').hidden = true;
        const pr = []; for (const s of m.value.split('\n')) { if (pr.length && (pr.at(-1) + '\n' + s).length < 1800) pr[pr.length - 1] += '\n' + s; else pr.push(s); }
        try { const o = await Promise.all(pr.map(p => p.trim() ? HKAI.cevir(p, d.value) : p)); if (!du.isConnected) return; $('#cvYazi').textContent = o.join('\n'); $('#cvYazi').lang = d.value; $('#cvSonuc').hidden = false; du.textContent = ''; }
        catch (e) { if (du.isConnected) du.innerHTML = e.kod === 'giris' ? 'Sayfada çevirmek için <a href="../">HK CHAT hesabınla giriş yap</a>, ya da Google Çeviri’de aç.' : 'Çeviri yapılamadı. Google Çeviri düğmesini kullan.'; }
        b.disabled = false;
      };
      $('#cvKop').onclick = () => kopyala($('#cvYazi').textContent, 'Çeviri kopyalandı');
    }
  };

  /* HK Yapay Zekâ: sohbetler bu cihazda, cevap sunucudan akar */
  const Z = { liste: oku('sohbet', []), sec: null, taslak: '', kes: null, ayar: oku('zekaAyar', { kisi: 'normal', bicim: 'normal', derinlik: 'auto', tercih: '' }) };
  const zKaydet = () => { Z.liste = Z.liste.slice(0, 30); yaz('sohbet', Z.liste); };
  function zekayaGit(q, gonder = true) { Z.sec = null; Z.taslak = q; Z.hemen = gonder; if (sayfa === 'asistan') ciz(); else location.hash = 'asistan'; }
  const ZHATA = { giris: 'Yapay zekâyı kullanmak için <a href="../">HK CHAT hesabınla giriş yap</a>, sonra bu sayfaya dön.', onay: 'HK CHAT üyeliğin henüz onaylanmamış. Yönetici onayladığında kullanabilirsin.', anahtar: `Yapay zekâ anahtarı henüz eklenmedi. Eklenene kadar <a href="${ESKI}#asistan" target="_blank" rel="noopener">mevcut portaldaki asistanı</a> kullanabilirsin.`, 'anahtar-gecersiz': 'Yapay zekâ anahtarı kabul edilmedi. Yönetici Supabase’deki EKIP_AI_ANAHTAR değerini yenilemeli.', kota: 'Yapay zekâ hesabının kotası ya da bakiyesi dolmuş görünüyor. Biraz sonra dene, sürerse yöneticiye haber ver.', cok: 'Kısa sürede çok soru soruldu. Birkaç dakika sonra yeniden dene.', model: 'Seçili yapay zekâ modeli bulunamadı. Yönetici EKIP_AI_MODEL değerini kontrol etmeli.', ag: 'İnternet bağlantısı kurulamadı. Bağlantını kontrol edip yeniden dene.', yok: `Yapay zekâ bu adreste çalışmıyor. Portalı HK CHAT ile aynı adresten aç ya da <a href="${ESKI}#asistan" target="_blank" rel="noopener">mevcut portaldaki asistana</a> geç.`, istek: 'Bu mesaj gönderilemedi. Metni kısaltıp yeniden dene.', sunucu: 'Cevap alınamadı. Birazdan yeniden dene.' };
  const satirIci = t => kac(t).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/https:\/\/[^\s<]+[^\s<.,;:!?)]/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);
  const bicimle = t => { let o = '', tur = ''; const kapa = () => { if (tur) o += `</${tur}>`; tur = ''; }; for (const s of t.split('\n')) { const m = /^\s*(?:[-*•]|(\d+)[.)])\s+(.+)$/.exec(s), y = m && (m[1] ? 'ol' : 'ul'); if (m) { if (tur !== y) { kapa(); o += `<${y}${m[1] > 1 ? ` start="${m[1]}"` : ''}>`; tur = y; } o += `<li>${satirIci(m[2])}</li>`; } else { kapa(); if (s.trim()) o += `<p>${satirIci(s.replace(/^#{1,4}\s+/, ''))}</p>`; } } kapa(); return o; };
  const duzMetin = t => t.replace(/\*\*([^*\n]+)\*\*/g, '*$1*').replace(/^#{1,4}\s+/gm, '').trim();
  /* Soruyla ilgili hazır mesajlar cevaba kaynak olur */
  function ilgiliMesajlar(q) {
    const k = [...new Set(sade(q).split(/[^a-z0-9]+/).filter(x => x.length > 3).map(x => x.slice(0, 6)))]; if (!k.length) return '';
    return [...hepsi('mesaj'), ...hepsi('komut')].filter(x => !K.cop.includes(x.id)).map(x => { const m = sade((x.etiket || '') + ' ' + katAd(x.kat) + ' ' + x.metin); return { x, p: k.filter(t => m.includes(t)).length }; }).filter(o => o.p >= Math.min(2, k.length)).sort((a, b) => b.p - a.p).slice(0, 8).map(({ x }) => `[${x.etiket || katAd(x.kat)}] ${x.metin.slice(0, 1000)}`).join('\n---\n');
  }
  const fiyatlar = () => `Fiyatların alındığı tarih: ${V.tarih}\n` + V.tarifeler.map(x => `${x.bolge} | ${x.ad} | ${x.birim} | ${x.fiyat} TL${x.not ? ' | ' + x.not : ''}`).join('\n');
  const kapiSvg = c => `<svg class="zk ${c}" viewBox="96 40 320 354" aria-hidden="true"><g fill="none" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" stroke="var(--k1)" d="M226 377H112V221Q112 198 130 180L256 59l126 121q18 18 18 41v156H286"/><path pathLength="1" stroke="var(--k2)" d="M150 375V230q0-17 13-30l66-64M256 110l94 91q12 12 12 29v147"/><path pathLength="1" stroke="var(--k3)" d="M188 377V255q0-19 14-32l54-52 54 52q14 13 14 32v122"/><circle cx="256" cy="285" r="14" fill="var(--pirinc)"/></g></svg>`;
  const ONERI = [['Teşekkür mesajı', 'Kurban bağışı yapan bağışçıya teşekkür mesajı yaz.'], ['Görüntü bekleyen bağışçı', 'Bağışının görüntülerini soran bağışçıya nazik bir cevap yaz.'], ['10.000 TL ile ne yapılır?', 'Bağışçının 10.000 TL bütçesi var. Fiyat listesine göre üç seçenek öner.'], ['Metnimi iyileştir', 'Şu metni anlamını koruyarak daha anlaşılır yaz: ']];
  const secenekler = (id, ad, l) => `<label>${ad}<select class="giris" id="${id}">${l.map(([k, a]) => `<option value="${k}" ${Z.ayar[id.slice(1)] === k ? 'selected' : ''}>${a}</option>`).join('')}</select></label>`;
  S.asistan = {
    html: () => `<div class="soh"><aside class="soh-yan" aria-label="Sohbetlerim"><button type="button" class="dug" id="zYeni">${ik('arti')}Yeni sohbet</button><ul id="zListe"></ul></aside>
      <section class="soh-ana"><h1 class="gizle">HK Yapay Zekâ</h1><div class="soh-akis" id="zAkis" role="log" aria-label="Konuşma" tabindex="0"></div><button type="button" class="dug sikisik soh-son" id="zSon" hidden>${ik('asagi')}Son mesaja dön</button>
        <form class="soh-yaz" id="zForm"><div class="soh-kutu"><textarea id="zSoru" rows="1" maxlength="8000" placeholder="Sorunu yaz" aria-label="Yapay zekâya mesaj"></textarea>${window.SpeechRecognition || window.webkitSpeechRecognition ? `<button type="button" class="simge" id="zMik" aria-pressed="false" aria-label="Konuşarak yaz">${ik('mik')}</button>` : ''}<button type="submit" class="simge soh-gonder" id="zGonder" aria-label="Gönder">${ik('gonder')}</button></div>
          <details class="soh-ayar"><summary>Cevap ayarları<span id="zOzet"></span></summary><div>${secenekler('zkisi', 'Bağışçının durumu', [['normal', 'Genel soru'], ['first', 'İlk kez bağış yapacak'], ['waiting', 'Görüntülerini bekliyor'], ['info', 'Bilgi almak istiyor']])}${secenekler('zbicim', 'Cevap biçimi', [['normal', 'Normal cevap'], ['kisa', 'Kısa mesaj taslağı'], ['samimi', 'Samimi mesaj taslağı'], ['resmi', 'Resmî mesaj taslağı']])}${secenekler('zderinlik', 'Düşünme', [['auto', 'Dengeli'], ['deep', 'Derinlemesine incele'], ['fast', 'Hızlı yanıt']])}<label class="tam">Üslup tercihim<input class="giris" id="zTercih" maxlength="1000" placeholder="Örneğin: kısa yaz, emoji kullanma" value="${kac(Z.ayar.tercih || '')}"></label></div></details>
          <p class="soluk kucukyazi">Bağışçının kimlik ve kart bilgisini yazma. Göndermeden önce fiyat ve tarihleri kontrol et.</p></form></section></div>`,
    kur(k) {
      const ak = $('#zAkis'), so = $('#zSoru'); let dip = true, calis = null;
      const sohbet = () => Z.liste.find(x => x.id === Z.sec), yakin = () => ak.scrollHeight - ak.clientHeight - ak.scrollTop < 70, inDip = z => { if (z) dip = true; if (dip) ak.scrollTop = ak.scrollHeight; $('#zSon').hidden = dip; };
      const isler = son => `<div class="soh-is"><button type="button" class="dug sikisik" data-z="kopya">${ik('kopya')}Kopyala</button><button type="button" class="dug sikisik" data-z="wa">WhatsApp</button><button type="button" class="simge" data-z="ekle" aria-label="Hazır mesajlarıma ekle" title="Hazır mesajlarıma ekle">${ik('arti')}</button>${'speechSynthesis' in window ? `<button type="button" class="simge" data-z="oku" aria-label="Sesli oku" title="Sesli oku">${ik('sesli')}</button>` : ''}</div>${son ? `<div class="soh-is oneri2">${[['Daha kısa', 'Son cevabını daha kısa yaz.'], ['Daha samimi', 'Son cevabını daha samimi yaz.'], ['Daha resmî', 'Son cevabını daha resmî yaz.'], ['İki taslak', 'Aynı mesajı birbirinden farklı iki taslak olarak yaz.']].map(([a, q]) => `<button type="button" data-soru="${q}">${a}</button>`).join('')}</div>` : ''}`;
      const balon = (m, i, l) => m.r === 'u' ? `<div class="bal sen"><p>${kac(m.t)}</p></div>` : `<div class="bal zeka" data-i="${i}">${bicimle(m.t)}${m.son === 'kesik' ? '<p class="soluk kucukyazi">Cevap yarıda kaldı.</p>' : ''}${isler(i === l.length - 1)}</div>`;
      const listele = () => { $('#zListe').innerHTML = Z.liste.map(x => `<li class="${x.id === Z.sec ? 'secili' : ''}"><button type="button" data-sec="${x.id}">${kac(x.ad)}</button><button type="button" class="simge" data-sil="${x.id}" aria-label="Sohbeti sil">${ik('cop')}</button></li>`).join(''); };
      const goster = () => { const s = sohbet(); ak.innerHTML = s ? s.m.map(balon).join('') : `<div class="soh-bos">${kapiSvg('cizil')}<h2>Birlikte düşünelim</h2><p>Hazır mesajları ve bağış fiyatlarını bilir. Sorunu yaz ya da bağışçıya gidecek mesajı hazırlat.</p><div class="oneri3">${ONERI.map(([a, q]) => `<button type="button" class="dug" data-oner="${kac(q)}">${a}</button>`).join('')}</div><p id="zDurum" role="status"></p></div>`; listele(); inDip(true); };
      const ozet = () => { $('#zOzet').textContent = ['zkisi', 'zbicim', 'zderinlik'].map(i => $('#' + i)).filter(x => x.selectedIndex).map(x => x.selectedOptions[0].text).join(', '); };
      const boy = () => { so.style.height = 'auto'; so.style.height = Math.min(so.scrollHeight, 190) + 'px'; };
      const gonderim = acik => { const b = $('#zGonder'); if (!b) return; b.innerHTML = ik(acik ? 'dur' : 'gonder'); b.setAttribute('aria-label', acik ? 'Cevabı durdur' : 'Gönder'); ak.setAttribute('aria-busy', acik); };
      async function sor(q) {
        q = q.trim(); if (!q || calis) return;
        let s = sohbet(); if (!s) { s = { id: kimlik(), ad: tekSatir(q).slice(0, 60), m: [] }; Z.sec = s.id; Z.liste.unshift(s); } else { Z.liste = [s, ...Z.liste.filter(x => x !== s)]; }
        s.m.push({ r: 'u', t: q }); s.m = s.m.slice(-60); zKaydet(); goster();
        ak.insertAdjacentHTML('beforeend', `<div class="bal zeka"><div class="dusun">${kapiSvg('doner')}<span role="status">Düşünüyor</span></div></div>`); inDip(true);
        const kut = ak.lastElementChild; let tam = '', gor = 0, bitti = false, kare = 0; const kes = calis = Z.kes = new AbortController(); gonderim(true);
        /* Gelen metin eşit hızda açılır; parça parça sıçramaz */
        const ac = () => { if (!kut.isConnected) return; const f = tam.length - gor; if (f > 0) { gor = sakin.matches ? tam.length : gor + Math.max(1, Math.ceil(f / 14)); kut.innerHTML = bicimle(tam.slice(0, gor)); inDip(); } if (!bitti || gor < tam.length) kare = requestAnimationFrame(ac); else bitir(); };
        let son = 'tamam', hata = '';
        const bitir = () => { if (calis === kes) { calis = null; gonderim(false); } if (tam.trim()) s.m.push({ r: 'a', t: tam, ...(son === 'kesik' ? { son } : {}) }); zKaydet(); if (!kut.isConnected || Z.sec !== s.id) return; goster(); if (hata) { ak.insertAdjacentHTML('beforeend', `<div class="bal zeka hata"><p>${hata}</p><button type="button" class="dug sikisik" data-yeniden>Yeniden dene</button></div>`); inDip(true); } };
        kare = requestAnimationFrame(ac);
        try {
          son = await HKAI.sor({ mesajlar: s.m.slice(-17).map(({ r, t }) => ({ r, t })), fiyatlar: fiyatlar(), ilgili: ilgiliMesajlar(q), bugun: tarihYaz(istanbul(), { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }), ...Z.ayar }, t => { tam += t; }, kes.signal);
          if (son === 'red') hata = 'Yapay zekâ bu isteğe cevap vermedi. Soruyu başka bir ifadeyle sor.'; else if (!tam.trim()) hata = ZHATA.sunucu;
        } catch (e) { if (e.name === 'AbortError') son = 'kesik'; else { son = 'kesik'; hata = ZHATA[e.kod] || ZHATA.sunucu; } }
        bitti = true; if (!kut.isConnected) { cancelAnimationFrame(kare); gor = tam.length; bitir(); }
      }
      goster(); ozet(); if (Z.taslak) { const q = Z.taslak; Z.taslak = ''; if (Z.hemen) sor(q); else { so.value = q; boy(); } }
      HKAI.durum().then(d => { const p = $('#zDurum'); if (p && d !== 'hazir') p.innerHTML = ZHATA[d] || ZHATA.sunucu; });
      ak.onscroll = () => { dip = yakin(); $('#zSon').hidden = dip; }; $('#zSon').onclick = () => inDip(true);
      so.oninput = boy; so.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); $('#zForm').requestSubmit(); } };
      $('#zForm').onsubmit = e => { e.preventDefault(); if (calis) return calis.abort(); const q = so.value; if (!q.trim()) return so.focus(); so.value = ''; boy(); sor(q); };
      for (const a of ['kisi', 'bicim', 'derinlik']) $('#z' + a).onchange = e => { Z.ayar[a] = e.target.value; yaz('zekaAyar', Z.ayar); ozet(); };
      $('#zTercih').onchange = e => { Z.ayar.tercih = e.target.value.trim(); yaz('zekaAyar', Z.ayar); };
      let tani = null; if ($('#zMik')) $('#zMik').onclick = e => {
        const b = e.currentTarget; if (tani) return tani.stop(); const T = window.SpeechRecognition || window.webkitSpeechRecognition, on = so.value ? so.value + ' ' : ''; tani = new T(); tani.lang = 'tr-TR'; tani.interimResults = true; tani.continuous = true;
        tani.onresult = o => { so.value = on + [...o.results].map(x => x[0].transcript).join(''); boy(); }; tani.onend = () => { tani = null; b.setAttribute('aria-pressed', false); }; tani.onerror = o => { if (o.error === 'not-allowed') bildir('Mikrofon izni verilmedi. Tarayıcı ayarından izin ver.'); }; tani.start(); b.setAttribute('aria-pressed', true);
      };
      birakSayfa = () => { calis?.abort(); tani?.stop(); window.speechSynthesis?.cancel(); };
      k.onclick = e => {
        const g = x => e.target.closest(`[data-${x}]`); let b;
        if (e.target.closest('#zYeni')) { calis?.abort(); Z.sec = null; goster(); so.focus(); }
        else if ((b = g('sec'))) { calis?.abort(); Z.sec = b.dataset.sec; goster(); }
        else if ((b = g('sil'))) { const es = [...Z.liste], sec = Z.sec; Z.liste = Z.liste.filter(x => x.id !== b.dataset.sil); if (Z.sec === b.dataset.sil) { calis?.abort(); Z.sec = null; } zKaydet(); goster(); bildir('Sohbet silindi', () => { Z.liste = es; Z.sec = sec; zKaydet(); if (sayfa === 'asistan') goster(); }); }
        else if ((b = g('oner'))) { so.value = b.dataset.oner; boy(); if (/: $/.test(so.value)) { so.focus(); so.setSelectionRange(9999, 9999); } else $('#zForm').requestSubmit(); }
        else if ((b = g('soru'))) sor(b.dataset.soru);
        else if (g('yeniden')) { const s = sohbet(); let u = s?.m.pop(); if (u?.r === 'a') u = s.m.pop(); if (u) sor(u.t); else goster(); }
        else if ((b = g('z'))) {
          const t = duzMetin(sohbet().m[b.closest('.bal').dataset.i].t), z = b.dataset.z;
          if (z === 'kopya') kopyala(t, 'Cevap kopyalandı').then(o => o && onayla(b));
          if (z === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
          if (z === 'ekle') { const id = kimlik(); K.ekle.unshift({ id, kat: 'ekle', metin: t }); kaydet('ekle'); olay('ekle', id); bildir('Hazır mesajlarına eklendi', () => { K.ekle = K.ekle.filter(x => x.id !== id); kaydet('ekle'); }); }
          if (z === 'oku') { const ss = window.speechSynthesis; if (ss.speaking) ss.cancel(); else { const u = new SpeechSynthesisUtterance(t); u.lang = 'tr-TR'; ss.speak(u); } }
        }
      };
    }
  };

  /* Favoriler: mesaj ve komutlar bir arada */
  const satirK = (x, alt) => `<li><button type="button" class="metin" data-kopya="${kac(x.id)}"><span>${kac(tekSatir(x.metin))}</span><small>${kac(alt || x.etiket || katAd(x.kat))}</small></button><button type="button" class="simge" data-kopya="${kac(x.id)}" aria-label="Kopyala">${ik('kopya')}</button>`;
  S.favoriler = {
    html: () => { const l = K.fav.filter(id => !K.cop.includes(id)).map(oge).filter(Boolean); return `<div class="sayfa"><div class="sayfa-bas"><div><h1>Favoriler</h1><p>Yıldızladığın mesaj ve komutlar. Üzerine tıkla, kopyalansın.</p></div></div>${l.length ? `<ul class="hizli dar">${l.map(x => satirK(x) + `<button type="button" class="simge" data-favsil="${kac(x.id)}" aria-pressed="true" aria-label="Favoriden çıkar">${ik('yildiz')}</button></li>`).join('')}</ul>` : `<p class="bos"><b>Henüz favorin yok</b>Hazır mesajlarda bir satırdaki yıldıza bas, burada toplansın.</p><a class="dug" href="#mesajlar">Hazır mesajlara git</a>`}</div>`; },
    kur(k) { k.onclick = e => { const b = e.target.closest('[data-favsil]'); if (!b) return; const es = [...K.fav]; K.fav = K.fav.filter(x => x !== b.dataset.favsil); kaydet('fav'); ciz(); bildir('Favoriden çıkarıldı', () => { K.fav = es; kaydet('fav'); ciz(); }); }; }
  };

  /* Yardım atlası */
  const BOLGE = ['Gazze', 'Türkiye', 'Suriye', 'Sudan', 'Çad', 'Nijerya', 'Kenya', 'Somali', 'Tanzanya', 'Madagaskar', 'Yemen', 'Afganistan', 'Bangladeş'], KITA = { Afrika: ['Sudan', 'Çad', 'Nijerya', 'Kenya', 'Somali', 'Tanzanya', 'Madagaskar'], Asya: ['Yemen', 'Suriye', 'Bangladeş'] };
  let bol = 'Gazze';
  S.atlas = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>Yardım atlası</h1><p>Bir bölge seç, oraya yapılabilecek bağışları, fiyatlarını ve projeleri gör.</p></div></div><div class="atlas"><div><div class="harita" id="harita"></div><div class="suz" id="atSuz"></div></div><div id="atList"></div></div></div>`,
    kur(k) {
      const H = window.HARITA;
      const y = () => {
        $('#harita').innerHTML = `<svg viewBox="0 0 ${H.en} ${H.boy}" role="group" aria-label="Çalışma bölgeleri"><path class="kara" d="${H.zemin}"/>${Object.entries(H.ulke).map(([a, d]) => `<path class="ulke ${a === bol ? 'sec' : ''}" d="${d}" data-bol="${a}"/>`).join('')}${BOLGE.filter(a => a !== 'Türkiye').map(a => { const [x0, y0] = H.nokta['Türkiye'], [x, z] = H.nokta[a], yol = `M${x0} ${y0}Q${(x0 + x) / 2 + (z - y0) * .22} ${(y0 + z) / 2 - Math.abs(x - x0) * .3} ${x} ${z}`; return a === bol ? `<path class="yol sec" pathLength="1" d="${yol}"/>${sakin.matches ? '' : `<circle class="gezen" r="5"><animateMotion dur="2.8s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".5 0 .3 1" path="${yol}"/></circle>`}` : `<path class="yol" d="${yol}"/>`; }).join('')}${BOLGE.map(a => { const [x, z] = H.nokta[a], s = a === bol; return `<g data-bol="${a}" class="nok ${s ? 'sec' : ''}">${s ? `<circle class="halka" cx="${x}" cy="${z}" r="11"/>` : ''}<circle cx="${x}" cy="${z}" r="${s ? 11 : 7}"/>${s ? `<text x="${x > 780 ? x - 18 : x + 18}" y="${z + 8}" text-anchor="${x > 780 ? 'end' : 'start'}">${a}</text>` : ''}<title>${a}</title></g>`; }).join('')}</svg>`;
        $('#atSuz').innerHTML = BOLGE.map(a => `<button type="button" data-bol="${a}" aria-pressed="${a === bol}">${a}</button>`).join('');
        const kita = Object.keys(KITA).find(x => KITA[x].includes(bol)), oz = V.tarifeler.filter(x => x.bolge.includes(bol)), gen = kita ? V.tarifeler.filter(x => x.bolge === kita) : [], s = sade(bol);
        const pr = V.projeler.map((p, i) => [p, i]).filter(([p]) => sade(p.ad).includes(s) || (bol === 'Türkiye' && /Yurt İçi|Askıda|Kira|Yakacak|Kırtasiye/.test(p.ad)));
        const li = x => `<li><div><b>${kac(x.ad)}</b><small>${kac(x.bolge.replace(' · ', ', '))}</small></div><div class="fiyat"><b>${tl(x.fiyat)}</b><small>${kac(x.birim)}</small></div><div class="ek"><button type="button" class="ekle" data-hesaba="${x.id}" aria-label="${kac(tarAd(x))} hesaba ekle">Ekle</button></div></li>`;
        $('#atList').innerHTML = `<div class="tar"><h2 style="padding-top:0">${bol}</h2>${oz.length ? `<ul>${oz.map(li).join('')}</ul>` : `<p class="soluk">Yalnız ${bol} için ayrı fiyat yok${gen.length ? `, ${kita} geneli bağışlar geçerli` : ''}.</p>`}${gen.length ? `<h2>${kita} geneli</h2><ul>${gen.map(li).join('')}</ul>` : ''}</div>${pr.length ? `<h2 style="margin:32px 0 14px">Projeler</h2><div class="izgara iki">${pr.map(([, i]) => kareHTML(i)).join('')}</div>` : ''}`;
      }; y();
      k.onclick = e => { const h = e.target.closest('[data-hesaba]'); if (h) { const id = h.dataset.hesaba; adetVer(id, (K.hesap.satir[id]?.a || 0) + 1); return bildir('Hesaba eklendi, toplam ' + tl(toplam())); } const b = e.target.closest('[data-bol]'); if (b) { bol = b.dataset.bol; y(); } };
    }
  };

  /* Tablo kaynakları: adresler depoda tutulmaz, bu cihaza kaydedilir */
  const TABLO = [['gazze', 'Gazze etap takibi'], ['hazir', 'Hazır cevaplar'], ['rehber', 'Rehber']];
  S.kaynaklar = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>Tablo kaynakları</h1><p>Ekibin Google tablolarına buradan ulaş. Tablo adresini bir kez yapıştırman yeterli, yalnız bu cihazda saklanır.</p></div></div><ul class="kaynak dar">${TABLO.map(([k, a]) => `<li><h2>${a}</h2>${K.tablo[k] ? `<div class="sira"><a class="dug ana" href="${kac(K.tablo[k])}" target="_blank" rel="noopener">Tabloyu aç</a><button type="button" class="dug" data-tsil="${k}">Adresi değiştir</button></div>` : `<div class="sira tek"><input class="giris" id="t-${k}" inputmode="url" placeholder="https://docs.google.com/spreadsheets/…" aria-label="${a} tablo adresi"><button type="button" class="dug" data-tkay="${k}">Kaydet</button></div>`}</li>`).join('')}</ul><p style="margin-top:22px"><a class="dug" href="${ESKI}#kaynaklar" target="_blank" rel="noopener">Adresler mevcut portalda${ik('dis')}</a></p></div>`,
    kur(k) { k.onclick = e => { const a = e.target.closest('[data-tkay]'), b = e.target.closest('[data-tsil]'); if (a) { const v = $('#t-' + a.dataset.tkay).value.trim(); if (!/^https:\/\/docs\.google\.com\/\S+$/.test(v)) return bildir('Adres https://docs.google.com/ ile başlamalı.'); K.tablo[a.dataset.tkay] = v; kaydet('tablo'); ciz(); bildir('Tablo adresi kaydedildi'); } if (b) { delete K.tablo[b.dataset.tsil]; kaydet('tablo'); ciz(); } }; }
  };

  /* Son hareketler ve mesaj geçmişi */
  const zaman = z => { const d = Date.now() - z, dk = Math.floor(d / 6e4); return dk < 1 ? 'Az önce' : dk < 60 ? dk + ' dk önce' : new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(z); };
  const IS = { kopya: 'Kopyalandı', duzen: 'Düzenlendi', cop: 'Çöpe atıldı', ekle: 'Eklendi' };
  S.hareketler = {
    html: () => { const l = K.olay.map(o => ({ o, x: oge(o.id) })).filter(q => q.x); return `<div class="sayfa"><div class="sayfa-bas"><div><h1>Son hareketler</h1><p>Bu cihazda kopyaladığın ve değiştirdiğin içerikler, en yenisi üstte.</p></div>${l.length ? '<button type="button" class="dug" id="hrTemiz">Listeyi temizle</button>' : ''}</div>${l.length ? `<ul class="hizli dar">${l.map(({ o, x }) => satirK(x, `${IS[o.tur]}, ${zaman(o.z)}${x.etiket ? ', ' + x.etiket : ''}`) + '</li>').join('')}</ul>` : '<p class="bos"><b>Henüz hareket yok</b>Bir mesaj kopyaladığında saatiyle birlikte burada görünür.</p>'}</div>`; },
    kur() { if ($('#hrTemiz')) $('#hrTemiz').onclick = () => { const es = K.olay; K.olay = []; kaydet('olay'); ciz(); bildir('Liste temizlendi', () => { K.olay = es; kaydet('olay'); ciz(); }); }; }
  };
  S.gecmis = {
    html: () => { const l = Object.keys(K.duzen).filter(id => ozgun.has(id)); return `<div class="sayfa"><div class="sayfa-bas"><div><h1>Mesaj geçmişi</h1><p>Bu cihazda değiştirdiğin hazır mesajların ilk ve şimdiki hâli. İstediğini aslına döndürebilirsin.</p></div><a class="dug" href="${ESKI}#mesaj-gecmisi" target="_blank" rel="noopener">Ekibin ortak geçmişi${ik('dis')}</a></div>${l.length ? l.map(id => { const x = ozgun.get(id); return `<article class="fark"><div class="bol-bas"><h2>${kac(x.etiket || katAd(x.kat))}</h2><button type="button" class="dug sikisik" data-asil="${kac(id)}">${ik('geri')}Aslına döndür</button></div><div class="ikili"><div><h3>Şimdiki</h3><p>${kac(K.duzen[id])}</p></div><div><h3>İlk hâli</h3><p class="soluk">${kac(x.metin)}</p></div></div></article>`; }).join('') : '<p class="bos"><b>Değiştirilmiş mesaj yok</b>Bir hazır mesajı düzenleyip kaydettiğinde iki hâli de burada yan yana durur.</p>'}</div>`; },
    kur(k) { k.onclick = e => { const b = e.target.closest('[data-asil]'); if (!b) return; const id = b.dataset.asil, es = K.duzen[id]; delete K.duzen[id]; kaydet('duzen'); ciz(); bildir('Mesaj aslına döndü', () => { K.duzen[id] = es; kaydet('duzen'); ciz(); }); }; }
  };

  /* Tanıtım ve menü sırası */
  S.tanitim = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>Portal tanıtımı</h1><p>En sık yapılan dört iş ve kısayolları.</p></div></div><div class="tanit">
      <article><h2>Mesaj bul ve gönder</h2><p>Ana sayfadaki kutuya bir kelime yaz, Enter’a bas. İlk sonuç kopyalanır, MonoChat’e ya da WhatsApp’a yapıştır.</p><a class="dug" href="#ana">Ana sayfa</a></article>
      <article><h2>Kişiye özel yap</h2><p>Mesajın altındaki kaleme bas. “Kime” alanına ismi yaz, metni değiştir, kopyala. Asıl mesaj aynı kalır.</p><a class="dug" href="#mesajlar">Hazır mesajlar</a></article>
      <article><h2>Bağışı hesapla</h2><p>Bağışları ekle, bütçeyi yaz. Kalan tutarı görürsün ve bağışçıya gidecek döküm hazır olur.</p><a class="dug" href="#hesap">Bağış hesaplama</a></article>
      <article><h2>Kendine göre düzenle</h2><p>Sık kullandıklarını yıldızla, menüyü istediğin sıraya koy. Kayıtların bu cihazda durur, yedeğini alabilirsin.</p><a class="dug" href="#sirala">Sekmeleri sırala</a></article></div>
      <h2 style="margin:40px 0 10px">Klavye</h2><ul class="tus"><li><span><kbd>Ctrl</kbd> <kbd>K</kbd> ya da <kbd>/</kbd></span>Aramayı aç</li><li><span><kbd>↑</kbd> <kbd>↓</kbd></span>Sonuçlar arasında gez</li><li><span><kbd>Enter</kbd></span>Seçili sonucu kopyala ya da aç</li><li><span><kbd>Esc</kbd></span>Kapat</li></ul></div>`
  };
  const menuSirali = tumu => MENU.map(([b, l]) => { const s = K.menu.sira, i = id => { const n = s.indexOf(id); return n < 0 ? 999 : n; }; return [b, l.map((x, n) => [x, n]).sort((a, c) => i(a[0][0]) - i(c[0][0]) || a[1] - c[1]).map(a => a[0]).filter(x => tumu || !K.menu.gizli.includes(x[0]))]; }).filter(g => g[1].length);
  S.sirala = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>Sekmeleri sırala</h1><p>Oklarla yerini değiştir, kullanmadıklarını gözden kaldır. Gizlediğin bölümler aramada çıkmaya devam eder.</p></div><button type="button" class="dug" id="srSifir">İlk sıraya döndür</button></div><div class="siralama">${menuSirali(true).map(([b, l]) => `<section><h2>${b}</h2><ul>${l.map((x, i) => { const g = K.menu.gizli.includes(x[0]); return `<li class="${g ? 'gizli' : ''}" style="view-transition-name:sr-${x[0]}">${ik(x[2])}<span>${x[1]}</span>${x[0] === 'sirala' ? '' : `<button type="button" class="simge" data-goz="${x[0]}" aria-pressed="${!g}" aria-label="${x[1]}: ${g ? 'göster' : 'gizle'}">${ik(g ? 'kapat' : 'goz')}</button>`}<button type="button" class="simge" data-tasi="${x[0]}" data-y="-1" ${i ? '' : 'disabled'} aria-label="${x[1]} yukarı">${ik('yukari')}</button><button type="button" class="simge" data-tasi="${x[0]}" data-y="1" ${i < l.length - 1 ? '' : 'disabled'} aria-label="${x[1]} aşağı">${ik('asagi')}</button></li>`; }).join('')}</ul></section>`).join('')}</div></div>`,
    kur(k) {
      k.onclick = e => {
        const t = e.target.closest('[data-tasi]'), g = e.target.closest('[data-goz]');
        if (t) { const tum = menuSirali(true), l = tum.find(q => q[1].some(x => x[0] === t.dataset.tasi))[1], i = l.findIndex(x => x[0] === t.dataset.tasi), j = i + +t.dataset.y; [l[i], l[j]] = [l[j], l[i]]; K.menu.sira = tum.flatMap(q => q[1].map(x => x[0])); kaydet('menu'); gecis(() => { ciz(); ($(`[data-tasi="${t.dataset.tasi}"][data-y="${t.dataset.y}"]:not([disabled])`) || $(`[data-tasi="${t.dataset.tasi}"]:not([disabled])`))?.focus(); }); }
        if (g) { const id = g.dataset.goz; K.menu.gizli = K.menu.gizli.includes(id) ? K.menu.gizli.filter(x => x !== id) : [...K.menu.gizli, id]; kaydet('menu'); ciz(); $(`[data-goz="${id}"]`)?.focus(); }
        if (e.target.closest('#srSifir')) { const es = K.menu; K.menu = { sira: [], gizli: [] }; kaydet('menu'); ciz(); bildir('Menü ilk sırasına döndü', () => { K.menu = es; kaydet('menu'); ciz(); }); }
      };
    }
  };

  /* Notlar */
  let notSec = null;
  S.notlar = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><div><h1>Not defteri</h1><p>Yazdıkça kaydedilir ve yalnız bu cihazda durur.</p></div><button type="button" class="dug" id="nYeni">${ik('arti')}Yeni not</button></div><div class="notlar"><div class="katlar" id="nListe"></div><div class="not-duz" id="nDuz"></div></div></div>`,
    kur() {
      const l = () => { $('#nListe').innerHTML = K.notlar.map(n => `<button type="button" data-n="${n.id}" aria-pressed="${n.id === notSec}"><span>${kac(n.baslik || tekSatir(n.metin).slice(0, 40) || 'Başlıksız not')}</span></button>`).join(''); };
      const ac = id => {
        const n = K.notlar.find(x => x.id === id); notSec = n?.id || null; l();
        $('#nDuz').innerHTML = n ? `<input class="giris" id="nBas" placeholder="Başlık" aria-label="Not başlığı" value="${kac(n.baslik)}"><textarea class="giris" id="nMet" placeholder="Notunu yaz" aria-label="Not">${kac(n.metin)}</textarea><div class="sira"><button type="button" class="dug" id="nKop">${ik('kopya')}Kopyala</button><button type="button" class="dug tehlike" id="nSil">${ik('cop')}Notu sil</button></div>` : '<p class="bos"><b>Henüz not yok</b>Yeni not düğmesine bas, vardiya notlarını ya da takip edeceklerini buraya yaz.</p>';
        if (!n) return; const y = () => { n.baslik = $('#nBas').value; n.metin = $('#nMet').value; kaydet('notlar'); l(); };
        $('#nBas').oninput = $('#nMet').oninput = y; $('#nKop').onclick = () => kopyala(n.metin, 'Not kopyalandı');
        $('#nSil').onclick = () => { const es = [...K.notlar]; K.notlar = K.notlar.filter(x => x !== n); kaydet('notlar'); ac(K.notlar[0]?.id); bildir('Not silindi', () => { K.notlar = es; kaydet('notlar'); notSec = n.id; ciz(); }); };
      };
      $('#nYeni').onclick = () => { const n = { id: kimlik(), baslik: '', metin: '' }; K.notlar.unshift(n); kaydet('notlar'); ac(n.id); $('#nBas').focus(); };
      $('#nListe').onclick = e => { const b = e.target.closest('[data-n]'); if (b) ac(b.dataset.n); };
      ac(notSec || K.notlar[0]?.id);
    }
  };

  /* Kullanım ve yedek */
  const YEDEK = ['fav', 'say', 'son', 'ekle', 'duzen', 'cop', 'notlar', 'hesap', 'olay', 'tablo', 'menu'], NESNE = ['say', 'duzen', 'hesap', 'tablo', 'menu'];
  const gecerli = d => d && d.uygulama === 'hk-ekip' && d.veri && YEDEK.every(k => !(k in d.veri) || (NESNE.includes(k) ? d.veri[k] && typeof d.veri[k] === 'object' && !Array.isArray(d.veri[k]) : Array.isArray(d.veri[k])));
  S.istatistik = {
    html() {
      const l = Object.entries(K.say).map(([id, n]) => ({ x: oge(id), n })).filter(o => o.x).sort((a, b) => b.n - a.n), top = l.reduce((a, o) => a + o.n, 0), en = l[0]?.n || 1;
      return `<div class="sayfa"><div class="sayfa-bas"><div><h1>İstatistikler</h1><p>${top ? `Bu cihazda ${top.toLocaleString('tr-TR')} kopyalama yaptın, ${l.length} farklı içerik kullandın.` : 'Bu cihazda henüz kopyalama yapılmadı.'} Sayılar ekibin ortak toplamı değildir.</p></div></div>
        ${l.length ? `<ul class="cubuk dar">${l.slice(0, 25).map(o => `<li><span>${kac(adi(o.x))}</span><b>${o.n}</b><i style="width:${o.n / en * 100}%"></i></li>`).join('')}</ul>` : '<p class="bos"><b>Liste boş</b>Bir mesaj ya da komut kopyaladığında burada sayılır.</p>'}</div>`;
    }
  };
  S.baglantilar = {
    html: () => `<div class="sayfa"><div class="sayfa-bas"><h1>Bağlantılar ve yedek</h1></div><div class="ikili"><section><h2 style="margin-bottom:12px">Bağlantılar</h2><div class="bagkartlar">${[...BAGLAR, ['Mevcut portal', ESKI, 'Etap takibi, ekip', 'hk'], ['Tablo kaynakları', '#kaynaklar', 'Bu portalda', 'tablo']].map(bagKart).join('')}</div></section>
        <section class="arac"><h2>Yedek</h2><p>Favorilerin, eklediğin mesajlar, notların ve hesapların bu tarayıcıda durur. Başka cihaza taşımak için yedeği kopyala, orada yapıştır.</p><div class="sira"><button type="button" class="dug ana" id="yKop">${ik('kopya')}Yedeği kopyala</button>${self === top0 ? '<button type="button" class="dug" id="yInd">Dosya olarak indir</button>' : ''}</div><label class="alan-l">Yedekten geri yükle<textarea class="giris" id="yGir" rows="4" placeholder="Kopyaladığın yedeği buraya yapıştır"></textarea></label><button type="button" class="dug" id="yYuk">Geri yükle</button><p class="soluk kucukyazi">Geri yükleme, bu cihazdaki kayıtların yerine geçer.</p></section></div></div>`,
    kur(m) {
      isilt(m); const y = () => JSON.stringify({ uygulama: 'hk-ekip', surum: 1, veri: Object.fromEntries(YEDEK.map(k => [k, K[k]])) });
      $('#yKop').onclick = () => kopyala(y(), 'Yedek kopyalandı');
      if ($('#yInd')) $('#yInd').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([y()], { type: 'application/json' })); const t = istanbul(); a.download = `hk-ekip-yedek-${t.y}-${String(t.a).padStart(2, '0')}-${String(t.g).padStart(2, '0')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
      $('#yYuk').onclick = () => {
        let d; try { d = JSON.parse($('#yGir').value); } catch { } if (!gecerli(d)) return bildir('Bu metin bir portal yedeği değil. Yedeği baştan sona kopyaladığından emin ol.');
        const es = Object.fromEntries(YEDEK.map(k => [k, K[k]])), kur = v => { for (const k of YEDEK) if (k in v) { K[k] = v[k]; kaydet(k); } if (!K.hesap.satir) K.hesap = { satir: {}, butce: '', ad: '' }; if (!Array.isArray(K.menu.sira) || !Array.isArray(K.menu.gizli)) K.menu = { sira: [], gizli: [] }; ciz(); };
        kur(d.veri); bildir('Yedek yüklendi', () => kur(es));
      };
    }
  };
  const anahtarHTML = (k, ad, ne) => `<label class="anahtar"><span><b>${ad}</b><small>${ne}</small></span><input type="checkbox" role="switch" data-ayar="${k}" ${oku(k, true) ? 'checked' : ''}></label>`;
  S.gorunum = {
    html() {
      const s = oku('tema', 'sistem'), t = istanbul(), bug = Date.UTC(t.y, t.a - 1, t.g);
      const sonraki = k => { const g = V.gunler.find(x => x.ad === OZEL[k].ad && Date.parse(x.bas + 'T00:00:00Z') >= bug); if (!g) return ''; const [y, a, d] = g.bas.split('-').map(Number); return tarihYaz({ y, a, g: d }, { day: 'numeric', month: 'long', year: 'numeric' }); };
      const sira = k => { const i = V.gunler.findIndex(x => x.ad === OZEL[k].ad && Date.parse(x.bas + 'T00:00:00Z') >= bug); return i < 0 ? 99 : i; };
      const mini = '<span class="mini" aria-hidden="true"><i class="m1"><svg viewBox="96 40 320 354"><use href="#kapi-isaret"/></svg></i><i class="m2"></i><i class="m3"></i><i class="m4"></i></span>';
      return `<div class="sayfa"><div class="sayfa-bas"><h1>Görünüm ve tema</h1></div>
        <section><h2>Tema</h2><div class="temakartlar">${TEMA.map(([id, a]) => `<button type="button" class="temakart" data-tema-sec="${id}" aria-pressed="${s === id}"><span class="ornek" ${id === 'sistem' ? '' : `data-tema="${id}"`}>${id === 'sistem' ? `<span class="cift"><span data-tema="gunduz">${mini}</span><span data-tema="gece">${mini}</span></span>` : mini}</span><b>${a}</b></button>`).join('')}</div></section>
        <section class="ayrik"><h2>Işık ve hareket</h2>${anahtarHTML('isik', 'Işık efektleri', 'Kapıdan süzülen ışık, dokununca sıçrayan kıvılcımlar ve kenar parıltıları')}${anahtarHTML('acilis', 'Açılış animasyonu', 'Portalı ilk açtığında kapı çizilir ve açılır')}
          ${sakin.matches ? '<p class="not">Cihazında “Hareketi azalt” açık. Efektler o kapanana kadar durur.</p>' : '<button type="button" class="dug" id="acilisOyna">Açılışı oynat</button>'}</section>
        <section class="ayrik"><h2>Özel günler</h2><p class="soluk">Kandil, Ramazan ve bayramlarda ana sayfa o güne göre giyinir. Birine dokunursan ana sayfada denersin; portalı kapatınca normale döner.</p>${anahtarHTML('ozelGun', 'Günü gelince kendiliğinden değişsin', 'Tarihler Diyanet’in dinî günler listesinden')}
          <div class="gunkartlar">${Object.entries(OZEL).sort((a, b) => sira(a[0]) - sira(b[0])).map(([k, o]) => `<button type="button" class="gunkart isikli" data-dene="${k}" data-ozel="${k}" aria-pressed="${deneme === k}"><svg viewBox="96 40 320 354" aria-hidden="true"><use href="#kapi-isaret"/></svg><span><b>${o.ad}</b><small>${o.ne}</small><small>${sonraki(k)}</small></span></button>`).join('')}</div>${deneme ? '<button type="button" class="dug" data-dene="">Denemeyi bitir</button>' : ''}</section></div>`;
    },
    kur(m) {
      m.onchange = e => { const a = e.target.dataset.ayar; if (!a) return; yaz(a, e.target.checked); if (a !== 'acilis') { gorunumUygula(); } };
      m.onclick = e => {
        if (e.target.closest('#acilisOyna')) return acilisOyna();
        const d = e.target.closest('[data-dene]'); if (!d) return; deneme = d.dataset.dene || null;
        isikla(e, () => { gorunumUygula(); if (deneme) { sayfa = 'ana'; history.pushState(null, '', '#ana'); scrollTo(0, 0); } ciz(); });
      };
    }
  };
  let top0; try { top0 = window.top; } catch { top0 = null; }

  /* ---------- menü, tema, yönlendirme ---------- */
  const navLink = x => disMi(x) ? `<a href="${ESKI}${x[3]}" target="_blank" rel="noopener">${ik(x[2])}<span>${x[1]}</span>${ik('dis', 'ik dis')}</a>` : `<a href="#${x[0]}" ${sayfa === x[0] ? 'aria-current="page"' : ''}>${ik(x[2])}<span>${x[1]}</span>${x[3] ? `<i>${x[3]}</i>` : ''}</a>`;
  const navHTML = () => navLink(['ana', 'Ana sayfa', 'ana']) + menuSirali().map(([b, l]) => `<h2>${b}</h2><div>${l.map(navLink).join('')}</div>`).join('') + '<p class="nav-not">Oklu bölümler hesap ister, mevcut portalda açılır.</p>';
  const TEMA = [['sistem', 'Cihaz'], ['gunduz', 'Gündüz'], ['kum', 'Kum İnci'], ['gece', 'Gece'], ['zumrut', 'Zümrüt'], ['premium', 'HK Premium'], ['mavi', 'Mavi'], ['altin', 'Antrasit Altın'], ['siyah', 'Siyah']];
  const temaHTML = () => { const s = oku('tema', 'sistem'); return TEMA.map(([id, a]) => `<button type="button" data-tema-sec="${id}" aria-pressed="${s === id}" title="${a}" aria-label="${a}">${id === 'sistem' ? '<i data-tema="gunduz"></i><i data-tema="gece"></i>' : `<i data-tema="${id}"></i>`}</button>`).join('') + `<a href="#gorunum" title="Görünüm ve tema" aria-label="Tüm görünüm ayarları">${ik('isik')}</a>`; };
  function gorunumUygula() {
    const k = document.documentElement, t = oku('tema', 'sistem'), oz = ozelGun();
    if (t === 'sistem') delete k.dataset.tema; else k.dataset.tema = t; if (oz) k.dataset.ozel = oz; else delete k.dataset.ozel; k.dataset.isik = oku('isik', true) ? 'acik' : 'kapali';
    $('meta[name=theme-color]').content = getComputedStyle(k).getPropertyValue('--alan').trim();
    $$('#temalar,.temalar2').forEach(x => x.innerHTML = temaHTML()); $$('.temakart').forEach(x => x.setAttribute('aria-pressed', x.dataset.temaSec === t)); isiklar.forEach(x => x.tazele());
  }
  /* Yeni görünüm, dokunulan yerden ışık gibi yayılır */
  let yayT = 0;
  function isikla(e, f) {
    const k = document.documentElement; if (!document.startViewTransition || sakin.matches) return f();
    const r = e.target.closest('button,a')?.getBoundingClientRect(), x = r ? r.left + r.width / 2 : innerWidth / 2, y = r ? r.top + r.height / 2 : innerHeight / 2, no = ++yayT;
    k.style.setProperty('--tx', x + 'px'); k.style.setProperty('--ty', y + 'px'); k.style.setProperty('--tr', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px'); k.classList.add('isik-yay');
    const g = document.startViewTransition(f), bit = () => { if (no === yayT) k.classList.remove('isik-yay'); }; g.ready.catch(() => {}); g.finished.then(bit, bit);
  }
  function acilisOyna() { const k = document.documentElement; delete k.dataset.acilis; void k.offsetWidth; k.dataset.acilis = ''; }
  { const k = document.documentElement, kapat = () => { delete k.dataset.acilis; }; $('#acilis').addEventListener('animationend', e => { if (e.target.id === 'acilis') kapat(); }); addEventListener('pointerdown', kapat, true); addEventListener('keydown', kapat, true); }
  const menuCiz = () => {
    $('#nav').innerHTML = navHTML();
    $('#alt').innerHTML = `<button type="button" id="menuAc">${ik('menu')}Menü</button>` + [['ana', 'Ana sayfa', 'ana'], ['mesajlar', 'Mesajlar', 'mesaj'], ['hesap', 'Hesapla', 'hesap'], ['favoriler', 'Favoriler', 'yildiz']].map(([id, a, s]) => `<a href="#${id}" ${sayfa === id ? 'aria-current="page"' : ''}>${ik(s)}${a}</a>`).join('');
    $('#menuAc').onclick = () => { const m = $('#menuPencere'); m.innerHTML = `<div class="yan mobil"><div class="marka"><svg viewBox="96 40 320 354" aria-hidden="true"><use href="#kapi-isaret"/></svg><span><b>Hayır Kapısı</b><small>Ekip portalı</small></span><button type="button" class="simge" data-kapat aria-label="Menüyü kapat">${ik('kapat')}</button></div><nav>${navHTML()}</nav><div class="yan-alt"><div class="kisa">${kisaHTML()}</div><fieldset class="tema"><legend>Görünüm</legend><div class="temalar2">${temaHTML()}</div></fieldset></div></div>`; m.showModal(); };
    const s = siradaki(); $('#ustVakit').innerHTML = `<b>${VAKIT.adlar[s.i]} ${VAKIT.yaz(s.saat)}</b><span>, ${kalanYaz(s.kalan)}</span>`;
  };
  function ciz() {
    const s = S[sayfa], m = $('#icerik'), kay = $('#yan').scrollTop; m.onclick = m.onchange = null; duzenKapat = () => {};
    birakSayfa(); birakSayfa = () => {}; akis = null; m.innerHTML = s.html(); s.kur?.(m); menuCiz(); $('#yan').scrollTop = kay; document.body.dataset.sayfa = sayfa;
    document.title = (sayfa === 'ana' ? '' : SAYFALAR.find(x => x[0] === sayfa)[1] + ', ') + 'HK Ekip Portalı';
  }
  function git() { const h = location.hash.slice(1), y = Object.hasOwn(S, h) ? h : 'ana'; if (h === 'icerik') return; $('#menuPencere').close(); if (y === sayfa) return; const ilk = !sayfa; sayfa = y; if (ilk) return ciz(); gecis(() => { ciz(); scrollTo(0, 0); if (!$('#icerik').contains(document.activeElement)) $('#icerik').focus({ preventScroll: true }); }); }
  document.addEventListener('click', e => {
    const k = e.target.closest('[data-kopya]'); if (k) return void Promise.resolve(ogeKopyala(k.dataset.kopya)).then(o => o !== false && onayla(k));
    const p = e.target.closest('[data-proje]'); if (p) return projeAc(+p.dataset.proje, p);
    const l = e.target.closest('[data-link]'); if (l) return void kopyala(l.dataset.link, 'Bağlantı kopyalandı');
    const t = e.target.closest('[data-tema-sec]'); if (t) { if (t.getAttribute('aria-pressed') !== 'true') isikla(e, () => { yaz('tema', t.dataset.temaSec); gorunumUygula(); }); return; }
    if (e.target.closest('#menuPencere a')) $('#menuPencere').close();
  });
  addEventListener('hashchange', git);
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', gorunumUygula);
  /* Işık parmağı ya da fareyi kartın içinde izler */
  { let is = 0; const izle = e => { const k = e.target.closest?.('.isikli'); if (!k || is) return; is = requestAnimationFrame(() => { is = 0; const r = k.getBoundingClientRect(); k.style.setProperty('--fx', e.clientX - r.left + 'px'); k.style.setProperty('--fy', e.clientY - r.top + 'px'); }); }; addEventListener('pointermove', izle, { passive: true }); addEventListener('pointerdown', izle, { passive: true }); }
  gorunumUygula(); $$('.kisa').forEach(x => x.innerHTML = kisaHTML()); git();

  /* Saat her dakika tazelenir; yazı yazılan alanlara dokunmaz */
  let sonDk = istanbul().dk;
  setInterval(() => { const d = istanbul().dk; if (d === sonDk || document.hidden) return; sonDk = d; if (ozelGun() !== (document.documentElement.dataset.ozel || '')) { gorunumUygula(); if (sayfa === 'ana' && !$('#kapiGiris').value) return ciz(); } const s = siradaki(); $('#ustVakit').innerHTML = `<b>${VAKIT.adlar[s.i]} ${VAKIT.yaz(s.saat)}</b><span>, ${kalanYaz(s.kalan)}</span>`; if (sayfa === 'ana') { $('#kapiSaat').innerHTML = kapiSaati(); $$('#kapiSaat .dolu, #kapiSaat .ice, #kapiSaat .kapi-isik').forEach(x => x.style.animation = 'none'); } }, 5000);
}
