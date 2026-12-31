// ILB ikili dosya okuyucusu: gzip + JSON başlık + hizalı diziler
const TIP = { u1: Uint8Array, i1: Int8Array, u2: Uint16Array, i2: Int16Array, u4: Uint32Array, i4: Int32Array, f4: Float32Array };
export async function ilb(yol) {
  const r = await fetch(yol);
  if (!r.ok) throw new Error(yol + ' yüklenemedi (' + r.status + ')');
  let b = await r.arrayBuffer();
  const bas = new Uint8Array(b, 0, 2);
  if (bas[0] === 0x1f && bas[1] === 0x8b) {           // bazı sunucular gzip'i kendisi açar
    b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const n = new DataView(b).getUint32(4, true);
  const h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n)));
  const o = { m: h.m };
  for (const k in h.d) { const [t, ofs, len] = h.d[k]; o[k] = new TIP[t](b, 8 + n + ofs, len); }
  return o;
}
// sol + üst-çapraz tahminli artıkları geri açar
export function farkAc(a, w, h, C = Int16Array) {
  const o = new C(w * h);
  for (let j = 0, p = 0; j < h; j++) for (let i = 0; i < w; i++, p++)
    o[p] = a[p] + (j && i ? o[p - 1] + o[p - w] - o[p - w - 1] : i ? o[p - 1] : j ? o[p - w] : 0);
  return o;
}
