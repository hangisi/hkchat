/* HK CHAT — ana sayfa, gönderiler, profiller, oyunlar, birlikte izle, görüntülü not */
window.hkSocial = (() => {
  const H = window.HK; const { S, sb, $, $$, h, esc, I } = H;
  const ago = t => { const s = (Date.now() - new Date(t)) / 1000; if (s < 60) return 'şimdi'; if (s < 3600) return Math.floor(s / 60) + ' dk'; if (s < 86400) return Math.floor(s / 3600) + ' sa'; if (s < 604800) return Math.floor(s / 86400) + ' g'; return new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const ok = p => p && !p.banned && p.approved !== false;
  /* ---- HK CHAT'e özel çizilmiş ikonlar (emoji yerine) ---- */
  const sv = (d, extra = '') => `<svg class="hki" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;
  const ICO = {
    chat: sv('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5z"/><circle cx="8.5" cy="9.5" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="9.5" r=".9" fill="currentColor" stroke="none"/><circle cx="15.5" cy="9.5" r=".9" fill="currentColor" stroke="none"/>'),
    story: sv('<path d="M12 3a9 9 0 0 1 9 9" /><path d="M21 12a9 9 0 0 1-4.5 7.8" opacity=".75"/><path d="M14.5 20.65A9 9 0 0 1 4.2 16.5" opacity=".55"/><path d="M3.2 14A9 9 0 0 1 9 3.5" opacity=".35"/><path d="M12 8.5v7M8.5 12h7"/>'),
    group: sv('<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.4-3.3 2.8-5.3 6-5.3s5.6 2 6 5.3"/><path d="M15.5 5.2a3 3 0 0 1 0 5.6"/><path d="M19.5 15v5M17 17.5h5"/>'),
    profile: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3.2"/><path d="M6.3 18.6c1.2-2.2 3.2-3.4 5.7-3.4s4.5 1.2 5.7 3.4"/>'),
    inbox: sv('<path d="M4 13.5 6.2 5.6A2 2 0 0 1 8.1 4h7.8a2 2 0 0 1 1.9 1.6L20 13.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 13.5h4.5l1.2 2h4.6l1.2-2H20"/>'),
    feed: sv('<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
    photo: sv('<rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m3.5 17 5-4.5 3.5 3 3-2.5 5.5 4.5"/>'),
    heart: sv('<path d="M12 20.3S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11-8.5 11z"/>'),
    heartF: sv('<path d="M12 20.3S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11-8.5 11z" fill="currentColor"/>'),
    comment: sv('<path d="M20 11.5a8 7.5 0 0 1-11.6 6.7L4 19.5l1.3-3.6A7.2 7.2 0 0 1 4 11.5 8 7.5 0 0 1 20 11.5z"/>'),
    shield: sv('<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.3-4.4"/>'),
    key: sv('<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.7-8.7M16 7l2.5 2.5M13.5 9.5 15.5 11.5"/>'),
    life: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.8"/><path d="m5.6 5.6 3.7 3.7M14.7 14.7l3.7 3.7M18.4 5.6l-3.7 3.7M9.3 14.7l-3.7 3.7"/>'),
    lock: sv('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.5" r="1.3" fill="currentColor" stroke="none"/>'),
    pen: sv('<path d="M14.5 5.5 18.5 9.5M4 20l1-4.5L15.8 4.7a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19z"/>'),
    game: sv('<path d="M7 7.5h10a4.5 4.5 0 0 1 4.4 5.4l-.8 4a2.6 2.6 0 0 1-4.5 1.2L14.3 16H9.7l-1.8 2.1a2.6 2.6 0 0 1-4.5-1.2l-.8-4A4.5 4.5 0 0 1 7 7.5z"/><path d="M8 10.5v3M6.5 12h3"/><circle cx="15.5" cy="11" r=".9" fill="currentColor" stroke="none"/><circle cx="17" cy="13.2" r=".9" fill="currentColor" stroke="none"/>'),
    bulb: sv('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>'),
    coin: sv('<ellipse cx="12" cy="12" rx="8.5" ry="8.5"/><ellipse cx="12" cy="12" rx="5.5" ry="5.5" opacity=".6"/><path d="M12 9v6M10.2 10.5h3"/>'),
    tv: sv('<rect x="3" y="5.5" width="18" height="12.5" rx="3"/><path d="m8.5 2.5 3.5 3 3.5-3M8 21h8"/><path d="m10.5 9.3 4 2.4-4 2.4z" fill="currentColor"/>'),
    trophy: sv('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>'),
    again: sv('<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5"/><path d="M20 4v4.5h-4.5"/><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5"/><path d="M4 20v-4.5h4.5"/>'),
    next: sv('<path d="M5 12h13M13 6l6 6-6 6"/>'),
    check: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
    warn: sv('<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5"/><circle cx="12" cy="17" r=".9" fill="currentColor" stroke="none"/>'),
    x: '<svg class="xo" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="url(#gx)" stroke-width="3.2" stroke-linecap="round" fill="none"/><defs><linearGradient id="gx" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fb7185"/><stop offset="1" stop-color="#e11d48"/></linearGradient></defs></svg>',
    o: '<svg class="xo" viewBox="0 0 24 24"><circle cx="12" cy="12" r="6.8" stroke="url(#go)" stroke-width="3.2" fill="none"/><defs><linearGradient id="go" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs></svg>'
  };
  const tile = (ic, cls) => `<span class="qi ${cls}">${ICO[ic]}</span>`;
  const dieSVG = v => { const P = { 1: [[12, 12]], 2: [[8, 8], [16, 16]], 3: [[7.5, 7.5], [12, 12], [16.5, 16.5]], 4: [[8, 8], [16, 8], [8, 16], [16, 16]], 5: [[7.5, 7.5], [16.5, 7.5], [12, 12], [7.5, 16.5], [16.5, 16.5]], 6: [[8, 7], [16, 7], [8, 12], [16, 12], [8, 17], [16, 17]] }[v] || []; return `<svg class="diesvg" viewBox="0 0 24 24"><defs><linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c7d6f5"/></linearGradient></defs><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="url(#gd)" stroke="#9fb3dd" stroke-width=".6"/>${P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="${v === 1 ? '#e11d48' : '#13254d'}"/>`).join('')}</svg>`; };
  const coinSVG = t => `<svg class="coinsvg" viewBox="0 0 24 24"><defs><radialGradient id="gc" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff3b0"/><stop offset=".55" stop-color="#facc15"/><stop offset="1" stop-color="#b45309"/></radialGradient></defs><circle cx="12" cy="12" r="10" fill="url(#gc)" stroke="#92400e" stroke-width=".6"/><circle cx="12" cy="12" r="7.6" fill="none" stroke="#92400e" stroke-width=".5" opacity=".6"/><text x="12" y="15.6" text-anchor="middle" font-size="9.5" font-weight="800" fill="#78350f" font-family="system-ui">${t === 'Yazı' ? 'Y' : 'T'}</text></svg>`;


  /* ================= GÖNDERİLER ================= */
  const P = { list: [], likes: new Map(), comments: new Map(), loaded: false, open: new Set() };
  async function loadPosts() {
    const { data } = await sb.from('posts').select('*').order('created_at', { ascending: false }).limit(80);
    P.list = data || []; const ids = P.list.map(p => p.id);
    P.likes.clear(); P.comments.clear();
    if (ids.length) {
      const [l, c] = await Promise.all([sb.from('post_likes').select('*').in('post_id', ids), sb.from('post_comments').select('*').in('post_id', ids).order('created_at')]);
      (l.data || []).forEach(x => { if (!P.likes.has(x.post_id)) P.likes.set(x.post_id, new Set()); P.likes.get(x.post_id).add(x.user_id); });
      (c.data || []).forEach(x => { if (!P.comments.has(x.post_id)) P.comments.set(x.post_id, []); P.comments.get(x.post_id).push(x); });
    }
    P.loaded = true;
  }
  let rtCh = null, rtT = null;
  function realtime() {
    if (rtCh) return;
    const again = () => { clearTimeout(rtT); rtT = setTimeout(async () => { await loadPosts(); refreshFeeds(); }, 400); };
    rtCh = sb.channel('posts-' + S.me.id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, p => {
        if (p.eventType === 'INSERT' && p.new.user_id !== S.me.id) { const a = S.prof.get(p.new.user_id); if (a) H.toast(`📝 ${a.name} yeni bir gönderi paylaştı`); }
        again();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'post_likes' }, again)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'post_comments' }, again)
      .subscribe();
  }
  function refreshFeeds() { $$('[data-feed]').forEach(f => renderFeed(f, f.dataset.feed || null)); }
  function postHTML(p) {
    const a = S.prof.get(p.user_id) || { name: '?', username: '?' }; const lk = P.likes.get(p.id) || new Set(); const cm = P.comments.get(p.id) || [];
    const mine = p.user_id === S.me.id; const liked = lk.has(S.me.id); const open = P.open.has(p.id);
    const media = p.media_url ? (p.media_kind === 'video' ? `<video class="pmedia" src="${esc(p.media_url)}#t=0.1" controls playsinline preload="metadata"></video>` : `<img class="pmedia" src="${esc(p.media_url)}" loading="lazy" data-pimg alt="">`) : '';
    return `<article class="post" data-p="${p.id}">
      <header><div data-pu="${p.user_id}" class="pa">${H.avHTML(a)}</div><div class="grow" data-pu="${p.user_id}"><b>${esc(a.name)}</b>${a.is_admin ? ' <span class="vbadge" title="Yönetici">✓</span>' : ''}<div class="pt">@${esc(a.username)} · ${ago(p.created_at)}</div></div>${mine || S.me.is_admin ? `<button class="ib" data-pdel title="Sil">${I('trash')}</button>` : ''}</header>
      ${p.body ? `<div class="pbody">${H.fmtText(p.body)}</div>` : ''}${media}
      <footer><button class="pbtn ${liked ? 'on' : ''}" data-like><span class="heart">${liked ? ICO.heartF : ICO.heart}</span> ${lk.size || ''}</button><button class="pbtn" data-cm>${ICO.comment} ${cm.length || ''}</button><button class="pbtn" data-share title="Sohbete gönder">${I('fwd')}</button>
      ${lk.size ? `<span class="plikers" data-likers>${[...lk].slice(0, 3).map(u => esc((S.prof.get(u)?.name || '').split(' ')[0])).join(', ')}${lk.size > 3 ? ` ve ${lk.size - 3} kişi` : ''} beğendi</span>` : ''}</footer>
      <div class="pcomments ${open ? '' : 'hide'}">${cm.map(c => `<div class="pc" data-c="${c.id}"><span data-pu="${c.user_id}">${H.avHTML(S.prof.get(c.user_id) || { name: '?' }, 's')}</span><div class="grow"><b data-pu="${c.user_id}">${esc(S.prof.get(c.user_id)?.name || '?')}</b> ${H.fmtText(c.body)}<div class="pt">${ago(c.created_at)}${c.user_id === S.me.id || mine || S.me.is_admin ? ' · <a data-cdel>sil</a>' : ''}</div></div></div>`).join('')}
        <form class="pcf"><input placeholder="Yorum yaz…" maxlength="1000"><button class="ib">${I('send')}</button></form></div>
    </article>`;
  }
  function renderFeed(box, userId) {
    const list = P.list.filter(p => (!userId || p.user_id === userId) && ok(S.prof.get(p.user_id)) && !S.blocks.has(p.user_id));
    box.innerHTML = list.length ? list.map(postHTML).join('') : `<div class="pempty">${userId ? 'Henüz gönderi yok' : 'Henüz kimse bir şey paylaşmadı.<br>İlk gönderiyi sen paylaş!'}</div>`;
    $$('.post', box).forEach(el => wirePost(el, P.list.find(p => p.id === el.dataset.p)));
  }
  function wirePost(el, p) {
    if (!p) return;
    $$('[data-pu]', el).forEach(x => x.onclick = () => profile(x.dataset.pu));
    el.querySelector('[data-pimg]')?.addEventListener('click', () => H.lightbox({ kind: 'image', file_url: p.media_url, id: p.id, sender: p.user_id, chat: null }));
    const like = el.querySelector('[data-like]');
    like.onclick = async () => {
      const lk = P.likes.get(p.id) || new Set(); P.likes.set(p.id, lk); const on = !lk.has(S.me.id);
      on ? lk.add(S.me.id) : lk.delete(S.me.id); H.vib(10); const n = h(postHTML(p)); el.replaceWith(n); wirePost(n, p);
      if (on) n.querySelector('.heart').classList.add('pop');
      const { error } = on ? await sb.from('post_likes').insert({ post_id: p.id, user_id: S.me.id }) : await sb.from('post_likes').delete().eq('post_id', p.id).eq('user_id', S.me.id);
      if (error && !/duplicate/.test(error.message)) H.errT(error);
    };
    el.querySelector('.pmedia')?.addEventListener('dblclick', () => { if (!(P.likes.get(p.id) || new Set()).has(S.me.id)) like.click(); });
    el.querySelector('[data-cm]').onclick = () => { P.open.has(p.id) ? P.open.delete(p.id) : P.open.add(p.id); el.querySelector('.pcomments').classList.toggle('hide'); el.querySelector('.pcf input')?.focus(); };
    el.querySelector('[data-likers]')?.addEventListener('click', () => {
      const lk = [...(P.likes.get(p.id) || [])];
      const ov = H.sheet('Beğenenler', lk.map(u => `<div class="row" data-u="${u}">${H.avHTML(S.prof.get(u) || { name: '?' }, 's')}<div class="mid"><div class="nm">${esc(H.pname(u))}</div></div></div>`).join(''));
      $$('[data-u]', ov.body).forEach(r => r.onclick = () => { ov.close(); profile(r.dataset.u); });
    });
    el.querySelector('[data-share]').onclick = () => {
      const a = S.prof.get(p.user_id);
      const txt = `📝 ${a?.name || ''} paylaştı:\n${p.body || ''}${p.media_url ? '\n' + p.media_url : ''}`;
      H.forwardText ? H.forwardText(txt) : navigator.clipboard?.writeText(txt).then(() => H.toast('Panoya kopyalandı'));
    };
    el.querySelector('[data-pdel]')?.addEventListener('click', async () => {
      if (!await H.ask('Gönderiyi sil', 'Bu gönderi herkesten silinsin mi?', 'Sil', true)) return;
      const { error } = await sb.from('posts').delete().eq('id', p.id); if (error) return H.errT(error);
      P.list = P.list.filter(x => x.id !== p.id); el.classList.add('gone'); setTimeout(() => el.remove(), 250);
    });
    $$('[data-cdel]', el).forEach(a => a.onclick = async () => { const id = a.closest('.pc').dataset.c; const { error } = await sb.from('post_comments').delete().eq('id', id); if (error) return H.errT(error); const l = P.comments.get(p.id) || []; P.comments.set(p.id, l.filter(c => c.id !== id)); a.closest('.pc').remove(); });
    el.querySelector('.pcf').onsubmit = async e => {
      e.preventDefault(); const inp = e.target.querySelector('input'); const t = inp.value.trim(); if (!t) return; inp.value = '';
      const { data, error } = await sb.from('post_comments').insert({ post_id: p.id, user_id: S.me.id, body: t }).select().single();
      if (error) return H.errT(error);
      const l = P.comments.get(p.id) || []; l.push(data); P.comments.set(p.id, l); P.open.add(p.id);
      const n = h(postHTML(p)); el.replaceWith(n); wirePost(n, p); n.querySelector('.pcf input').focus();
    };
  }
  function composerHTML() {
    return `<div class="pcomp card"><div class="pcrow">${H.avHTML(S.me)}<textarea placeholder="Ne düşünüyorsun, ${esc(S.me.name.split(' ')[0])}?" maxlength="2000" rows="1"></textarea></div>
      <div class="pcprev"></div>
      <div class="pcbar"><button class="pbtn" data-pm>${ICO.photo} Fotoğraf / video</button><span class="grow"></span><button class="btn sm" data-pp disabled>Paylaş</button></div></div>`;
  }
  function wireComposer(el) {
    const ta = el.querySelector('textarea'), btn = el.querySelector('[data-pp]'), prev = el.querySelector('.pcprev'); let file = null;
    const upd = () => { btn.disabled = !ta.value.trim() && !file; ta.style.height = 'auto'; ta.style.height = Math.min(220, ta.scrollHeight) + 'px'; };
    ta.oninput = upd;
    el.querySelector('[data-pm]').onclick = async () => {
      const f = await H.pickFile('image/*,video/*'); if (!f.length) return;
      const set = x => { file = x; const u = URL.createObjectURL(x); prev.innerHTML = `<div class="pcm">${x.type.startsWith('video') ? `<video src="${u}" muted playsinline controls></video>` : `<img src="${u}" alt="">`}<button class="ib" data-rm>${I('x')}</button></div>`; prev.querySelector('[data-rm]').onclick = () => { file = null; prev.innerHTML = ''; upd(); }; upd(); };
      if (f[0].type.startsWith('image') && !/gif/.test(f[0].type)) hkExtras.editor(f[0], blob => set(new File([blob], 'gonderi.jpg', { type: 'image/jpeg' })), { noCaption: true, okText: 'Tamam' });
      else set(f[0]);
    };
    btn.onclick = async () => {
      btn.disabled = true; btn.textContent = 'Paylaşılıyor…';
      try {
        let media_url = null, media_kind = null;
        if (file) { const r = await H.upload(file, file.name); media_url = r.url; media_kind = file.type.startsWith('video') ? 'video' : 'image'; }
        const { data, error } = await sb.from('posts').insert({ user_id: S.me.id, body: ta.value.trim() || null, media_url, media_kind }).select().single();
        if (error) throw error;
        P.list.unshift(data); ta.value = ''; file = null; prev.innerHTML = ''; refreshFeeds(); H.toast('✨ Paylaşıldı'); confetti(.6);
      } catch (e) { H.errT(e); }
      btn.textContent = 'Paylaş'; upd();
    };
  }

  /* ================= ANA SAYFA ================= */
  function greet() { const hr = new Date().getHours(); return hr < 6 ? 'İyi geceler' : hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi günler' : 'İyi akşamlar'; }
  async function home() {
    const pane = $('#pane'); if (!pane) return;
    realtime();
    const online = [...S.prof.values()].filter(p => ok(p) && p.id !== S.me.id && S.online.has(p.id));
    const unread = [...S.chats.keys()].map(c => [c, H.unreadOf(c).n || 0]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4);
    pane.innerHTML = `<div class="top home-top">${H.isMobile() ? `<button class="ib" id="hBack">${I('back')}</button>` : ''}<div class="ttl"><div><div class="nm">Ana sayfa</div><div class="sub">${new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}</div></div></div><button class="ib" id="hProf" title="Profilim">${H.avHTML(S.me, 's')}</button></div>
      <div class="home"><div class="hcol">
        <div class="hero card"><div class="hero-l"><div class="hi">${greet()}, ${esc(S.me.name.split(' ')[0])}</div><div class="hs">${online.length ? `${online.length} arkadaşın şu an çevrimiçi` : 'Arkadaşlarına bir şeyler paylaş'}</div></div><div class="hero-logo">${H.logoSVG()}</div></div>
        <div id="hApprove"></div>
        ${unread.length ? `<div class="card hun"><div class="sec">${ICO.inbox} Okunmamış</div>${unread.map(([c, n]) => `<div class="row" data-c="${c}">${H.chatAvatar(c, 's')}<div class="mid"><div class="nm">${esc(H.chatName(c))}</div><div class="pv">${esc(H.previewOf(H.lastMsg(c)))}</div></div><span class="badge">${n}</span></div>`).join('')}</div>` : ''}
        ${online.length ? `<div class="card"><div class="sec"><span class="live"></span> Çevrimiçi <span class="livec">${online.length}</span></div><div class="hon">${online.map(p => `<button data-pu="${p.id}">${H.avHTML(p, '', true)}<span>${esc(p.name.split(' ')[0])}</span></button>`).join('')}</div></div>` : ''}
        <div class="hq">
          <button data-q="genel">${tile('chat', 'q1')}Genel sohbet</button>
          <button data-q="story">${tile('story', 'q2')}Hikâye ekle</button>
          <button data-q="group">${tile('group', 'q3')}Yeni grup</button>
          <button data-q="me">${tile('profile', 'q4')}Profilim</button>
        </div>
        <button class="hreels" data-reels><span class="hri">${I('reels')}</span><span class="hrt"><b>Reels</b><small>Kaydırarak video izle · YouTube, Instagram, TikTok ve kendi videoların</small></span><span class="hrp">${I('play')}</span></button>
        ${composerHTML()}
        <div class="sec" style="margin:6px 4px 0">${ICO.feed} Akış</div>
        <div data-feed=""><div class="pempty">Yükleniyor…</div></div>
      </div></div>`;
    $('#main')?.classList.add('chatting'); S.view = 'home'; H.emit('home', pane);
    $('#hBack')?.addEventListener('click', () => H.goBack());
    $('#hProf').onclick = () => profile(S.me.id);
    $$('.hun .row', pane).forEach(r => r.onclick = () => H.openChat(r.dataset.c));
    $$('[data-pu]', pane).forEach(x => x.onclick = () => profile(x.dataset.pu));
    $$('.hq button', pane).forEach(b => b.onclick = () => ({ genel: () => H.openChat('genel'), story: () => hkExtras.addStory(), group: () => H.groupCreate(), me: () => profile(S.me.id) })[b.dataset.q]());
    pane.querySelector('[data-reels]').onclick = () => hkReels.open();
    wireComposer(pane.querySelector('.pcomp'));
    if (S.me.is_admin) approvals($('#hApprove'));
    if (!P.loaded) await loadPosts();
    if (S.view === 'home') renderFeed(pane.querySelector('[data-feed]'), null);
  }
  async function approvals(box) {
    if (!box) return;
    const { data } = await sb.from('profiles').select('*').eq('approved', false).eq('banned', false).order('created_at');
    if (!data?.length) { box.innerHTML = ''; return; }
    box.innerHTML = `<div class="card appr"><div class="sec">${ICO.shield} Onay bekleyen kayıtlar (${data.length})</div>${data.map(p => `<div class="row" data-u="${p.id}">${H.avHTML(p, 's')}<div class="mid"><div class="nm">${esc(p.name)}</div><div class="pv">@${esc(p.username)} · ${ago(p.created_at)} önce</div></div><button class="btn sm" data-ok>Onayla</button><button class="btn sm ghost" data-no>Reddet</button></div>`).join('')}</div>`;
    $$('[data-u]', box).forEach(r => {
      r.querySelector('[data-ok]').onclick = async () => { const { error } = await sb.rpc('approve_user', { p_user: r.dataset.u, p_ok: true }); if (error) return H.errT(error); H.toast('✅ Onaylandı, artık girebilir'); const { data: p } = await sb.from('profiles').select('*').eq('id', r.dataset.u).single(); if (p) S.prof.set(p.id, p); approvals(box); };
      r.querySelector('[data-no]').onclick = async () => { if (!await H.ask('Kaydı reddet', 'Bu kayıt silinecek. Emin misin?', 'Reddet', true)) return; const { error } = await sb.rpc('approve_user', { p_user: r.dataset.u, p_ok: false }); if (error) return H.errT(error); H.toast('Kayıt silindi'); approvals(box); };
    });
  }

  /* ================= PROFİL ================= */
  async function profile(u) {
    const p = S.prof.get(u); if (!p) return;
    const me = u === S.me.id;
    if (!P.loaded) await loadPosts();
    const posts = P.list.filter(x => x.user_id === u);
    const likes = posts.reduce((n, x) => n + (P.likes.get(x.id)?.size || 0), 0);
    const common = [...S.chats.values()].filter(c => c.kind !== 'dm' && (c.id === 'genel' || (c.members?.has(u) && c.members?.has(S.me.id))));
    const dm = H.dmId(S.me.id, u);
    const media = [...S.byId.values()].filter(m => m.sender === u && ['image', 'video'].includes(m.kind) && !m.deleted && !m.view_once && !m.meta?.round).slice(-12).reverse();
    const cover = p.cover_url ? `background-image:url('${esc(p.cover_url)}')` : '';
    const body = h(`<div class="prof">
      <div class="pcover" style="${cover}">${me ? `<button class="ib" data-cov title="Kapak fotoğrafı">${I('camera')}</button>` : ''}</div>
      <div class="phead"><div class="pav" ${me ? 'data-av' : ''}>${H.avHTML(p, 'xl', S.online.has(u))}${me ? `<span class="pcam">${I('camera')}</span>` : ''}</div>
        <div class="pname">${esc(p.name)}${p.is_admin ? ' <span class="vbadge" title="Yönetici">✓</span>' : ''}</div>
        <div class="puser">@${esc(p.username)}</div>
        ${p.about ? `<div class="pabout">${esc(p.about)}</div>` : ''}
        <div class="pmeta">${S.online.has(u) ? '<span class="live"></span> Çevrimiçi' : esc(H.lastSeenTxt(u))} · Katıldı: ${new Date(p.created_at).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}</div>
        <div class="pstats"><div><b>${posts.length}</b><span>gönderi</span></div><div><b>${likes}</b><span>beğeni</span></div><div><b>${[...S.byId.values()].filter(m => m.sender === u && !m.deleted).length}</b><span>mesaj</span></div></div>
        <div class="pacts">${me ? `<button class="btn sm" data-a="edit">${I('edit')} Profili düzenle</button><button class="btn sm ghost" data-a="sec">${I('key')} Güvenlik</button>`
        : `<button class="btn sm" data-a="m">${I('chat')} Mesaj</button><button class="btn sm ghost" data-a="v" title="Sesli ara">${I('phone')}</button><button class="btn sm ghost" data-a="vv" title="Görüntülü ara">${I('video')}</button><button class="btn sm ghost" data-a="more">${I('dots')}</button>`}</div>
      </div>
      <div class="seg ptabs"><button class="on" data-t="posts">Gönderiler</button><button data-t="media">Medya</button><button data-t="groups">Gruplar</button></div>
      <div class="ptab" data-tab="posts">${me ? composerHTML() : ''}<div data-feed="${u}"></div></div>
      <div class="ptab hide" data-tab="media">${media.length ? `<div class="grid">${media.map(m => `<div class="gi" style="background-image:url('${m.kind === 'image' ? esc(m.file_url) : ''}')" data-m="${m.id}">${m.kind === 'video' ? `<video src="${esc(m.file_url)}#t=0.1" muted preload="metadata"></video><span class="vb">▶</span>` : ''}</div>`).join('')}</div>` : '<div class="pempty">Henüz medya yok</div>'}</div>
      <div class="ptab hide" data-tab="groups">${common.map(c => `<div class="row" data-c="${c.id}">${H.chatAvatar(c.id, 's')}<div class="mid"><div class="nm">${esc(H.chatName(c.id))}</div></div></div>`).join('') || '<div class="pempty">Ortak grup yok</div>'}</div>
    </div>`);
    const ov = H.sheet(me ? 'Profilim' : 'Profil', body, { wide: true });
    ov.el?.classList.add('profsheet');
    H.emit('profile', body, p, ov);
    renderFeed(body.querySelector('[data-feed]'), u);
    if (me) wireComposer(body.querySelector('.pcomp'));
    $$('.ptabs button', body).forEach(b => b.onclick = () => { $$('.ptabs button', body).forEach(x => x.classList.toggle('on', x === b)); $$('.ptab', body).forEach(t => t.classList.toggle('hide', t.dataset.tab !== b.dataset.t)); });
    $$('.row[data-c]', body).forEach(r => r.onclick = () => { ov.close(); H.openChat(r.dataset.c); });
    $$('.gi', body).forEach(g => g.onclick = () => H.lightbox(S.byId.get(g.dataset.m)));
    const act = (k, f) => body.querySelector(`[data-a="${k}"]`)?.addEventListener('click', f);
    act('m', () => { ov.close(); H.openChat(dm); });
    act('v', () => { ov.close(); hkCalls.start(dm, false); });
    act('vv', () => { ov.close(); hkCalls.start(dm, true); });
    act('more', e => H.menuAt(e.currentTarget, [
      ['image', 'Paylaşılan medya', () => { ov.close(); H.gallery(dm); }],
      ['block', S.blocks.has(u) ? 'Engeli kaldır' : 'Engelle', () => { ov.close(); H.toggleBlock(u); }, 'red'],
      S.me.is_admin && ['shield', 'Yönetici işlemleri', () => { ov.close(); H.adminUser(u); }]
    ]));
    act('edit', () => { ov.close(); editProfile(); });
    act('sec', () => { ov.close(); security(); });
    const pickImg = async (sq, cb) => { const f = await H.pickFile('image/*'); if (!f.length) return; hkExtras.editor(f[0], async blob => { try { const b2 = sq ? await hkExtras.squareCrop(blob, 512) : blob; const { url } = await H.upload(new File([b2], 'img.jpg', { type: 'image/jpeg' })); await cb(url); } catch (e) { H.errT(e); } }, { noCaption: true, square: sq, okText: 'Kaydet' }); };
    body.querySelector('[data-av]')?.addEventListener('click', () => { ov.close(); pickImg(true, async url => { await sb.from('profiles').update({ avatar_url: url }).eq('id', S.me.id); S.me.avatar_url = url; S.prof.set(S.me.id, S.me); H.toast('Profil fotoğrafı güncellendi ✓'); H.renderList(); profile(S.me.id); }); });
    body.querySelector('[data-cov]')?.addEventListener('click', () => { ov.close(); pickImg(false, async url => { await sb.from('profiles').update({ cover_url: url }).eq('id', S.me.id); S.me.cover_url = url; S.prof.set(S.me.id, S.me); H.toast('Kapak güncellendi ✓'); profile(S.me.id); }); });
  }
  function editProfile() {
    const p = S.me;
    const body = h(`<div style="display:flex;flex-direction:column;gap:12px">
      <label>Adın<input data-f="name" value="${esc(p.name)}" maxlength="40"></label>
      <label>Hakkında<textarea data-f="about" maxlength="160" rows="2" placeholder="Kendinden bahset…">${esc(p.about || '')}</textarea></label>
      <label>Kullanıcı adı<input data-f="user" value="${esc(p.username)}" maxlength="24" autocapitalize="none" autocomplete="off"><span class="hint">Girişte bu adı kullanırsın. Küçük harf, rakam, nokta, alt çizgi.</span></label>
      <div class="msg" style="color:var(--bad);font-size:13px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-ph>${I('camera')} Profil fotoğrafı</button><button class="btn ghost sm" data-pc>${I('image')} Kapak fotoğrafı</button>${p.avatar_url ? `<button class="btn ghost sm" data-prm>${I('trash')} Fotoğrafı kaldır</button>` : ''}</div>
    </div>`);
    const ov = H.sheet('Profili düzenle', body, { foot: '<button class="btn ghost" data-n>Vazgeç</button><button class="btn" data-y>Kaydet</button>' });
    const f = k => body.querySelector(`[data-f="${k}"]`); const msg = body.querySelector('.msg');
    ov.el.querySelector('[data-n]').onclick = () => ov.close();
    ov.el.querySelector('[data-y]').onclick = async () => {
      const name = f('name').value.trim(), about = f('about').value.trim(), un = f('user').value.trim().toLowerCase();
      if (!name) { msg.textContent = 'Adını yaz.'; return; }
      if (un !== p.username) { const { data, error } = await sb.rpc('change_username', { p_new: un }); if (error) { msg.textContent = error.message; return; } if (data !== 'ok') { msg.textContent = data; return; } S.me.username = un; H.toast('Kullanıcı adın değişti: @' + un + ' — girişte bunu kullan', 5000); }
      const { error } = await sb.from('profiles').update({ name, about }).eq('id', S.me.id); if (error) { msg.textContent = error.message; return; }
      Object.assign(S.me, { name, about }); S.prof.set(S.me.id, S.me); ov.close(); H.toast('Profil kaydedildi ✓'); H.renderList(); profile(S.me.id);
    };
    body.querySelector('[data-ph]').onclick = () => { ov.close(); profile(S.me.id).then(() => $('.prof [data-av]')?.click()); };
    body.querySelector('[data-pc]').onclick = () => { ov.close(); profile(S.me.id).then(() => $('.prof [data-cov]')?.click()); };
    body.querySelector('[data-prm]')?.addEventListener('click', async () => { await sb.from('profiles').update({ avatar_url: null }).eq('id', S.me.id); S.me.avatar_url = null; S.prof.set(S.me.id, S.me); ov.close(); H.renderList(); H.toast('Fotoğraf kaldırıldı'); });
  }
  async function security() {
    const { data: has } = await sb.rpc('has_recovery_code');
    const body = h(`<div style="display:flex;flex-direction:column;gap:10px">
      <div class="sec">${ICO.key} Şifre değiştir</div>
      <input type="password" data-o placeholder="Mevcut şifre" autocomplete="current-password">
      <input type="password" data-n1 placeholder="Yeni şifre (en az 6)" autocomplete="new-password">
      <input type="password" data-n2 placeholder="Yeni şifre (tekrar)" autocomplete="new-password">
      <div class="msg" style="font-size:13px"></div>
      <button class="btn" data-pw>Şifreyi değiştir</button>
      <div class="sec">${ICO.life} Kurtarma kodu</div>
      <div class="hint" style="font-size:13px;color:var(--ink2)">Şifreni unutursan bu kodla, kimseye sormadan yeni şifre belirlersin. Kodu bir yere yaz ya da ekran görüntüsünü al. Kod tek kullanımlıktır.${S.me.is_admin ? ' <b>Yönetici olarak mutlaka oluştur:</b> şifreni unutursan kendini bununla kurtarırsın.' : ''}</div>
      <div style="font-size:13px">${has ? `<span class="okline">${ICO.check} Kurtarma kodun var.</span>` : `<span class="warnline">${ICO.warn} Henüz kurtarma kodun yok.</span>`}</div>
      <button class="btn ${has ? 'ghost' : ''}" data-rc>${has ? 'Yeni kod oluştur (eskisi geçersiz olur)' : 'Kurtarma kodu oluştur'}</button>
      <div data-code></div>
    </div>`);
    H.sheet('Güvenlik', body);
    H.emit('security', body);
    const msg = body.querySelector('.msg');
    body.querySelector('[data-pw]').onclick = async () => {
      const o = body.querySelector('[data-o]').value, a = body.querySelector('[data-n1]').value, b = body.querySelector('[data-n2]').value;
      msg.style.color = 'var(--bad)';
      if (a.length < 6) { msg.textContent = 'Yeni şifre en az 6 karakter olmalı.'; return; } if (a !== b) { msg.textContent = 'Yeni şifreler aynı değil.'; return; }
      const { data, error } = await sb.rpc('change_password', { p_old: o, p_new: a }); if (error) { msg.textContent = error.message; return; }
      if (data !== 'ok') { msg.textContent = data; return; }
      msg.style.color = 'var(--ok)'; msg.textContent = 'Şifren değişti.'; $$('input', body).forEach(i => i.value = '');
    };
    body.querySelector('[data-rc]').onclick = async () => {
      if (has && !await H.ask('Yeni kod', 'Eski kurtarma kodun geçersiz olacak. Devam?', 'Oluştur')) return;
      const { data, error } = await sb.rpc('make_recovery_code'); if (error) return H.errT(error);
      const box = body.querySelector('[data-code]');
      box.innerHTML = `<div class="rcode">${esc(data)}</div><div style="font-size:12px;color:var(--ink3);text-align:center">Kullanıcı adın: <b>@${esc(S.me.username)}</b> · Bu kod bir daha gösterilmeyecek.</div><button class="btn ghost sm" data-cp>${I('copy')} Kopyala</button>`;
      box.querySelector('[data-cp]').onclick = () => navigator.clipboard?.writeText(`HK CHAT kurtarma kodu\nKullanıcı adı: ${S.me.username}\nKod: ${data}`).then(() => H.toast('Kopyalandı ✓'));
    };
  }

  /* ================= OYUNLAR ================= */
  const QUIZ = [
    ['Türkiye’nin başkenti neresidir?', ['İstanbul', 'Ankara', 'İzmir', 'Bursa'], 1],
    ['Dünyanın en büyük okyanusu hangisidir?', ['Atlas', 'Hint', 'Büyük Okyanus (Pasifik)', 'Arktik'], 2],
    ['Bir yılda kaç ay vardır?', ['10', '11', '12', '13'], 2],
    ['Güneş sistemindeki en büyük gezegen hangisidir?', ['Satürn', 'Jüpiter', 'Neptün', 'Dünya'], 1],
    ['Suyun kimyasal formülü nedir?', ['CO2', 'H2O', 'O2', 'NaCl'], 1],
    ['İstanbul’un fethi hangi yılda gerçekleşti?', ['1453', '1071', '1299', '1923'], 0],
    ['Türkiye Cumhuriyeti hangi yıl ilan edildi?', ['1920', '1921', '1923', '1938'], 2],
    ['Futbolda bir takım sahada kaç oyuncuyla başlar?', ['9', '10', '11', '12'], 2],
    ['Mona Lisa tablosunu kim yaptı?', ['Picasso', 'Van Gogh', 'Leonardo da Vinci', 'Michelangelo'], 2],
    ['En hızlı kara hayvanı hangisidir?', ['Aslan', 'Çita', 'At', 'Ceylan'], 1],
    ['Türkiye’nin en yüksek dağı hangisidir?', ['Erciyes', 'Uludağ', 'Ağrı Dağı', 'Kaçkar'], 2],
    ['Bir saatte kaç dakika vardır?', ['30', '60', '90', '100'], 1],
    ['Kırmızı ile sarı karışınca hangi renk olur?', ['Yeşil', 'Mor', 'Turuncu', 'Kahverengi'], 2],
    ['Dünyanın en uzun nehri olarak en çok kabul gören hangisidir?', ['Amazon', 'Nil', 'Tuna', 'Fırat'], 1],
    ['Türkiye kaç ile sahiptir?', ['79', '80', '81', '82'], 2],
    ['İnsan vücudundaki en büyük organ hangisidir?', ['Karaciğer', 'Deri', 'Akciğer', 'Beyin'], 1],
    ['Hangi gezegen “Kızıl Gezegen” olarak bilinir?', ['Venüs', 'Mars', 'Merkür', 'Jüpiter'], 1],
    ['Piyanoda kaç tuş vardır (standart)?', ['76', '88', '92', '100'], 1],
    ['“Kuyucaklı Yusuf” romanının yazarı kimdir?', ['Orhan Pamuk', 'Sabahattin Ali', 'Yaşar Kemal', 'Reşat Nuri'], 1],
    ['Işık hızı yaklaşık saniyede kaç km’dir?', ['30.000', '300.000', '3.000.000', '3.000'], 1],
    ['Bir futbol maçı normal süresi kaç dakikadır?', ['80', '90', '100', '120'], 1],
    ['Türkiye’nin en büyük gölü hangisidir?', ['Tuz Gölü', 'Van Gölü', 'Beyşehir Gölü', 'Eğirdir Gölü'], 1],
    ['Hangi hayvan memelidir?', ['Köpek balığı', 'Yunus', 'Kurbağa', 'Penguen'], 1],
    ['Dünya’nın uydusunun adı nedir?', ['Güneş', 'Ay', 'Titan', 'Europa'], 1],
    ['İstiklal Marşı’nın yazarı kimdir?', ['Namık Kemal', 'Mehmet Akif Ersoy', 'Ziya Gökalp', 'Tevfik Fikret'], 1],
    ['Bir üçgenin iç açıları toplamı kaç derecedir?', ['90', '180', '270', '360'], 1],
    ['Hangi ülkenin başkenti Tokyo’dur?', ['Çin', 'Kore', 'Japonya', 'Tayland'], 2],
    ['Basketbolda bir takım sahada kaç oyuncuyla oynar?', ['5', '6', '7', '11'], 0],
    ['En küçük asal sayı hangisidir?', ['0', '1', '2', '3'], 2],
    ['Hangi element altının sembolüdür (Au)?', ['Gümüş', 'Altın', 'Bakır', 'Alüminyum'], 1],
    ['Kapadokya hangi ilimizle özdeşleşmiştir?', ['Konya', 'Nevşehir', 'Antalya', 'Mardin'], 1],
    ['Bir hafta kaç saattir?', ['148', '158', '168', '178'], 2],
    ['Gökkuşağında kaç renk vardır?', ['5', '6', '7', '8'], 2],
    ['Olimpiyat halkaları kaç tanedir?', ['4', '5', '6', '7'], 1],
    ['Fatih Sultan Mehmet Köprüsü hangi şehirdedir?', ['İzmir', 'Çanakkale', 'İstanbul', 'Kocaeli'], 2],
    ['Dünyanın en kalabalık kıtası hangisidir?', ['Afrika', 'Avrupa', 'Asya', 'Amerika'], 2]
  ];
  function newGame(kind) {
    const chat = S.cur; if (!chat) return;
    if (kind === 'xox') return H.sendMsg({ kind: 'game', body: '🎮 XOX', meta: { game: 'xox', p: [S.me.id, null], b: '.........', t: 0, w: null } }, chat);
    if (kind === 'quiz') { const [q, o, a] = QUIZ[Math.floor(Math.random() * QUIZ.length)]; return H.sendMsg({ kind: 'game', body: '🧠 ' + q, meta: { game: 'quiz', q, o, a, ans: {} } }, chat); }
    if (kind === 'dice') return H.sendMsg({ kind: 'game', body: '🎲 Zar', meta: { game: 'dice', v: 1 + Math.floor(Math.random() * 6) } }, chat);
    if (kind === 'coin') return H.sendMsg({ kind: 'game', body: '🪙 Yazı tura', meta: { game: 'coin', v: Math.random() < .5 ? 'Yazı' : 'Tura' } }, chat);
  }
  function gamesSheet() {
    const it = [['xox', `<span class="gxo">${ICO.x}${ICO.o}</span>`, 'XOX', 'İki kişilik, ilk dokunan rakip olur'], ['quiz', tile('bulb', 'q2'), 'Bilgi yarışması', 'Herkes cevaplar, kim bildi görünür'], ['dice', dieSVG(5), 'Zar at', 'Şansını dene'], ['coin', coinSVG('Tura'), 'Yazı tura', 'Karar veremeyenlere'], ...(window.hkMore ? hkMore.gameTiles() : [])];
    const body = h(`<div class="games">${it.map(([k, e, t, d]) => `<button data-g="${k}"><span class="ge">${e}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>`);
    const ov = H.sheet('Oyunlar', body);
    $$('[data-g]', body).forEach(b => b.onclick = () => { ov.close(); if (window.hkMore?.isGame(b.dataset.g)) hkMore.newGame(b.dataset.g); else newGame(b.dataset.g); });
  }
  function gameHTML(m) {
    if (window.hkMore?.isGame(m.meta?.game)) return hkMore.gameHTML(m);
    const g = m.meta || {}; const n = u => esc((H.pname(u) || '?').split(' ')[0]);
    if (g.game === 'xox') {
      const [px, po] = g.p || []; const turnU = g.t === 0 ? px : po;
      const st = g.w ? (g.w === 'd' ? 'Berabere!' : `<span class="win">${ICO.trophy} ${n(g.w === 'x' ? px : po)} kazandı!</span>`) : !po ? (px === S.me.id ? 'Rakip bekleniyor… (biri dokunsun)' : 'Oynamak için bir kareye dokun!') : `Sıra: ${turnU === S.me.id ? '<b>sende</b>' : n(turnU)} <span class="mini">${g.t === 0 ? ICO.x : ICO.o}</span>`;
      return `<div class="game xox"><div class="gt"><span class="mini">${ICO.x}</span>${n(px)} <span class="vs">vs</span> <span class="mini">${ICO.o}</span>${po ? n(po) : '?'}</div><div class="xb">${[...(g.b || '.........')].map((c, i) => `<button data-cell="${i + 1}" class="${c !== '.' ? 'f' : ''}">${c === 'x' ? ICO.x : c === 'o' ? ICO.o : ''}</button>`).join('')}</div><div class="gs">${st}</div>${g.w ? `<button class="pbtn" data-rematch>${ICO.again} Tekrar oyna</button>` : ''}</div>`;
    }
    if (g.game === 'quiz') {
      const ans = g.ans || {}; const mine = ans[S.me.id]; const done = mine !== undefined;
      const right = Object.entries(ans).filter(([, v]) => v === g.a).map(([u]) => n(u));
      return `<div class="game quiz"><div class="gq"><span class="gqi">${ICO.bulb}</span>${esc(g.q)}</div>${(g.o || []).map((o, i) => { const cnt = Object.values(ans).filter(v => v === i).length; return `<button data-qa="${i}" class="${done ? (i === g.a ? 'right' : i === mine ? 'wrong' : '') : ''}" ${done ? 'disabled' : ''}>${'ABCD'[i]}) ${esc(o)}${done && cnt ? ` <span class="qc">${cnt}</span>` : ''}</button>`; }).join('')}
        <div class="gs">${done ? (mine === g.a ? 'Doğru bildin!' : 'Yanlış!') + (right.length ? ` · Bilenler: ${right.join(', ')}` : '') : `${Object.keys(ans).length} kişi cevapladı`}</div>${done ? `<button class="pbtn" data-next>${ICO.next} Yeni soru</button>` : ''}</div>`;
    }
    if (g.game === 'dice') return `<div class="game dice"><div class="die">${dieSVG(g.v)}</div><div class="gs">${n(m.sender)} <b>${g.v}</b> attı</div><button class="pbtn" data-again>${ICO.again} Sen de at</button></div>`;
    if (g.game === 'coin') return `<div class="game coin"><div class="cn">${coinSVG(g.v)}</div><div class="gs"><b>${esc(g.v)}</b> geldi!</div><button class="pbtn" data-again2>${ICO.again} Tekrar at</button></div>`;
    return `<div class="txt">${esc(m.body || '🎮 Oyun')}</div>`;
  }
  const G_LIVE = new Set();
  function wireGame(el, m) {
    if (window.hkMore?.isGame(m.meta?.game)) return hkMore.wireGame(el, m);
    $$('[data-cell]', el).forEach(b => b.onclick = async e => { e.stopPropagation(); if (b.classList.contains('f') || m.meta?.w) return; H.vib(10); const { data, error } = await sb.rpc('game_move', { p_msg: m.id, p_cell: +b.dataset.cell }); if (error) return H.errT(error); if (data !== 'ok') H.toast(data); });
    $$('[data-qa]', el).forEach(b => b.onclick = async e => { e.stopPropagation(); const { data, error } = await sb.rpc('quiz_answer', { p_msg: m.id, p_idx: +b.dataset.qa }); if (error) return H.errT(error); if (data !== 'ok') return H.toast(data); if (+b.dataset.qa === m.meta.a) confetti(.5); else H.vib([40, 40, 40]); });
    el.querySelector('[data-rematch]')?.addEventListener('click', e => { e.stopPropagation(); if (S.cur === m.chat) newGame('xox'); });
    el.querySelector('[data-next]')?.addEventListener('click', e => { e.stopPropagation(); if (S.cur === m.chat) newGame('quiz'); });
    el.querySelector('[data-again]')?.addEventListener('click', e => { e.stopPropagation(); if (S.cur === m.chat) newGame('dice'); });
    el.querySelector('[data-again2]')?.addEventListener('click', e => { e.stopPropagation(); if (S.cur === m.chat) newGame('coin'); });
    const g = m.meta || {};
    if (g.game === 'xox') {
      if (!g.w) G_LIVE.add(m.id);
      else if (G_LIVE.has(m.id)) { G_LIVE.delete(m.id); const win = g.w === 'x' ? g.p[0] : g.p[1]; if (win === S.me.id) setTimeout(() => confetti(.9), 60); else if (g.w === 'd') H.toast('🤝 Berabere'); }
    }
  }
  function previewGame(m) { const g = m.meta?.game; if (window.hkMore?.isGame(g)) return hkMore.previewGame(m); return g === 'xox' ? '🎮 XOX oyunu' : g === 'quiz' ? '🧠 Bilgi yarışması' : g === 'dice' ? `🎲 Zar: ${m.meta.v}` : g === 'coin' ? `🪙 ${m.meta.v}` : '🎮 Oyun'; }

  /* ================= KONFETİ / EFEKTLER ================= */
  function confetti(power = 1) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('anim-off')) return;
    const doc = H.D(); const cv = doc.createElement('canvas'); cv.className = 'confetti'; doc.body.appendChild(cv);
    const W = cv.width = doc.defaultView.innerWidth, Hh = cv.height = doc.defaultView.innerHeight; const x = cv.getContext('2d');
    const cols = ['#3b82f6', '#60a5fa', '#22d3ee', '#a78bfa', '#f472b6', '#facc15', '#34d399'];
    const ps = Array.from({ length: Math.round(140 * power) }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: Hh * .65, vx: (Math.random() - .5) * 14, vy: -Math.random() * 16 - 6, r: Math.random() * 6 + 3, c: cols[Math.random() * cols.length | 0], a: Math.random() * 6, va: (Math.random() - .5) * .3 }));
    let f = 0; (function loop() { x.clearRect(0, 0, W, Hh); for (const p of ps) { p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); } if (++f < 150) requestAnimationFrame(loop); else cv.remove(); })();
  }
  const FX = [[/\b(tebrikler|tebrik ederim|helal|bravo|kutlarım)\b/i, () => confetti(1)], [/(iyi ki doğdun|doğum günün kutlu|nice yıllara)/i, () => { confetti(1); emojiRain('🎂🎉🎈🥳'); }], [/(seni seviyorum|❤️❤️|aşkım)/i, () => emojiRain('❤️💖💕')], [/^(hahaha+|ahaha+|😂😂+)/i, () => emojiRain('😂🤣')]];
  function textFX(m) { if (m.kind !== 'text' || !m.body || m.deleted || Date.now() - new Date(m.created_at) > 15000) return; if (window.hkFx?.textFX(m)) return; for (const [re, f] of FX) if (re.test(m.body)) { f(); break; } }
  function emojiRain(set) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('anim-off')) return;
    const doc = H.D(); const em = [...new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment(set)].map(s => s.segment);
    for (let i = 0; i < 26; i++) { const s = doc.createElement('span'); s.className = 'erain'; s.textContent = em[i % em.length]; s.style.left = Math.random() * 100 + 'vw'; s.style.animationDelay = Math.random() * 1.2 + 's'; s.style.fontSize = 18 + Math.random() * 22 + 'px'; doc.body.appendChild(s); setTimeout(() => s.remove(), 4200); }
  }

  /* ================= BİRLİKTE İZLE (YouTube) ================= */
  const ytId = u => { const m = String(u || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/); return m ? m[1] : null; };
  async function watchCreate(music) {
    const r = await H.prompt2(music ? 'Birlikte dinle' : 'Birlikte izle', [{ name: 'u', label: music ? 'YouTube şarkı linki' : 'YouTube linki', type: 'text' }], 'Gönder'); if (!r) return;
    const id = ytId(r.u); if (!id) return H.toast('Geçerli bir YouTube linki değil');
    let title = '';
    try { const j = await (await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}&format=json`)).json(); title = j.title || ''; } catch (e) { }
    const m = await H.sendMsg({ kind: 'watch', body: title || (music ? 'Şarkı' : 'YouTube videosu'), meta: { yt: id, ...(music ? { music: true } : {}) } });
    if (m) watch(m);
  }
  function watchHTML(m) { const id = esc(m.meta?.yt || ''); if (m.meta?.music) return `<div class="watchc music" data-watch><div class="vinyl"><div class="vl" style="background-image:url('https://i.ytimg.com/vi/${id}/hqdefault.jpg')"></div></div><div class="wtt"><b class="wtl">${ICO.tv} Birlikte dinle</b><div>${esc(m.body || '')}</div><small>Dokun: herkes aynı şarkıyı aynı anda dinler</small></div></div>`; return `<div class="watchc" data-watch><div class="wth" style="background-image:url('https://i.ytimg.com/vi/${id}/hqdefault.jpg')"><span class="wp"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.5v13l11-6.5z" fill="#fff"/></svg></span></div><div class="wtt"><b class="wtl">${ICO.tv} Birlikte izle</b><div>${esc(m.body || '')}</div><small>Dokun: herkes aynı anda izler, sohbet devam eder</small></div></div>`; }
  let W = null; // { msg, ch, player, ignore, box }
  let ytReady = null;
  function loadYT() {
    if (ytReady) return ytReady;
    ytReady = new Promise((res, rej) => {
      if (window.YT?.Player) return res();
      const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { ytReady = null; rej(new Error('YouTube yüklenemedi')); }; document.head.appendChild(s);
    });
    return ytReady;
  }
  function stopWatch() { if (!W) return; try { W.ch && sb.removeChannel(W.ch); } catch (e) { } try { W.player?.destroy(); } catch (e) { } W.box?.remove(); clearInterval(W.hb); W = null; }
  async function watch(m) {
    if (W?.msg === m.id) return; stopWatch();
    if (S.cur !== m.chat) await H.openChat(m.chat);
    const pane = $('#pane'); const anchor = $('#msgs', pane); if (!anchor) return;
    const mus = !!m.meta?.music;
    const box = h(`<div id="watchBar" class="${mus ? 'music' : ''}">${mus ? `<div class="vinyl spin"><div class="vl" style="background-image:url('https://i.ytimg.com/vi/${esc(m.meta.yt)}/hqdefault.jpg')"></div></div>` : ''}<div class="wv"><div id="ytp"></div></div><div class="wbar"><span class="wtl">${ICO.tv} ${mus ? `<span class="wmt">${esc(m.body || 'Şarkı')}</span> · ` : 'Birlikte izleniyor · '}<b data-n>1</b> kişi</span><span class="grow"></span><button class="ib" data-sync title="Herkesi bana eşitle">${I('flip')}</button><button class="ib" data-x title="Kapat">${I('x')}</button></div></div>`);
    anchor.before(box);
    W = { msg: m.id, chat: m.chat, box, ignore: 0, player: null };
    box.querySelector('[data-x]').onclick = stopWatch;
    try { await loadYT(); } catch (e) { box.querySelector('.wv').innerHTML = `<iframe src="https://www.youtube.com/embed/${esc(m.meta.yt)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`; H.toast('Senkron için YouTube API yüklenemedi; video tek başına oynuyor'); return; }
    if (!W || W.msg !== m.id) return;
    const send = (ev, extra = {}) => { try { W.ch?.send({ type: 'broadcast', event: 'w', payload: { ev, t: W.player?.getCurrentTime?.() || 0, from: S.me.id, at: Date.now(), ...extra } }); } catch (e) { } };
    W.player = new YT.Player('ytp', {
      videoId: m.meta.yt, playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: () => { send('hello'); },
        onStateChange: e => {
          if (Date.now() < W.ignore) return;
          if (e.data === YT.PlayerState.PLAYING) send('play'); else if (e.data === YT.PlayerState.PAUSED) send('pause');
        }
      }
    });
    const apply = p => {
      const pl = W?.player; if (!pl?.seekTo) return; W.ignore = Date.now() + 900;
      const lag = p.ev === 'play' ? (Date.now() - p.at) / 1000 : 0; const target = p.t + Math.max(0, Math.min(lag, 3));
      if (Math.abs((pl.getCurrentTime() || 0) - target) > 1.2) pl.seekTo(target, true);
      if (p.ev === 'play' || (p.ev === 'state' && p.playing)) pl.playVideo(); else if (p.ev === 'pause' || (p.ev === 'state' && !p.playing)) pl.pauseVideo();
    };
    W.ch = sb.channel('watch-' + m.id, { config: { broadcast: { self: false }, presence: { key: S.me.id } } })
      .on('broadcast', { event: 'w' }, ({ payload: p }) => {
        if (!W) return;
        if (p.ev === 'hello') { const pl = W.player; if (pl?.getPlayerState) W.ch.send({ type: 'broadcast', event: 'w', payload: { ev: 'state', t: pl.getCurrentTime() || 0, playing: pl.getPlayerState() === 1, at: Date.now(), from: S.me.id } }); return; }
        apply(p);
      })
      .on('presence', { event: 'sync' }, () => { const n = Object.keys(W?.ch?.presenceState() || {}).length; const el = box.querySelector('[data-n]'); if (el) el.textContent = n || 1; })
      .subscribe(st => { if (st === 'SUBSCRIBED') { W.ch.track({ at: Date.now() }); send('hello'); } });
    box.querySelector('[data-sync]').onclick = () => { const pl = W?.player; if (!pl?.getPlayerState) return; send(pl.getPlayerState() === 1 ? 'play' : 'pause'); H.toast('Herkes senin videona eşitlendi'); };
  }

  /* ================= GÖRÜNTÜLÜ NOT (yuvarlak video) ================= */
  async function roundNote() {
    const chat = S.cur; if (!chat) return;
    const el = h(`<div class="rnote"><div class="rcirc"><video autoplay playsinline muted></video><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" class="rbg"/><circle cx="50" cy="50" r="48" class="rfg"/></svg></div><div class="rtime">0:00 / 1:00</div><div class="rbtns"><button class="ib" data-x>${I('x')}</button><button class="rrec" data-r></button><button class="ib" data-f>${I('flip')}</button></div><div class="rhint">Kırmızı düğmeye bas: kayıt başlar, tekrar bas: gönderilir</div></div>`);
    H.appEl.appendChild(el);
    const v = el.querySelector('video'), fg = el.querySelector('.rfg'), tm = el.querySelector('.rtime'), rb = el.querySelector('[data-r]');
    let stream, mr, chunks = [], t0, tk, facing = 'user', closed = false;
    const MAX = 60;
    const stop = () => { stream?.getTracks().forEach(t => t.stop()); };
    const close = () => { closed = true; clearInterval(tk); try { if (mr?.state === 'recording') { mr.onstop = null; mr.stop(); } } catch (e) { } stop(); el.remove(); };
    const open = async () => {
      stop(); stream = null;
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 640 }, height: { ideal: 640 }, frameRate: { max: 30 } }, audio: { echoCancellation: true, noiseSuppression: true } }); }
      catch (e) { try { stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true }); } catch (e2) { H.toast('Kamera/mikrofon açılamadı: ' + e2.name); return close(); } }
      if (closed) return stop();
      v.srcObject = stream; v.style.transform = facing === 'user' ? 'scaleX(-1)' : '';
    };
    el.querySelector('[data-x]').onclick = close;
    el.querySelector('[data-f]').onclick = () => { if (mr?.state !== 'recording') { facing = facing === 'user' ? 'environment' : 'user'; open(); } };
    rb.onclick = () => {
      if (!stream) return;
      if (mr?.state === 'recording') { if (Date.now() - t0 > 700) mr.stop(); return; }
      const mime = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(x => window.MediaRecorder?.isTypeSupported?.(x)) || '';
      chunks = []; mr = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 900000 });
      mr.ondataavailable = e => e.data.size && chunks.push(e.data);
      mr.onstop = () => {
        clearInterval(tk); const type = (mr.mimeType || 'video/webm').split(';')[0]; const blob = new Blob(chunks, { type }); const dur = (Date.now() - t0) / 1000; close();
        if (blob.size) H.sendFile(new File([blob], `not-${Date.now()}.${type.includes('mp4') ? 'mp4' : 'webm'}`, { type }), { chat, kind: 'video', meta: { round: true, dur: Math.round(dur), mirror: facing === 'user' } });
      };
      mr.start(500); t0 = Date.now(); rb.classList.add('on'); H.vib(15);
      tk = setInterval(() => { const s = (Date.now() - t0) / 1000; fg.style.strokeDashoffset = 301.6 * (1 - Math.min(1, s / MAX)); tm.textContent = `${H.fmtDur(s)} / 1:00`; if (s >= MAX && mr.state === 'recording') mr.stop(); }, 200);
    };
    open();
  }
  function roundHTML(m) { return `<div class="round ${m.meta?.mirror ? 'mir' : ''}" data-round><video src="${esc(m.file_url)}#t=0.1" playsinline preload="metadata" loop></video><span class="rplay"><svg viewBox="0 0 24 24" width="40" height="40"><path d="M8 5.5v13l11-6.5z" fill="#fff"/></svg></span>${m.meta?.dur ? `<span class="rdur">${H.fmtDur(m.meta.dur)}</span>` : ''}</div>`; }
  function wireRound(el) {
    const r = el.querySelector('[data-round]'); if (!r) return; const v = r.querySelector('video');
    const sp = h('<button class="rspd" title="Hız">1x</button>'); r.appendChild(sp); const RT = [1, 1.5, 2]; let ri = 0;
    sp.onclick = e => { e.stopPropagation(); ri = (ri + 1) % 3; sp.textContent = RT[ri] + 'x'; v.playbackRate = RT[ri]; };
    v.onplay = () => { v.playbackRate = RT[ri]; };
    r.onclick = e => { e.stopPropagation(); $$('.round.playing video').forEach(x => { if (x !== v) { x.pause(); x.closest('.round').classList.remove('playing'); } }); if (v.paused) { v.muted = false; v.currentTime = v.currentTime || 0; v.play().catch(() => { }); r.classList.add('playing'); } else { v.pause(); r.classList.remove('playing'); } };
    v.onended = () => r.classList.remove('playing');
  }

  /* ================= HAREKETLİ EMOJİ ================= */
  const cp = e => [...e].map(c => c.codePointAt(0).toString(16)).filter(x => x !== 'fe0f').join('_');
  function animEmoji(el, m) {
    const t = el.querySelector('.txt.big'); if (!t) return;
    const segs = [...new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment((m.body || '').trim())].map(s => s.segment).filter(s => s.trim());
    if (segs.length === 1) {
      const img = new Image(); img.className = 'aemo'; img.alt = segs[0]; img.loading = 'lazy';
      img.onload = () => { t.textContent = ''; t.appendChild(img); t.classList.add('anim'); };
      img.src = `https://fonts.gstatic.com/s/e/notoemoji/latest/${cp(segs[0])}/512.webp`;
    }
    t.classList.add('wiggle'); t.onclick = () => { t.classList.remove('boing'); void t.offsetWidth; t.classList.add('boing'); H.vib(8); };
  }

  return { home, profile, editProfile, security, loadPosts, gamesSheet, gameHTML, wireGame, previewGame, confetti, textFX, watchCreate, watchHTML, watch, stopWatch, roundNote, roundHTML, wireRound, animEmoji, approvals, ytId };
})();
