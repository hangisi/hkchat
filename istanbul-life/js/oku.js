// İkili dosya okuma. Bazı barındırıcılar .ilb/.glb gibi türleri ziyaretçiye vermez;
// araclar/paket.py bu dosyaları base64 JSON'a çevirir ve PAKET'i açar.
export const PAKET = false;
const depo = new Map();
const coz = s => {
  const a = atob(s),
    u = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) u[i] = a.charCodeAt(i);
  return u.buffer;
};
export async function ikili(yol) {
  if (!PAKET) {
    const r = await fetch(yol);
    if (!r.ok) throw new Error(`${yol} yüklenemedi (${r.status})`);
    return r.arrayBuffer();
  }
  // bina paketleri 2x2'lik öbeklerde, diğerleri tek tek
  const m = yol.match(/^(.*\/bina\/)(\d+)\.ilb$/),
    anahtar = m ? m[2] : 'b',
    dosya = m ? `${m[1]}b${((m[2] % 10) / 2) | 0}_${(m[2] / 20) | 0}.json` : yol.replace(/\.\w+$/, '.json');
  if (!depo.has(dosya))
    depo.set(
      dosya,
      fetch(dosya).then(r => {
        if (!r.ok) throw new Error(`${dosya} yüklenemedi (${r.status})`);
        return r.json();
      })
    );
  const j = await depo.get(dosya);
  if (!m) depo.delete(dosya);
  if (!j[anahtar]) throw new Error(`${yol} yok`);
  return coz(j[anahtar]);
}
