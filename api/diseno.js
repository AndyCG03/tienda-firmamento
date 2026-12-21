// Recibe el archivo de impresión de una prenda personalizada y lo guarda en Vercel Blob.
// Necesita BLOB_READ_WRITE_TOKEN (se crea solo al conectar un almacén Blob al proyecto).
import { put } from '@vercel/blob';
const json = (c, status = 200) => new Response(JSON.stringify(c), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function POST(request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return json({ error: 'El guardado de diseños todavía no está conectado.' }, 503);
  const q = new URL(request.url).searchParams, id = q.get('id') ?? '', lado = q.get('lado') ?? '';
  if (!/^D-[A-Z0-9]{6,16}$/.test(id) || !['frente', 'espalda'].includes(lado)) return json({ error: 'Diseño no válido.' }, 400);
  const b = Buffer.from(await request.arrayBuffer());
  const png = b.subarray(0, 4).toString('hex') === '89504e47', webp = b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP';
  if (!(png || webp) || b.length > 4.3e6) return json({ error: 'El archivo del diseño no es válido.' }, 400);
  try {
    const r = await put(`disenos/${id}/${lado}.${png ? 'png' : 'webp'}`, b, { access: 'public', addRandomSuffix: true, contentType: png ? 'image/png' : 'image/webp' });
    return json({ url: r.url });
  } catch (x) { console.error('Blob', x?.message); return json({ error: 'No pudimos guardar tu diseño. Intenta de nuevo.' }, 502); }
}
