/* Ana sayfadaki ışık sahnesi. Her zaman kapıdan süzülen ışık tozu; kandil, Ramazan ve bayramlarda o güne özel şekiller.
   Ekranda görünmezken durur. Cihazda "hareketi azalt" açıksa tek kare çizilir. */
window.ISIK = (() => {
  const sakin = matchMedia('(prefers-reduced-motion:reduce)'), R = Math.random, T = Math.PI * 2, arasi = (a, b) => a + R() * (b - a);
  const SAHNE = { regaib: ['fener', 'toz'], mirac: ['yildiz', 'toz'], berat: ['halka', 'toz'], mevlid: ['yaprak'], kadir: ['huzme', 'yildiz'], ramazan: ['fener', 'yildiz', 'toz'], 'ramazan-bayrami': ['cicek', 'toz'], kurban: ['cicek', 'toz'] };

  /* Görünür olduğu sürece her karede f(geçen saniye, toplam saniye) çağırır */
  function dongu(el, f) {
    if (sakin.matches) { f(0, 3); return () => {}; }
    let id = 0, son = 0, top = 0;
    const kare = z => { const dt = Math.min(.05, (z - son) / 1000 || 0); son = z; top += dt; f(dt, top); id = requestAnimationFrame(kare); };
    const g = new IntersectionObserver(([x]) => { cancelAnimationFrame(id); if (x.isIntersecting) { son = performance.now(); id = requestAnimationFrame(kare); } }); g.observe(el);
    return () => { g.disconnect(); cancelAnimationFrame(id); };
  }
  function hazirla(t) {
    const c = t.getContext('2d'), o = { c, w: 0, h: 0 };
    o.olc = () => { const k = Math.min(2, devicePixelRatio || 1); o.w = t.clientWidth; o.h = t.clientHeight; t.width = o.w * k; t.height = o.h * k; c.setTransform(k, 0, 0, k, 0, 0); };
    o.olc(); return o;
  }
  const renk = ad => getComputedStyle(document.documentElement).getPropertyValue(ad).trim();
  function parlak(r, boy = 32) {
    const t = document.createElement('canvas'); t.width = t.height = boy; const c = t.getContext('2d'), g = c.createRadialGradient(boy / 2, boy / 2, 0, boy / 2, boy / 2, boy / 2);
    c.fillStyle = r; c.fillRect(0, 0, boy, boy); g.addColorStop(0, '#000'); g.addColorStop(.25, '#000a'); g.addColorStop(1, '#0000'); c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, boy, boy); return t;
  }

  /* tuval: bölümü kaplayan canvas, kapi: ışığın çıktığı kapı çizimi, tur: özel gün adı ya da '' */
  function sahne(tuval, kapi, tur) {
    const o = hazirla(tuval), c = o.c, bol = tuval.parentElement, tur2 = SAHNE[tur] || ['toz'];
    let P1, P2, K1, K2, x0, y0, en, dar, ust, toz, yildiz, yaprak, cicek, feneri, kayan = null, kayZ = 2, imlec = { x: 0, y: 0, a: 0, h: 0 }, kivil = [];
    const tozla = p => Object.assign(p, { x: x0 + arasi(-.2, .2) * en, y: y0 + arasi(-.1, .3) * en, vx: dar ? arasi(-24, 22) : arasi(-72, 26), vy: arasi(-27, -7), r: R() < .16 ? arasi(12, 22) : arasi(3.5, 9), o: arasi(7, 14), z: 0, f: R() * T, k: R() < .72 });
    /* Yazıların arkasından geçen şekiller soluklaşır */
    const yazida = p => (dar ? p.y < ust : p.x < o.w * .52) ? .38 : 1;
    const dagit = p => Object.assign(p, { x: R() * o.w, y: R() * o.h });
    function kur() {
      o.olc(); K1 = renk('--k1'); K2 = renk('--k2'); P1 = parlak(renk('--pirinc')); P2 = parlak(K1);
      const a = tuval.getBoundingClientRect(), b = kapi.getBoundingClientRect(); dar = o.w < 700; en = b.width; x0 = b.left - a.left + b.width / 2; y0 = b.top - a.top + b.height * .62; ust = b.top - a.top;
      const n = Math.max(26, Math.min(76, o.w * o.h / 9500)) | 0;
      toz = Array.from({ length: n }, () => { const p = tozla({}); p.z = R() * p.o; p.x += p.vx * p.z; p.y += p.vy * p.z; return p; });
      yildiz = Array.from({ length: Math.min(46, n) }, () => dagit({ r: arasi(1.2, 3.2), f: R() * T, h: arasi(.5, 1.6), v: tur === 'mirac' ? arasi(4, 15) : 0 }));
      yaprak = Array.from({ length: dar ? 11 : 20 }, () => dagit({ r: dar ? arasi(6, 11) : arasi(9, 16), f: R() * T, v: arasi(14, 30), d: arasi(-1.2, 1.2) }));
      cicek = Array.from({ length: dar ? 8 : 15 }, () => dagit({ r: arasi(9, dar ? 20 : 30), f: R() * T, v: arasi(3, 9), o: arasi(7, 13), z: R() * 13, d: arasi(-.25, .25) }));
      feneri = dar ? [[o.w - 27, 46, 11]] : [[b.left - a.left - 26, 92, 17], [b.right - a.left + 14, 58, 14]];
    }
    const nokta = (s, x, y, r, a) => { c.globalAlpha = Math.max(0, Math.min(1, a)); c.drawImage(s, x - r, y - r, r * 2, r * 2); };
    const CIZ = {
      toz(dt, t) { nokta(P1, x0, y0 - en * .08, en * .78, .15 + .05 * Math.sin(t * .8)); for (const p of toz) { p.z += dt; if (p.z > p.o) tozla(p); p.f += dt; p.x += (p.vx + Math.sin(p.f) * 7) * dt; p.y += p.vy * dt; const u = Math.hypot(p.x - imlec.x, p.y - imlec.y); if (imlec.a > .05 && u < 130) { p.x += (p.x - imlec.x) / u * 34 * dt * imlec.a; p.y += (p.y - imlec.y) / u * 34 * dt * imlec.a; } nokta(p.k ? P1 : P2, p.x, p.y, p.r, Math.sin(p.z / p.o * Math.PI) * (p.r > 11 ? .34 : .85)); } },
      yildiz(dt, t) {
        for (const p of yildiz) { p.y -= p.v * dt; if (p.y < -6) { p.y = o.h; p.x = R() * o.w; } const a = (.28 + .55 * Math.sin(t * p.h + p.f) ** 2) * (yazida(p) < 1 ? .6 : 1); nokta(P2, p.x, p.y, p.r * 3, a * .8); c.globalAlpha = a; c.fillStyle = K1; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? p.r * .32 : p.r * 1.5, u = i * T / 8; c.lineTo(p.x + Math.cos(u) * r, p.y + Math.sin(u) * r); } c.fill(); }
        if (tur !== 'mirac') return; kayZ -= dt; if (!kayan && kayZ < 0) kayan = { x: arasi(.1, .7) * o.w, y: o.h * .85, z: 0 };
        if (kayan) { kayan.z += dt; const s = kayan.z / 1.5, x = kayan.x + s * o.w * .32, y = kayan.y - s * o.h * .95, g = c.createLinearGradient(x, y, x - o.w * .08, y + o.h * .24); g.addColorStop(0, K1); g.addColorStop(1, 'transparent'); c.globalAlpha = Math.sin(Math.min(1, s) * Math.PI) * .9; c.strokeStyle = g; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - o.w * .08, y + o.h * .24); c.stroke(); nokta(P2, x, y, 9, c.globalAlpha); if (s >= 1) { kayan = null; kayZ = arasi(3, 6); } }
      },
      halka(dt, t) { c.strokeStyle = K2; for (let i = 0; i < 4; i++) { const s = (t / 9 + i / 4) % 1; c.globalAlpha = (1 - s) ** 1.6 * Math.min(1, s * 8) * .55; c.lineWidth = 1 + 3 * (1 - s); c.beginPath(); c.arc(x0, y0 - en * .1, en * (.24 + s * 1.15), 0, T); c.stroke(); } },
      yaprak(dt, t) { for (const p of yaprak) { p.y += p.v * dt; p.f += p.d * dt; p.x += Math.sin(t * .7 + p.f) * 16 * dt; if (p.y > o.h + 12) { p.y = -14; p.x = R() * o.w; } c.save(); c.translate(p.x, p.y); c.rotate(p.f); c.scale(1, .45 + .5 * Math.abs(Math.sin(t * .8 + p.f))); c.globalAlpha = .7 * yazida(p); c.fillStyle = K2; c.beginPath(); c.moveTo(0, p.r); c.bezierCurveTo(-p.r * 1.3, 0, -p.r * .8, -p.r * 1.1, 0, -p.r * .7); c.bezierCurveTo(p.r * .8, -p.r * 1.1, p.r * 1.3, 0, 0, p.r); c.fill(); c.restore(); } },
      cicek(dt, t) { c.lineWidth = 1.4; for (const p of cicek) { p.z += dt; if (p.z > p.o) { dagit(p); p.z = 0; } p.f += p.d * dt; p.y += p.v * dt; const s = p.z / p.o, ac = 1 - (1 - Math.min(1, s * 2.4)) ** 3; c.save(); c.translate(p.x, p.y); c.rotate(p.f); c.globalAlpha = Math.sin(Math.min(1, s) * Math.PI) * .7 * yazida(p); c.strokeStyle = p.r > 17 ? K2 : renkP; const r = p.r * ac; for (let i = 0; i < 2; i++) { c.rotate(T / 8 * i); c.strokeRect(-r * .7, -r * .7, r * 1.4, r * 1.4); } c.beginPath(); c.arc(0, 0, r * .38, 0, T); c.stroke(); c.restore(); } },
      huzme(dt, t) { for (let i = 0; i < 5; i++) { const u = (i - 2) * .2 + Math.sin(t * .16 + i * 1.7) * .09, b = o.h * 1.25, g = c.createLinearGradient(x0, -20, x0 + Math.sin(u) * b, b); g.addColorStop(0, K1); g.addColorStop(1, 'transparent'); c.globalAlpha = .13 + .07 * Math.sin(t * .5 + i * 2); c.fillStyle = g; c.beginPath(); c.moveTo(x0 - 5, -20); c.lineTo(x0 + Math.sin(u - .055) * b, Math.cos(u - .055) * b); c.lineTo(x0 + Math.sin(u + .055) * b, Math.cos(u + .055) * b); c.lineTo(x0 + 5, -20); c.fill(); } },
      fener(dt, t) {
        for (const [x, ip, r] of feneri) {
          const u = Math.sin(t * .75 + x) * .07; c.save(); c.translate(x, 0); c.rotate(u); c.globalAlpha = .7; c.strokeStyle = renkP; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, ip); c.stroke();
          nokta(P1, 0, ip + r * 1.7, r * 4.6, .42 + .1 * Math.sin(t * 2.1 + x)); c.globalAlpha = 1; c.fillStyle = renkP;
          c.beginPath(); c.moveTo(0, ip - 1); c.quadraticCurveTo(r * .25, ip + r * .55, r * .8, ip + r * .75); c.lineTo(-r * .8, ip + r * .75); c.quadraticCurveTo(-r * .25, ip + r * .55, 0, ip - 1); c.fill();
          c.beginPath(); c.moveTo(-r * .7, ip + r * .75); c.quadraticCurveTo(-r * 1.25, ip + r * 1.7, -r * .55, ip + r * 2.7); c.lineTo(r * .55, ip + r * 2.7); c.quadraticCurveTo(r * 1.25, ip + r * 1.7, r * .7, ip + r * .75); c.closePath(); const g = c.createRadialGradient(0, ip + r * 1.8, 0, 0, ip + r * 1.8, r * 1.3); g.addColorStop(0, '#fffbe9'); g.addColorStop(1, renkP); c.fillStyle = g; c.fill();
          c.globalAlpha = .75; c.strokeStyle = renk0; c.lineWidth = r * .1; c.beginPath(); for (const k of [-1, 0, 1]) { c.moveTo(k * r * .32, ip + r * .75); c.quadraticCurveTo(k * r * .62, ip + r * 1.7, k * r * .26, ip + r * 2.7); } c.stroke(); c.globalAlpha = 1; c.fillStyle = renkP; c.fillRect(-r * .62, ip + r * 2.65, r * 1.24, r * .28); c.beginPath(); c.arc(0, ip + r * 3.2, r * .16, 0, T); c.fill(); c.restore();
        }
      }
    };
    let renkP, renk0; const kur2 = () => { renkP = renk('--pirinc'); renk0 = renk('--zeminalt'); kur(); };
    kur2();
    const yer = e => { const a = tuval.getBoundingClientRect(); imlec.x = e.clientX - a.left; imlec.y = e.clientY - a.top; };
    const git = e => { if (e.pointerType === 'mouse') { yer(e); imlec.h = 1; } }, cik = () => { imlec.h = 0; };
    /* Dokunulan yerden birkaç kıvılcım sıçrar */
    const bas = e => { yer(e); if (!sakin.matches) for (let i = 0; i < 12; i++) { const u = R() * T, v = arasi(20, 95); kivil.push({ x: imlec.x, y: imlec.y, vx: Math.cos(u) * v, vy: Math.sin(u) * v - 25, r: arasi(3, 8), z: 0, o: arasi(.6, 1.3) }); } };
    bol.addEventListener('pointermove', git, { passive: true }); bol.addEventListener('pointerleave', cik); bol.addEventListener('pointerdown', bas, { passive: true });
    const cizim = (dt, t) => {
      c.globalAlpha = 1; c.clearRect(0, 0, o.w, o.h); for (const ad of tur2) CIZ[ad](dt, t);
      imlec.a += (imlec.h - imlec.a) * Math.min(1, dt * 5); if (imlec.a > .02) nokta(P1, imlec.x, imlec.y, 190, imlec.a * .2);
      kivil = kivil.filter(p => { p.z += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.6 * dt; nokta(P1, p.x, p.y, p.r, 1 - p.z / p.o); return p.z < p.o; }); c.globalAlpha = 1;
    };
    const dur = dongu(tuval, cizim), ro = new ResizeObserver(() => { if (tuval.clientWidth !== o.w || Math.abs(tuval.clientHeight - o.h) > 2) { kur2(); if (sakin.matches) cizim(0, 3); } }); ro.observe(tuval);
    return { tazele: () => { kur2(); if (sakin.matches) cizim(0, 3); }, dur() { dur(); ro.disconnect(); bol.removeEventListener('pointermove', git); bol.removeEventListener('pointerleave', cik); bol.removeEventListener('pointerdown', bas); } };
  }

  /* Mahya: minareler arasına asılan ışıklı yazı. Harfler ampul ampul yanar. */
  const HARF = { K: '10001100101010011000101001001010001', A: '01110100011000111111100011000110001', N: '10001110011010110011100011000110001', D: '11110100011000110001100011000111110', I: '111010010010010010111', L: '10000100001000010000100001000011111', Z: '11111000010001000100010001000011111', M: '10001110111010110101100011000110001', U: '10001100011000110001100011000101110', B: '11110100011000111110100011000111110', R: '11110100011000111110101001001010001', E: '11111100001000011110100001000011111', O: '01110100011000110001100011000101110', S: '01111100001000001110000010000111110', C: '01110100011000010000100001000101110', G: '01110100011000010111100011000101110', H: '10001100011000111111100011000110001', Y: '10001100010101000100001000010000100' };
  const EK = { İ: ['I', 'nokta'], Ü: ['U', 'cift'], Ö: ['O', 'cift'], Ş: ['S', 'kuyruk'], Ç: ['C', 'kuyruk'] };
  function dizgi(s) {
    let x = 0; const n = [];
    for (const h of s) {
      if (h === ' ') { x += 4; continue; } const [ana, ek] = EK[h] || [h], d = HARF[ana], g = d.length / 7;
      for (let i = 0; i < d.length; i++) if (d[i] === '1') n.push([x + i % g, 2 + (i / g | 0)]);
      if (ek === 'nokta') n.push([x + 1, 0]); if (ek === 'cift') n.push([x + 1, 0], [x + 3, 0]); if (ek === 'kuyruk') n.push([x + 2, 9]); x += g + 1;
    }
    return { n, en: x - 1 };
  }
  function mahya(tuval, satirlar, canli) {
    const k = tuval.parentElement.clientWidth, tek = dizgi(satirlar.join(' ')), l = k / tek.en >= 4 ? [tek] : satirlar.map(dizgi), en = Math.max(...l.map(x => x.en)), b = Math.min(5.4, (k - 4) / en), sy = 13;
    tuval.style.width = en * b + 4 + 'px'; tuval.style.height = l.length * sy * b + 4 + 'px';
    const o = hazirla(tuval), c = o.c, amp = []; l.forEach((s, i) => s.n.forEach(([x, y]) => amp.push({ x, y: y + i * sy, i, z: x / en * 1.5 + i * .5 + R() * .35, f: R() * T, h: arasi(.7, 2.4) })));
    let P, r1, r2, sonK = -1; const renkle = () => { P = parlak(renk('--pirinc')); r1 = renk('--k1'); r2 = renk('--pirinc'); }; renkle();
    const sark = (x, i) => Math.sin(Math.min(1, x / l[i].en) * Math.PI) * 1.1;
    const ciz = (dt, t) => {
      if (canli && t > 3.2 && !sakin.matches) { if (t - sonK < .066) return; } sonK = t; if (!canli) t = 9; c.clearRect(0, 0, o.w, o.h);
      c.strokeStyle = r2; c.lineWidth = .8; c.globalAlpha = .35; l.forEach((s, i) => { c.beginPath(); for (let x = 0; x <= s.en; x += 2) c.lineTo(2 + x * b, 1 + (i * sy + sark(x, i) - .4) * b); c.stroke(); });
      for (const a of amp) { const x = 2 + (a.x + .5) * b, y = 2 + (a.y + .5 + sark(a.x, a.i)) * b, yan = t < a.z ? 0 : t < a.z + .18 ? (R() < .5 ? .3 : 1) : .86 + .14 * Math.sin(t * a.h + a.f); c.globalAlpha = .16 + yan * .5; c.drawImage(P, x - b * 1.15, y - b * 1.15, b * 2.3, b * 2.3); c.globalAlpha = .14 + yan * .86; c.fillStyle = yan > .5 ? r1 : r2; c.beginPath(); c.arc(x, y, b * .34, 0, T); c.fill(); }
      c.globalAlpha = 1;
    };
    if (!canli) { ciz(0, 9); return { dur() {}, tazele() { renkle(); ciz(0, 9); } }; }
    return { dur: dongu(tuval, ciz), tazele() { renkle(); sonK = -1; if (sakin.matches) ciz(0, 9); } };
  }
  return { sahne, mahya };
})();
