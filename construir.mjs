// Prepara el sitio para Vercel (Build Output API): convierte las fotos a WebP en varios tamaños,
// crea una página propia para cada producto y copia la función de cobro.
// Uso: node construir.mjs [carpeta de salida]
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { build } from 'esbuild';
import { catalogo, e, ficha, portada, SECCIONES } from './piezas.js';

const aqui = dirname(fileURLToPath(import.meta.url)), salida = process.argv[2] || '.vercel/output', publico = join(salida, 'static');
const { tienda, productos, personaliza, guias } = JSON.parse(readFileSync(join(aqui, 'catalogo.json')));
const dominio = `https://${tienda.dominio || process.env.VERCEL_PROJECT_PRODUCTION_URL || 'tienda-firmamento.vercel.app'}`;
rmSync(salida, { recursive: true, force: true });
for (const d of ['img', 'og', 'p', 'fuentes']) mkdirSync(join(publico, d), { recursive: true });
for (const f of ['estilos.css', 'app.js', 'piezas.js', 'cielo.js', 'simbolos.js', 'empaque.js', 'estrellas.js', 'lienzo.js', 'disena.js', 'disena.css', 'catalogo.json', 'fuentes']) cpSync(join(aqui, f), join(publico, f), { recursive: true });

// ---------- Fotos ----------
const fotos = join(aqui, 'fotos'), archivos = readdirSync(fotos).filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f)), hay = new Map(archivos.map((f) => [parse(f).name, join(fotos, f)]));
const webp = (origen, nombre, opciones, calidad = 80) => sharp(origen).rotate().resize(opciones).webp({ quality: calidad, effort: 5, smartSubsample: true }).toFile(join(publico, 'img', nombre + '.webp'));
const tareas = [];
for (const p of productos) {
  const o = hay.get(p.id); if (!o) throw new Error(`Falta la foto fotos/${p.id}.jpg (o .png, .webp)`);
  for (const w of [480, 800, 1200]) tareas.push(() => webp(o, `${p.id}-${w}`, { width: w, height: w * 1.25, fit: 'cover' }));
  tareas.push(async () => { // tarjeta para WhatsApp y redes: la foto completa sobre su propio cielo desenfocado
    const fondo = await sharp(o).rotate().resize(1200, 630, { fit: 'cover' }).blur(28).toBuffer(), frente = await sharp(o).rotate().resize({ height: 630 }).toBuffer();
    await sharp(fondo).composite([{ input: frente }]).jpeg({ quality: 82, mozjpeg: true }).toFile(join(publico, 'og', p.id + '.jpg'));
  });
}
for (const w of [1000, 1800, 2384]) tareas.push(() => webp(hay.get('comunidad'), `comunidad-${w}`, { width: w }, 74));
tareas.push(() => webp(hay.get('cielo'), 'cielo', { width: 1920 }, 72), () => webp(hay.get('cielo-vertical'), 'cielo-vertical', { width: 780 }, 72));
const cortes = join(fotos, 'recortes');
for (const f of readdirSync(cortes)) tareas.push(() => webp(join(cortes, f), parse(f).name + '-corte', { width: 1024, height: 1024, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }, 82));
tareas.push(async () => {
  const prenda = await sharp(join(cortes, readdirSync(cortes).find((f) => f.startsWith('sudadera-aguila')))).resize(540, 540).toBuffer();
  await sharp(hay.get('cielo')).resize(1200, 630).composite([{ input: prenda, left: 330, top: 60 }]).jpeg({ quality: 84, mozjpeg: true }).toFile(join(publico, 'og', 'inicio.jpg'));
  const T = await Promise.all([1, 2, 3].map((i) => sharp(join(fotos, 'tuya', `tuya-${i}.webp`)).resize({ height: 620 }).toBuffer()));
  await sharp(hay.get('cielo')).resize(1200, 630).composite(T.map((input, i) => ({ input, left: [-10, 352, 714][i], top: 5 }))).jpeg({ quality: 84, mozjpeg: true }).toFile(join(publico, 'og', 'disena.jpg'));
});
for (const f of readdirSync(join(fotos, 'bases'))) { const n = parse(f).name, o = join(fotos, 'bases', f); tareas.push(() => webp(o, `base-${n}`, { width: 1400 }, 90), () => webp(o, `base-${n}-mini`, { width: 200 }, 80)); }
for (const f of readdirSync(join(fotos, 'tuya'))) tareas.push(() => webp(join(fotos, 'tuya', f), parse(f).name, { width: 720 }, 82));
await Promise.all(Array.from({ length: 4 }, async () => { while (tareas.length) await tareas.shift()(); }));

// ---------- Páginas ----------
let plantilla = readFileSync(join(aqui, 'index.html'), 'utf8');
for (const [id, html] of Object.entries(portada({ productos }))) plantilla = plantilla.replace(new RegExp(`(id="${id}"[^>]*>)(</)`), (_, a, b) => a + html + b);
const overrides = {}, mapa = [];
function pagina(ruta, { titulo, descripcion, imagen = 'inicio', vista = '', datos, indexar = true }) {
  const url = dominio + (ruta === '/' ? '/' : ruta), t = `${titulo} | ${tienda.nombre}`;
  const cabeza = `<title>${e(t)}</title>
<meta name="description" content="${e(descripcion)}">
${indexar && !tienda.muestra ? '' : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="${e(url)}">
<meta property="og:type" content="${datos ? 'product' : 'website'}"><meta property="og:site_name" content="${e(tienda.nombre)}"><meta property="og:locale" content="es_MX">
<meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(descripcion)}"><meta property="og:url" content="${e(url)}">
<meta property="og:image" content="${dominio}/og/${e(imagen)}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
${datos ? `<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>\n` : ''}`;
  let h = plantilla.replace('<!--cabeza-->', () => cabeza).replaceAll('<span data-nombre>Firmamento</span>', () => `<span data-nombre>${e(tienda.nombre)}</span>`);
  if (ruta !== '/') h = h.replace('<main id="vista-inicio">', '<main id="vista-inicio" hidden>').replace('<main id="vista" hidden', '<main id="vista"').replace('<!--vista-->', () => vista).replace('href="#ropa">Ir a los productos', 'href="#vista">Ir al contenido').replace('<header id="barra">', '<header id="barra" class="solida">').replace('</head>', () => (ruta === '/disena' ? '<link rel="stylesheet" href="/disena.css"><link rel="modulepreload" href="/disena.js"><link rel="modulepreload" href="/lienzo.js"><link rel="modulepreload" href="/simbolos.js">\n</head>' : '</head>')).replaceAll(' fetchpriority="high"', (m, i) => (i < h.indexOf('<main id="vista"') ? '' : m)).replace('<link rel="modulepreload" href="/cielo.js">', '');
  const archivo = ruta === '/' ? 'index.html' : ruta.slice(1) + '.html'; writeFileSync(join(publico, archivo), h);
  if (ruta !== '/') overrides[archivo] = { path: ruta.slice(1), contentType: 'text/html; charset=utf-8' };
  if (indexar) mapa.push(url);
}
pagina('/', { titulo: 'Ropa y materiales cristianos', descripcion: 'Ropa cristiana y materiales para tu tiempo con Dios. Envíos a todo México.' });
const de = { Todo: 'Todo el catálogo', Ropa: 'Ropa cristiana', Materiales: 'Materiales cristianos' };
for (const [r, s] of Object.entries(SECCIONES)) pagina(r, { titulo: de[s], descripcion: `${de[s]} con envío a todo México.`, vista: catalogo(r, { productos }) });
for (const p of productos) pagina(`/p/${p.id}`, {
  titulo: p.nombre, imagen: p.id, vista: ficha(p, { tienda, productos, guias }), descripcion: `“${p.verso}” ${p.cita}. ${p.detalle}`,
  datos: { '@context': 'https://schema.org', '@type': 'Product', name: p.nombre, sku: p.id, description: p.detalle, image: `${dominio}/og/${p.id}.jpg`, material: p.material, offers: { '@type': 'Offer', price: p.precio, priceCurrency: 'MXN', url: `${dominio}/p/${p.id}`, availability: `https://schema.org/${p.agotado ? 'OutOfStock' : 'InStock'}` } },
});
if (personaliza?.activo) pagina('/disena', { titulo: 'Diseña tu playera', descripcion: 'Crea tu playera, sudadera, gorra o bolsa: elige color, sube tus fotos y agrega versículos y símbolos.', imagen: 'disena', vista: '<div class="estudio"><h1 class="oculto">Diseña tu playera</h1></div>' });
for (const [r, t] of [['envios', 'Envíos y cambios'], ['tallas', 'Guía de tallas'], ['privacidad', 'Aviso de privacidad']]) pagina('/' + r, { titulo: t, descripcion: `${t} de ${tienda.nombre}.` });
for (const [r, t] of [['favoritos', 'Favoritos'], ['pagar', 'Pago'], ['gracias', 'Tu pedido'], ['404', 'No encontramos esta página']]) pagina('/' + r, { titulo: t, descripcion: t, indexar: false });
writeFileSync(join(publico, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${mapa.map((u) => `<url><loc>${e(u)}</loc></url>`).join('')}</urlset>\n`);
writeFileSync(join(publico, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${dominio}/sitemap.xml\n`);

// ---------- Función de cobro ----------
const funciones = { pagar: 60_000, diseno: 4_400_000 }; // tamaño máximo de lo que recibe cada una
for (const [nombre, tope] of Object.entries(funciones)) {
  const fn = join(salida, `functions/api/${nombre}.func`); mkdirSync(fn, { recursive: true });
  await build({ stdin: { resolveDir: aqui, contents: `import * as f from './api/${nombre}.js';
export default async function (req, res) {
  const metodo = f[req.method]; if (!metodo) { res.statusCode = 405; return res.end(); }
  const partes = []; let peso = 0; for await (const p of req) { peso += p.length; if (peso > ${tope}) { res.statusCode = 413; return res.end(); } partes.push(p); }
  const anfitrion = req.headers['x-forwarded-host'] || req.headers.host;
  const r = await metodo(new Request('https://' + anfitrion + req.url, { method: req.method, headers: { 'content-type': req.headers['content-type'] || '' }, body: partes.length ? Buffer.concat(partes) : undefined }));
  res.statusCode = r.status; r.headers.forEach((v, k) => res.setHeader(k, v)); res.end(Buffer.from(await r.arrayBuffer()));
}` }, bundle: true, platform: 'node', format: 'esm', target: 'node22', outfile: join(fn, 'index.mjs'), logLevel: 'error', banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" } });
  writeFileSync(join(fn, 'package.json'), '{"type":"module"}');
  writeFileSync(join(fn, '.vc-config.json'), JSON.stringify({ runtime: 'nodejs22.x', handler: 'index.mjs', launcherType: 'Nodejs', shouldAddHelpers: false, maxDuration: 20 }));
}

const csp = "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
writeFileSync(join(salida, 'config.json'), JSON.stringify({
  version: 3, overrides,
  routes: [
    { src: '/(.*)', headers: { 'content-security-policy': csp, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' }, continue: true },
    { src: '/fuentes/(.*)', headers: { 'cache-control': 'public, max-age=31536000, immutable' }, continue: true },
    { src: '/(img|og)/(.*)', headers: { 'cache-control': 'public, max-age=86400, stale-while-revalidate=604800' }, continue: true },
    { src: '/(.+)/', status: 308, headers: { location: '/$1' } },
    { handle: 'filesystem' },
    { src: '/(.*)', status: 404, dest: '/404' },
  ],
}, null, 1));
console.log(`Listo: ${mapa.length} páginas, ${readdirSync(join(publico, 'img')).length} imágenes WebP`);
