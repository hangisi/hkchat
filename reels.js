/* HK CHAT — Reels: kaydırmalı kısa video akışı (yüklenen videolar + YouTube / Instagram / TikTok linkleri) */
'use strict';
const hkReels = (() => {
  const H = window.HK; const { S, sb, $, $$, h, esc, I } = H;
  let list = [], likes = new Map(), myLikes = new Set(), soundOn = localStorage.getItem('hk-reel-snd') !== '0';

  function parse(url) {
    url = (url || '').trim();
    let m;
    if ((m = url.match(/(?:youtube\.com\/(?:shorts\/|watch\?(?:.*&)?v=|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i))) return { kind: 'youtube', ext_id: m[1], url: `https://www.youtube.com/shorts/${m[1]}` };
    if ((m = url.match(/instagram\.com\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]+)/i))) return { kind: 'instagram', ext_id: m[2], url: `https://www.instagram.com/${m[1].startsWith('reel') ? 'reel' : m[1]}/${m[2]}/`, sub: m[1].startsWith('reel') ? 'reel' : m[1] };
    if ((m = url.match(/tiktok\.com\/(?:@[\w.-]+\/video|v|embed(?:\/v2)?|player\/v1)\/(\d{8,})/i))) return { kind: 'tiktok', ext_id: m[1], url: `https://www.tiktok.com/video/${m[1]}` };
    return null;
  }
  const isShort = u => /^(https?:\/\/)?(vm|vt)\.tiktok\.com\/|tiktok\.com\/t\/|instagr\.am\/|youtu\.be\//i.test(u || '');
  const embedOf = r => r.kind === 'youtube' ? `https://www.youtube.com/embed/${r.ext_id}?autoplay=1&mute=${soundOn ? 0 : 1}&loop=1&playlist=${r.ext_id}&playsinline=1&rel=0&modestbranding=1&controls=1`
    : r.kind === 'instagram' ? `https://www.instagram.com/${r.meta?.sub || 'reel'}/${r.ext_id}/embed/`
      : r.kind === 'tiktok' ? `https://www.tiktok.com/player/v1/${r.ext_id}?autoplay=1&loop=1&music_info=1&description=1&rel=0` : '';
  const srcName = { youtube: 'YouTube', instagram: 'Instagram', tiktok: 'TikTok', video: '' };

  async function load() {
    const [{ data: r, error }, { data: l }] = await Promise.all([
      sb.from('reels').select('*').order('created_at', { ascending: false }).limit(200),
      sb.from('reel_likes').select('reel_id,user_id')
    ]);
    if (error) throw error;
    list = (r || []).filter(x => !S.blocks?.has?.(x.user_id));
    likes = new Map(); myLikes = new Set();
    for (const x of l || []) { likes.set(x.reel_id, (likes.get(x.reel_id) || 0) + 1); if (x.user_id === S.me.id) myLikes.add(x.reel_id); }
  }

  function itemHTML(r) {
    const mine = r.user_id === S.me.id; const can = mine || S.me.is_admin;
    const media = r.kind === 'youtube' ? `<div class="rytbox"><div class="ryt"></div></div>${ctlHTML()}`
      : r.kind === 'video'
      ? `<video data-src="${esc(r.url)}" playsinline loop preload="none" ${r.meta?.poster ? `poster="${esc(r.meta.poster)}"` : ''}></video>${ctlHTML()}`
      : `<div class="rext ${r.kind}"><iframe data-src="${esc(embedOf(r))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="reel"></iframe><div class="rload"><span class="spin"></span>${esc(srcName[r.kind])} yükleniyor…</div></div>`;
    return `<section class="reel${r.kind === 'youtube' ? ' yt paused' : ''}" data-id="${r.id}"${r.kind === 'youtube' ? ` data-yt="${esc(r.ext_id)}" style="--th:url('https://i.ytimg.com/vi/${esc(r.ext_id)}/hqdefault.jpg')"` : ''}>${media}
      <div class="rside">
        <button data-like class="${myLikes.has(r.id) ? 'on' : ''}">${I('heart')}<b>${likes.get(r.id) || ''}</b></button>
        <button data-share>${I('fwd')}<b>Gönder</b></button>
        ${r.kind !== 'video' ? `<a href="${esc(r.url)}" target="_blank" rel="noopener" data-open>${I('ext')}<b>${esc(srcName[r.kind])}</b></a>` : `<button data-snd>${I(soundOn ? 'vol' : 'mute')}<b>Ses</b></button>`}
        ${can ? `<button data-del>${I('trash')}<b>Sil</b></button>` : ''}
      </div>
      <div class="rinfo"><div class="ru" data-u="${r.user_id}">${H.avHTML(S.prof.get(r.user_id), 's')}<b>${esc(H.pname(r.user_id))}</b><span>${H.fmtT(r.created_at)}</span>${r.kind !== 'video' ? `<em>${esc(srcName[r.kind])}</em>` : ''}</div>${r.caption ? `<div class="rc">${esc(r.caption)}</div>` : ''}</div>
      <div class="rheart">${I('heart')}</div></section>`;
  }

  async function open(startId) {
    if ($('#reels')) return;
    const el = h(`<div id="reels" class="in"><div class="rtop"><button class="ib" data-x title="Kapat">${I('back')}</button><div class="rtabs"><button data-tab="f" class="on">Arkadaşlar</button><button data-tab="k">Keşfet</button></div><span class="grow"></span><button class="rnew" data-add>${I('plus')} Paylaş</button></div><div class="rchips hide"></div><div class="rfeed"><div class="rempty"><span class="spin"></span></div></div></div>`);
    H.appEl.appendChild(el);
    const feed = el.querySelector('.rfeed');
    const close = () => { el.classList.add('out'); stopAll(); setTimeout(() => { el.remove(); io?.disconnect(); ch && sb.removeChannel(ch); }, 280); };
    el.closeTop = () => { close(); return true; };
    el.querySelector('[data-x]').onclick = close;
    el.querySelector('[data-add]').onclick = () => addReel(() => render(true));
    const onKey = e => { if (!document.body.contains(el)) return H.D().removeEventListener('keydown', onKey); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); feed.scrollBy({ top: (e.key === 'ArrowDown' ? 1 : -1) * feed.clientHeight, behavior: 'smooth' }); } };
    H.D().addEventListener('keydown', onKey);
    let io = null, ch = null;
    const stopAll = () => $$('.reel', feed).forEach(deactivate);
    async function render(scrollTop) {
      try { await load(); } catch (e) { feed.innerHTML = `<div class="rempty">${I('reels')}<b>Reels yüklenemedi</b><small>${esc(e.message || '')}</small></div>`; return; }
      io?.disconnect();
      if (!list.length) { feed.innerHTML = `<div class="rempty">${I('reels')}<b>Henüz reels yok</b><small>İlk videoyu sen paylaş: kendi videonu yükle ya da YouTube Shorts, Instagram Reels veya TikTok linki ekle.</small><button class="btn" data-add2>${I('plus')} Reels paylaş</button></div>`; feed.querySelector('[data-add2]').onclick = () => addReel(() => render(true)); return; }
      feed.innerHTML = list.map(itemHTML).join('');
      $$('.reel', feed).forEach(wire);
      io = new IntersectionObserver(ents => ents.forEach(en => en.isIntersecting && en.intersectionRatio > .6 ? activate(en.target) : deactivate(en.target)), { root: feed, threshold: [0, .6, 1] });
      $$('.reel', feed).forEach(s => io.observe(s));
      const t = startId && feed.querySelector(`.reel[data-id="${startId}"]`); startId = null;
      if (t) t.scrollIntoView(); else if (scrollTop) feed.scrollTop = 0;
    }
    let tab = 'f';
    const chips = el.querySelector('.rchips');
    $$('[data-tab]', el).forEach(b => b.onclick = () => {
      if (b.dataset.tab === tab) return; tab = b.dataset.tab;
      $$('[data-tab]', el).forEach(x => x.classList.toggle('on', x === b));
      stopAll(); io?.disconnect(); el.querySelector('.rnewtip')?.remove();
      chips.classList.toggle('hide', tab !== 'k'); el.classList.toggle('kesfet', tab === 'k');
      if (tab === 'f') render(true); else kesfet(feed, chips, o => { io = o; });
    });
    render();
    ch = sb.channel('reels-live').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reels' }, p => { if (tab === 'f' && p.new.user_id !== S.me.id && !el.querySelector('.rnewtip')) { const b = h(`<button class="rnewtip">${I('up')} Yeni reels</button>`); b.onclick = () => { b.remove(); render(true); }; el.appendChild(b); } }).subscribe();
  }

  function activate(s) {
    if (s.classList.contains('act')) return; s.classList.add('act');
    if (s.dataset.yt) return ytActivate(s);
    const v = s.querySelector('video');
    if (v) {
      if (!v.src) v.src = v.dataset.src;
      v.muted = !soundOn;
      v.play().catch(() => { v.muted = true; soundOn = false; updSnd(s); v.play().catch(() => s.classList.add('paused')); });
    }
    const f = s.querySelector('iframe');
    if (f && !f.src) { f.onload = () => s.querySelector('.rload')?.remove(); f.src = f.dataset.src; setTimeout(() => s.querySelector('.rload')?.remove(), 9000); }
    const next = s.nextElementSibling?.querySelector('video'); if (next && !next.src) { next.preload = 'metadata'; next.src = next.dataset.src; }
  }
  function deactivate(s) {
    if (!s.classList.contains('act')) return; s.classList.remove('act');
    if (s.dataset.yt) return ytStop(s);
    const v = s.querySelector('video'); if (v) v.pause();
    const f = s.querySelector('iframe'); if (f && f.src) { f.removeAttribute('src'); f.src = 'about:blank'; f.removeAttribute('src'); if (!s.querySelector('.rload')) s.querySelector('.rext').insertAdjacentHTML('beforeend', `<div class="rload"><span class="spin"></span>Yükleniyor…</div>`); }
  }
  function updSnd(s) { const b = s.querySelector('[data-snd]'); if (b) b.innerHTML = `${I(soundOn ? 'vol' : 'mute')}<b>Ses</b>`; }

  function wire(s) {
    const id = s.dataset.id; const r = list.find(x => x.id === id);
    const v = s.querySelector('video'), pb = s.querySelector('.rplay');
    let lastTap = 0, tapT = null;
    if (v) {
      s._api = { play: () => v.play().catch(() => { }), pause: () => v.pause(), paused: () => v.paused, time: () => v.currentTime, dur: () => v.duration || 0, seek: t => { v.currentTime = t; } };
      v.addEventListener('play', () => s.classList.remove('paused')); v.addEventListener('pause', () => s.classList.toggle('paused', s.classList.contains('act')));
      v.addEventListener('waiting', () => s.classList.add('buf')); v.addEventListener('playing', () => s.classList.remove('buf'));
      ctlWire(s, () => like(s, r, true));
    }
    if (r.kind === 'youtube') ctlWire(s, () => like(s, r, true));
    s.querySelector('[data-like]').onclick = () => like(s, r);
    s.querySelector('[data-snd]')?.addEventListener('click', () => { soundOn = !soundOn; localStorage.setItem('hk-reel-snd', soundOn ? '1' : '0'); if (v) { v.muted = !soundOn; if (!v.muted) v.play().catch(() => { }); } $$('#reels .reel').forEach(updSnd); });
    s.querySelector('[data-share]').onclick = () => share(r);
    s.querySelector('[data-del]')?.addEventListener('click', async () => {
      if (!await H.ask('Bu reels silinsin mi?', 'Sil')) return;
      const { error } = await sb.from('reels').delete().eq('id', r.id); if (error) return H.errT(error);
      if (r.file_path) H.rmMedia(r.file_path);
      deactivate(s); s.style.transition = 'opacity .3s,transform .3s'; s.style.opacity = '0'; s.style.transform = 'scale(.9)'; setTimeout(() => s.remove(), 300);
      list = list.filter(x => x.id !== r.id); H.toast('Reels silindi');
    });
    s.querySelector('.ru').onclick = () => { $('#reels')?.closeTop(); setTimeout(() => hkSocial.profile(r.user_id), 300); };
  }

  /* ---------- özel oynatma kontrolleri (yüklenen video + YouTube) ---------- */
  const fmt = t => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const ctlHTML = () => `<div class="rtap"></div><div class="rbig">${I('play')}</div><div class="rskip l">${I('back')}<b>10 sn</b></div><div class="rskip r"><b>10 sn</b>${I('back')}</div><div class="rbuf"><span class="spin"></span></div>
    <div class="rbar"><span class="rt">0:00</span><div class="rtrack"><i class="rfill"></i><i class="rknob"></i></div><span class="rd">0:00</span></div>`;
  function ctlWire(s, onDouble) {
    const tap = s.querySelector('.rtap'), track = s.querySelector('.rtrack'), fill = s.querySelector('.rfill'), knob = s.querySelector('.rknob'), tt = s.querySelector('.rt'), dd = s.querySelector('.rd');
    let lastTap = 0, tapT = null, drag = false, raf = 0;
    const api = () => s._api;
    const paint = p => { fill.style.width = p * 100 + '%'; knob.style.left = p * 100 + '%'; };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!document.body.contains(s)) return cancelAnimationFrame(raf);
      const a = api(); if (!a || drag || !s.classList.contains('act')) return;
      const d = a.dur(); if (!d) return;
      paint(Math.min(1, a.time() / d)); tt.textContent = fmt(a.time()); dd.textContent = fmt(d);
    };
    loop();
    const skip = (dir) => { const a = api(); if (!a) return; a.seek(Math.max(0, Math.min(a.dur() - .3, a.time() + dir * 10))); const k = s.querySelector('.rskip.' + (dir > 0 ? 'r' : 'l')); k.classList.remove('go'); void k.offsetWidth; k.classList.add('go'); };
    tap.addEventListener('click', e => {
      const a = api(); if (!a) return;
      const now = Date.now(), x = e.offsetX / tap.clientWidth;
      if (now - lastTap < 300) {
        clearTimeout(tapT); lastTap = 0;
        if (x < .3) skip(-1); else if (x > .7) skip(1); else onDouble?.();
        return;
      }
      lastTap = now;
      tapT = setTimeout(() => {
        if (a.paused()) a.play(); else a.pause();
        const b = s.querySelector('.rbig'); b.innerHTML = I(a.paused() ? 'play' : 'pause'); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
      }, 300);
    });
    const at = e => { const r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); };
    const bar = s.querySelector('.rbar');
    bar.addEventListener('pointerdown', e => {
      const a = api(); if (!a || !a.dur()) return;
      e.preventDefault(); e.stopPropagation(); drag = true; s.classList.add('seeking');
      const d = a.dur(); let p = at(e); paint(p); tt.textContent = fmt(p * d);
      const mv = ev => { p = at(ev); paint(p); tt.textContent = fmt(p * d); };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); drag = false; s.classList.remove('seeking'); a.seek(p * d); if (a.paused()) a.play(); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
  }

  /* ---------- Keşfet: YouTube Shorts akışı ---------- */
  let ytApiP = null;
  function ytApi() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (ytApiP) return ytApiP;
    ytApiP = new Promise((res, rej) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
      const sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; sc.onerror = () => { ytApiP = null; rej(new Error('YouTube yüklenemedi')); };
      document.head.appendChild(sc);
      setTimeout(() => { if (!window.YT?.Player) { ytApiP = null; rej(new Error('YouTube yanıt vermedi')); } }, 15000);
    });
    return ytApiP;
  }
  let K = { q: '', topic: 0, items: [], next: null, busy: false, topics: [] };
  function ytItemHTML(x) {
    return `<section class="reel yt" data-yt="${esc(x.id)}" style="--th:url('${esc(x.thumb)}')"><div class="rytbox"><div class="ryt"></div></div>${ctlHTML()}
      <div class="rside">
        <button data-share>${I('fwd')}<b>Gönder</b></button>
        <button data-snd>${I(soundOn ? 'vol' : 'mute')}<b>Ses</b></button>
        <button data-pin>${I('plus')}<b>Ekle</b></button>
        <a href="https://www.youtube.com/shorts/${esc(x.id)}" target="_blank" rel="noopener">${I('ext')}<b>YouTube</b></a>
      </div>
      <div class="rinfo"><div class="ru nolink"><b>${esc(x.channel)}</b><em>YouTube</em></div>${x.title ? `<div class="rc">${esc(x.title)}</div>` : ''}</div><div class="rheart">${I('heart')}</div></section>`;
  }
  async function kesfet(feed, chips, setIO, more) {
    if (!more) {
      K.items = []; K.next = null;
      feed.innerHTML = `<div class="rempty"><span class="spin"></span><small>Videolar getiriliyor…</small></div>`;
    }
    if (K.busy) return; K.busy = true;
    const { data, error } = await sb.functions.invoke('yt', { body: { q: K.q, topic: K.q ? undefined : K.topic, page: more ? K.next : '' } }).catch(e => ({ error: e }));
    K.busy = false;
    const d = data || {};
    if (d.topics) { K.topics = d.topics; drawChips(feed, chips, setIO); }
    if (error || d.error) {
      if (more) return;
      const msg = d.error === 'no_key' ? (S.me.is_admin ? 'YouTube bağlantısı henüz kurulmadı. Menü → Yönetici → Bağlantı anahtarları bölümüne YouTube API anahtarını yapıştır.' : 'YouTube bağlantısı henüz kurulmadı. Yöneticinin anahtarı eklemesi gerekiyor.')
        : d.reason === 'quotaExceeded' ? 'Bugünkü YouTube kotası doldu. Yarın tekrar dolacak; o zamana kadar daha önce açılan konular görünmeye devam eder.'
          : 'YouTube şu an yanıt vermedi: ' + (d.message || d.reason || d.error || error?.message || '');
      feed.innerHTML = `<div class="rempty">${I('reels')}<b>Keşfet açılamadı</b><small>${esc(msg)}</small>${S.me.is_admin && d.error === 'no_key' ? `<button class="btn" data-k>Anahtarı ekle</button>` : `<button class="btn ghost" data-r>Tekrar dene</button>`}</div>`;
      feed.querySelector('[data-k]')?.addEventListener('click', () => { $('#reels')?.closeTop(); setTimeout(() => H.keysPanel?.(), 300); });
      feed.querySelector('[data-r]')?.addEventListener('click', () => kesfet(feed, chips, setIO));
      return;
    }
    const seen = new Set(K.items.map(x => x.id));
    const add = (d.items || []).filter(x => !seen.has(x.id));
    K.items.push(...add); K.next = d.next;
    if (!K.items.length) { feed.innerHTML = `<div class="rempty">${I('reels')}<b>Sonuç yok</b><small>Başka bir konu dene.</small></div>`; return; }
    let io = feed._io;
    if (!more) {
      feed.innerHTML = ''; feed.scrollTop = 0;
      io?.disconnect();
      io = feed._io = new IntersectionObserver(ents => ents.forEach(en => {
        if (en.isIntersecting && en.intersectionRatio > .6) { activate(en.target); const all = $$('.reel', feed); if (K.next && all.indexOf(en.target) >= all.length - 4) kesfet(feed, chips, setIO, true); }
        else deactivate(en.target);
      }), { root: feed, threshold: [0, .6, 1] });
      setIO(io);
    }
    for (const x of add) { const s = h(ytItemHTML(x)); feed.appendChild(s); wireYT(s, x); io.observe(s); }
  }
  function drawChips(feed, chips, setIO) {
    const names = K.topics.map(t => t.replace(/\s*shorts$/i, '').trim() || 'Öne çıkanlar');
    chips.innerHTML = `<form class="rsearch">${I('search')}<input placeholder="YouTube'da ara" value="${esc(K.q)}" enterkeyhint="search"></form>` + names.map((n, i) => `<button data-t="${i}" class="${!K.q && K.topic === i ? 'on' : ''}">${esc(n[0].toUpperCase() + n.slice(1))}</button>`).join('');
    chips.querySelector('form').onsubmit = e => { e.preventDefault(); const v = chips.querySelector('input').value.trim(); K.q = v; chips.querySelector('input').blur(); $$('.reel', feed).forEach(deactivate); kesfet(feed, chips, setIO); };
    $$('[data-t]', chips).forEach(b => b.onclick = () => { K.q = ''; K.topic = +b.dataset.t; $$('.reel', feed).forEach(deactivate); kesfet(feed, chips, setIO); });
  }
  function wireYT(s, x) {
    s.classList.add('paused');
    s._api = null;
    ctlWire(s, () => { const hh = s.querySelector('.rheart'); hh.classList.remove('go'); void hh.offsetWidth; hh.classList.add('go'); H.vib?.(15); });
    s.querySelector('[data-snd]').onclick = () => {
      soundOn = !soundOn; localStorage.setItem('hk-reel-snd', soundOn ? '1' : '0');
      const p = s._yt; if (p?.mute) { soundOn ? (p.unMute(), p.setVolume(100), p.playVideo()) : p.mute(); }
      $$('#reels .reel').forEach(updSnd);
    };
    s.querySelector('[data-share]').onclick = () => share({ kind: 'youtube', url: `https://www.youtube.com/shorts/${x.id}`, caption: x.title, user_id: S.me.id });
    s.querySelector('[data-pin]').onclick = async e => {
      const b = e.currentTarget; if (b.dataset.done) return;
      const { error } = await sb.from('reels').insert({ user_id: S.me.id, kind: 'youtube', ext_id: x.id, url: `https://www.youtube.com/shorts/${x.id}`, caption: x.title?.slice(0, 300) || null, meta: { from: 'kesfet' } });
      if (error) return H.errT(error);
      b.dataset.done = 1; b.classList.add('on'); b.querySelector('b').textContent = 'Eklendi'; H.toast('Arkadaşlar akışına eklendi');
    };
  }
  async function ytActivate(s) {
    const id = s.dataset.yt;
    s.classList.add('buf');
    let YT;
    try { YT = await ytApi(); } catch (e) { s.classList.remove('buf'); s.querySelector('.ryt').innerHTML = `<div class="rerr">${esc(e.message)}<br><a href="https://www.youtube.com/shorts/${esc(id)}" target="_blank" rel="noopener">YouTube'da aç</a></div>`; return; }
    if (!s.classList.contains('act') || s._yt) return;
    const host = document.createElement('div'); s.querySelector('.ryt').replaceChildren(host);
    const p = s._yt = new YT.Player(host, {
      videoId: id, width: '100%', height: '100%',
      playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, playsinline: 1, rel: 0, loop: 1, playlist: id, mute: soundOn ? 0 : 1, origin: location.origin },
      events: {
        onReady: () => {
          if (!s.classList.contains('act')) return ytStop(s);
          s._api = { play: () => p.playVideo(), pause: () => p.pauseVideo(), paused: () => p.getPlayerState() !== 1 && p.getPlayerState() !== 3, time: () => p.getCurrentTime() || 0, dur: () => p.getDuration() || 0, seek: t => p.seekTo(t, true) };
          soundOn ? p.unMute() : p.mute(); p.playVideo();
          setTimeout(() => { if (s._yt === p && s.classList.contains('act') && p.getPlayerState?.() !== 1 && soundOn) { p.mute(); p.playVideo(); soundOn = false; $$('#reels .reel').forEach(updSnd); } }, 1800);
        },
        onStateChange: ev => {
          const st = ev.data;
          s.classList.toggle('buf', st === 3 || st === -1);
          if (st === 1) { s.classList.remove('paused'); s.classList.add('ready'); }
          if (st === 2) s.classList.add('paused');
          if (st === 0) { p.seekTo(0, true); p.playVideo(); }
        },
        onError: ev => { s.classList.remove('buf'); s.querySelector('.ryt').innerHTML = `<div class="rerr">Bu video burada oynatılamıyor${ev.data === 101 || ev.data === 150 ? ' (sahibi izin vermiyor)' : ''}.<br><a href="https://www.youtube.com/shorts/${esc(id)}" target="_blank" rel="noopener">YouTube'da aç</a></div>`; s._yt = null; }
      }
    });
  }
  function ytStop(s) { try { s._yt?.destroy(); } catch { } s._yt = null; s._api = null; s.classList.remove('ready', 'buf'); s.classList.add('paused'); s.querySelector('.ryt').innerHTML = ''; }

  async function like(s, r, onlyAdd) {
    const btn = s.querySelector('[data-like]'); const on = myLikes.has(r.id);
    if (onlyAdd) { const hh = s.querySelector('.rheart'); hh.classList.remove('go'); void hh.offsetWidth; hh.classList.add('go'); H.vib?.(15); if (on) return; }
    if (on) { myLikes.delete(r.id); likes.set(r.id, (likes.get(r.id) || 1) - 1); }
    else { myLikes.add(r.id); likes.set(r.id, (likes.get(r.id) || 0) + 1); }
    btn.classList.toggle('on', !on); btn.querySelector('b').textContent = likes.get(r.id) || '';
    const q = on ? sb.from('reel_likes').delete().eq('reel_id', r.id).eq('user_id', S.me.id) : sb.from('reel_likes').insert({ reel_id: r.id, user_id: S.me.id });
    const { error } = await q;
    if (error) { (on ? myLikes.add(r.id) : myLikes.delete(r.id)); likes.set(r.id, (likes.get(r.id) || 0) + (on ? 1 : -1)); btn.classList.toggle('on', on); btn.querySelector('b').textContent = likes.get(r.id) || ''; H.errT(error); }
  }

  function share(r) {
    const chats = [...S.chats.values()].filter(c => H.canPost ? H.canPost(c.id) : true).sort((a, b) => (H.lastMsg?.(b.id)?.created_at || '').localeCompare(H.lastMsg?.(a.id)?.created_at || ''));
    const body = h(`<div class="pl">${chats.map(c => `<div class="row" data-c="${c.id}">${H.chatAvatar(c.id, 's')}<div class="mid"><div class="nm">${esc(H.chatName(c.id))}</div></div></div>`).join('') || 'Sohbet yok'}</div>`);
    const ov = H.sheet('Reels gönder', body);
    $$('[data-c]', body).forEach(row => row.onclick = async () => {
      ov.close();
      const who = H.pname(r.user_id);
      if (r.kind === 'video') await H.sendMsg({ kind: 'video', file_url: r.url, mime: r.meta?.mime || 'video/mp4', body: `Reels · ${who}${r.caption ? ': ' + r.caption : ''}`, meta: { reel: r.id } }, row.dataset.c);
      else await H.sendMsg({ kind: 'text', body: `${r.url}${r.caption ? '\n' + r.caption : ''}` }, row.dataset.c);
      H.toast('Gönderildi');
    });
  }

  function addReel(done) {
    const body = h(`<div class="radd">
      <button class="raddv" data-up>${I('video')}<div><b>Video yükle</b><small>Galeriden seç; kırp, kısalt, efekt ekle (en fazla 3 dk)</small></div></button>
      <div class="sec">veya link ekle</div>
      <input data-url placeholder="YouTube Shorts, Instagram Reels ya da TikTok linki" inputmode="url">
      <div class="rsrc"><span class="yt">YouTube</span><span class="ig">Instagram</span><span class="tt">TikTok</span></div>
      <input data-cap placeholder="Açıklama (isteğe bağlı)" maxlength="500">
      <div class="rhint" data-h></div>
      <button class="btn" data-link>Linki paylaş</button></div>`);
    const ov = H.sheet('Reels paylaş', body);
    const hint = body.querySelector('[data-h]'), inp = body.querySelector('[data-url]');
    inp.oninput = () => { const p = parse(inp.value); hint.innerHTML = p ? `<span class="okline">${esc(srcName[p.kind])} videosu tanındı</span>` : inp.value.trim() && !isShort(inp.value) ? '<span class="warnline">Bu link tanınmadı</span>' : ''; };
    body.querySelector('[data-up]').onclick = async () => {
      const f = await H.pickFile('video/*'); if (!f.length) return; ov.close();
      hkMedia.compose([f[0]], { mode: 'reel', maxDur: 180, okText: 'Paylaş', onSend: async out => {
        const o = out[0]; if (!o) return;
        try {
          H.toast('Reels yükleniyor…');
          const { url, path } = await H.upload(o.file);
          const { error } = await sb.from('reels').insert({ user_id: S.me.id, kind: 'video', url, file_path: path, caption: o.caption, meta: { mime: o.file.type, dur: Math.round(o.dur || 0) } });
          if (error) { H.rmMedia(path); throw error; }
          H.toast('Reels paylaşıldı'); done?.();
        } catch (e) { H.errT(e); }
      } });
    };
    body.querySelector('[data-link]').onclick = async () => {
      let raw = inp.value.trim(); if (!raw) return inp.focus();
      if (!/^https?:\/\//i.test(raw)) raw = 'https://' + raw;
      let p = parse(raw);
      if (!p && isShort(raw)) {
        hint.innerHTML = '<span class="spin"></span> Kısa link açılıyor…';
        try { const { data } = await sb.functions.invoke('resolve', { body: { url: raw } }); p = parse(data?.url); } catch (e) { }
      }
      if (!p) { hint.innerHTML = '<span class="warnline">Bu link tanınmadı. YouTube, Instagram Reels/gönderi ya da TikTok video linki olmalı.</span>'; return; }
      const { error } = await sb.from('reels').insert({ user_id: S.me.id, kind: p.kind, url: p.url, ext_id: p.ext_id, caption: body.querySelector('[data-cap]').value.trim() || null, meta: p.sub ? { sub: p.sub } : null });
      if (error) return H.errT(error);
      ov.close(); H.toast('Reels paylaşıldı'); done?.();
    };
  }

  return { open, addReel, parse };
})();

window.hkReels = hkReels;
