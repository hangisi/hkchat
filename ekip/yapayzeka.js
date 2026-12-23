/* HK Yapay Zekâ bağlantısı. HK CHAT ile aynı adreste çalışır, onun oturumunu kullanır; anahtar yalnız sunucuda durur. */
window.HKAI = (() => {
  const ADRES = 'https://ehrdaknckyduayrulydf.supabase.co';
  const ACIK = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVocmRha25ja3lkdWF5cnVseWRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNTE5NTAsImV4cCI6MjExMjgyNzk1MH0.LGK4H5IeK27aWDN9RSyxJZQkTq9qq8peKG0wXIXqmlc'; // herkese açık istemci anahtarı, app.js ile aynı
  const hataYap = kod => Object.assign(new Error(kod), { kod });
  let bekle;
  const istemci = () => bekle ||= new Promise((ok, no) => {
    const kur = () => ok(window.supabase.createClient(ADRES, ACIK, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'hkchat-auth' } }));
    if (window.supabase) return kur();
    const s = document.createElement('script'); s.src = '../supabase.js'; s.onload = kur; s.onerror = () => { bekle = null; s.remove(); no(hataYap('yok')); }; document.head.append(s);
  });
  const oturum = async () => (await (await istemci()).auth.getSession()).data.session;
  async function istek(ad, govde, sinyal) {
    const o = await oturum(); if (!o) throw hataYap('giris');
    let r; try { r = await fetch(`${ADRES}/functions/v1/${ad}`, { method: 'POST', signal: sinyal, headers: { Authorization: 'Bearer ' + o.access_token, apikey: ACIK, 'Content-Type': 'application/json' }, body: JSON.stringify(govde) }); }
    catch (e) { throw e.name === 'AbortError' ? e : hataYap('ag'); }
    if (!r.ok) throw hataYap((await r.json().catch(() => ({}))).kod || (r.status === 401 ? 'giris' : 'sunucu'));
    return r;
  }
  return {
    /* 'hazir' | 'anahtar' | 'giris' | 'onay' | 'yok' | 'ag' | 'sunucu' */
    async durum() { try { return (await (await istek('ekip-ai', { durum: true })).json()).hazir ? 'hazir' : 'anahtar'; } catch (e) { return e.kod || 'sunucu'; } },
    async sor(govde, parca, sinyal) {
      const r = await istek('ekip-ai', govde, sinyal), ok = r.body.pipeThrough(new TextDecoderStream()).getReader(); let kalan = '', son = '';
      for (;;) {
        const { value, done } = await ok.read(); kalan += value || ''; const l = kalan.split('\n'); kalan = l.pop();
        for (const s of l) if (s) { const o = JSON.parse(s); if (o.hata) throw hataYap(o.hata); if (o.t) parca(o.t); if (o.son) son = o.son; }
        if (done) return son || 'kesik';
      }
    },
    async cevir(q, tl) { return (await (await istek('translate', { q, tl })).json()).text; }
  };
})();
