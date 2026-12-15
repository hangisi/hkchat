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
    const media = r.kind === 'video'
      ? `<video data-src="${esc(r.url)}" playsinline loop preload="none" ${r.meta?.poster ? `poster="${esc(r.meta.poster)}"` : ''}></video><button class="rplay hide">${I('play')}</button><div class="rprog"><i></i></div>`
      : `<div class="rext ${r.kind}"><iframe data-src="${esc(embedOf(r))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="reel"></iframe><div class="rload"><span class="spin"></span>${esc(srcName[r.kind])} yükleniyor…</div></div>`;
    return `<section class="reel" data-id="${r.id}">${media}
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
    const el = h(`<div id="reels" class="in"><div class="rtop"><button class="ib" data-x title="Kapat">${I('back')}</button><b>Reels</b><span class="grow"></span><button class="rnew" data-add>${I('plus')} Paylaş</button></div><div class="rfeed"><div class="rempty"><span class="spin"></span></div></div></div>`);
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
    render();
    ch = sb.channel('reels-live').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reels' }, p => { if (p.new.user_id !== S.me.id && !feed.querySelector('.rnewtip')) { const b = h(`<button class="rnewtip">${I('up')} Yeni reels</button>`); b.onclick = () => { b.remove(); render(true); }; el.appendChild(b); } }).subscribe();
  }

  function activate(s) {
    if (s.classList.contains('act')) return; s.classList.add('act');
    const v = s.querySelector('video');
    if (v) {
      if (!v.src) v.src = v.dataset.src;
      v.muted = !soundOn;
      v.play().catch(() => { v.muted = true; soundOn = false; updSnd(s); v.play().catch(() => s.querySelector('.rplay')?.classList.remove('hide')); });
    }
    const f = s.querySelector('iframe');
    if (f && !f.src) { f.onload = () => s.querySelector('.rload')?.remove(); f.src = f.dataset.src; setTimeout(() => s.querySelector('.rload')?.remove(), 9000); }
    const next = s.nextElementSibling?.querySelector('video'); if (next && !next.src) { next.preload = 'metadata'; next.src = next.dataset.src; }
  }
  function deactivate(s) {
    if (!s.classList.contains('act')) return; s.classList.remove('act');
    const v = s.querySelector('video'); if (v) v.pause();
    const f = s.querySelector('iframe'); if (f && f.src) { f.removeAttribute('src'); f.src = 'about:blank'; f.removeAttribute('src'); if (!s.querySelector('.rload')) s.querySelector('.rext').insertAdjacentHTML('beforeend', `<div class="rload"><span class="spin"></span>Yükleniyor…</div>`); }
  }
  function updSnd(s) { const b = s.querySelector('[data-snd]'); if (b) b.innerHTML = `${I(soundOn ? 'vol' : 'mute')}<b>Ses</b>`; }

  function wire(s) {
    const id = s.dataset.id; const r = list.find(x => x.id === id);
    const v = s.querySelector('video'), pb = s.querySelector('.rplay');
    let lastTap = 0, tapT = null;
    if (v) {
      const bar = s.querySelector('.rprog i');
      v.ontimeupdate = () => { if (v.duration) bar.style.width = v.currentTime / v.duration * 100 + '%'; };
      v.onplay = () => pb.classList.add('hide'); v.onpause = () => { if (s.classList.contains('act')) pb.classList.remove('hide'); };
      pb.onclick = e => { e.stopPropagation(); v.play().catch(() => { }); };
      v.onclick = () => {
        const now = Date.now();
        if (now - lastTap < 280) { clearTimeout(tapT); lastTap = 0; like(s, r, true); return; }
        lastTap = now; tapT = setTimeout(() => { if (v.paused) v.play().catch(() => { }); else v.pause(); }, 280);
      };
    }
    s.querySelector('[data-like]').onclick = () => like(s, r);
    s.querySelector('[data-snd]')?.addEventListener('click', () => { soundOn = !soundOn; localStorage.setItem('hk-reel-snd', soundOn ? '1' : '0'); if (v) { v.muted = !soundOn; if (!v.muted) v.play().catch(() => { }); } $$('#reels .reel').forEach(updSnd); });
    s.querySelector('[data-share]').onclick = () => share(r);
    s.querySelector('[data-del]')?.addEventListener('click', async () => {
      if (!await H.ask('Bu reels silinsin mi?', 'Sil')) return;
      const { error } = await sb.from('reels').delete().eq('id', r.id); if (error) return H.errT(error);
      if (r.file_path) sb.storage.from('media').remove([r.file_path]);
      deactivate(s); s.style.transition = 'opacity .3s,transform .3s'; s.style.opacity = '0'; s.style.transform = 'scale(.9)'; setTimeout(() => s.remove(), 300);
      list = list.filter(x => x.id !== r.id); H.toast('Reels silindi');
    });
    s.querySelector('.ru').onclick = () => { $('#reels')?.closeTop(); setTimeout(() => hkSocial.profile(r.user_id), 300); };
  }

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
          if (error) { sb.storage.from('media').remove([path]); throw error; }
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
