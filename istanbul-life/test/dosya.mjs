// Node testleri için: file:// adreslerini fetch ile okutur
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const f = globalThis.fetch;
globalThis.fetch = async (u, o) => {
  u = String(u);
  if (!u.startsWith('file:')) return f(u, o);
  try {
    return new Response(await readFile(fileURLToPath(u)));
  } catch {
    return new Response('', { status: 404 });
  }
};
