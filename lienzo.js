// Motor del estudio: capas, medidas, dibujo de alta resolución y prenda en WebGL.
import { SIMBOLOS, dibujarSimbolo } from './simbolos.js';
export const U = 1000; // ancho del área de impresión en unidades internas
export const FUENTES = [['Marcellus', 'marcellus'], ['Cinzel', 'cinzel'], ['Playfair', 'playfair'], ['Abril', 'abril'], ['Montserrat', 'montserrat'], ['Bebas', 'bebas'], ['Anton', 'anton'], ['Righteous', 'righteous'], ['Gótica', 'gotica'], ['Vibes', 'great-vibes'], ['Dancing', 'dancing'], ['Pacífico', 'pacifico'], ['Caveat', 'caveat'], ['Marcador', 'marcador']];
const listas = new Map();
export function cargarFuente(f) {
  if (!listas.has(f)) listas.set(f, (async () => { const a = FUENTES.find((x) => x[0] === f) ?? FUENTES[0], c = new FontFace('D-' + f, `url(/fuentes/${a[1]}.woff2)`); await c.load(); document.fonts.add(c); medidas.clear(); })().catch(() => {}));
  return listas.get(f);
}
export const imagenes = new Map(); // id -> { lienzo, w, h, blob }
const medidas = new Map(), tratadas = new Map(), regla = document.createElement('canvas').getContext('2d');

/* ---------- Texto ---------- */
export function componer(c) {
  const k = [c.texto, c.fuente, c.curva, c.espacio, c.alto, c.alin, c.mayus].join('|'); let m = medidas.get(k); if (m) return m;
  const fuente = `100px "D-${c.fuente}", serif`, esp = c.espacio || 0, G = []; regla.font = fuente;
  const lineas = (c.mayus ? c.texto.toLocaleUpperCase('es') : c.texto).split('\n'), ancho = (l) => { const L = [...l]; return regla.measureText(l).width + esp * Math.max(0, L.length - 1); };
  const W = Math.max(20, ...lineas.map(ancho)), salto = 100 * (c.alto || 1.15); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const punto = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  const curva = (c.curva || 0) / 100;
  if (Math.abs(curva) > .02) {
    const s = Math.sign(curva), th = Math.abs(curva) * 5.6, R = Math.max(W / th, 45);
    lineas.forEach((l, i) => { const r = s > 0 ? R + (lineas.length - 1 - i) * salto : R + i * salto; let u = -ancho(l) / 2; const L = [...l];
      L.forEach((ch, j) => { const a = regla.measureText(ch).width, b = regla.measureText(L.slice(0, j + 1).join('')).width - regla.measureText(L.slice(0, j).join('')).width; const f = (u + b / 2) / r; u += b + esp; const x = r * Math.sin(f), y = -s * r * Math.cos(f); G.push([ch, x, y, s * f, a]);
        for (const [px, py] of [[-a / 2, -78], [a / 2, -78], [-a / 2, 24], [a / 2, 24]]) punto(x + px * Math.cos(s * f) - py * Math.sin(s * f), y + px * Math.sin(s * f) + py * Math.cos(s * f)); }); });
  } else lineas.forEach((l, i) => { const w = ancho(l), y = i * salto; let x = c.alin === 'izq' ? -W / 2 : c.alin === 'der' ? W / 2 - w : -w / 2; punto(-W / 2, y - 80); punto(W / 2, y + 24);
    if (!esp) G.push([l, x + w / 2, y, 0, w]); else { const L = [...l]; L.forEach((ch, j) => { const b = regla.measureText(L.slice(0, j + 1).join('')).width - regla.measureText(L.slice(0, j).join('')).width; G.push([ch, x + b / 2, y, 0, b]); x += b + esp; }); } });
  if (x0 > x1) { x0 = y0 = -10; x1 = y1 = 10; }
  m = { G, fuente, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; if (medidas.size > 300) medidas.clear(); medidas.set(k, m); return m;
}

/* ---------- Imágenes: quitar fondo, filtros y formas ---------- */
export function tratar(c, max = 1200) {
  const im = imagenes.get(c.img); if (!im) return null; const k = [c.img, c.quita || 0, c.filtro || '', c.filtro === 'tinta' ? c.color : '', c.brillo || 0, c.contraste || 0, max].join('|');
  if (tratadas.has(k)) return tratadas.get(k);
  const e = Math.min(1, max / Math.max(im.w, im.h)), w = Math.max(1, Math.round(im.w * e)), h = Math.max(1, Math.round(im.h * e)), l = document.createElement('canvas'); l.width = w; l.height = h;
  const x = l.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im.lienzo, 0, 0, w, h);
  if (c.quita || c.filtro || c.brillo || c.contraste) {
    const D = x.getImageData(0, 0, w, h), d = D.data;
    if (c.quita) { // inunda desde las orillas todo lo que se parezca al color del borde
      const tol = (12 + c.quita * 1.7) ** 2, v = new Uint8Array(w * h), pila = [], R = []; let r = 0, g = 0, b = 0;
      for (let i = 0; i < w; i += 3) R.push(i, (h - 1) * w + i); for (let j = 0; j < h; j += 3) R.push(j * w, j * w + w - 1);
      const med = [0, 1, 2].map((q) => { const A = R.map((i) => d[i * 4 + q]).sort((a, z) => a - z); return A[A.length >> 1]; }); [r, g, b] = med;
      const cerca = (i) => { const o = i * 4; return d[o + 3] < 20 || (d[o] - r) ** 2 + (d[o + 1] - g) ** 2 + (d[o + 2] - b) ** 2 < tol; };
      for (const i of R) if (!v[i] && cerca(i)) { v[i] = 1; pila.push(i); }
      while (pila.length) { const i = pila.pop(), q = i % w; for (const j of [q ? i - 1 : -1, q < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < v.length && !v[j] && cerca(j)) { v[j] = 1; pila.push(j); } }
      for (let i = 0; i < v.length; i++) if (v[i]) d[i * 4 + 3] = 0; else { const q = i % w; let n = 0; if (q && v[i - 1]) n++; if (q < w - 1 && v[i + 1]) n++; if (i >= w && v[i - w]) n++; if (i + w < v.length && v[i + w]) n++; if (n) d[i * 4 + 3] *= 1 - n * .22; }
    }
    const t = c.filtro === 'tinta' ? rgb(c.color).map((q) => q * 255) : null, co = 1 + (c.contraste || 0) / 100, br = (c.brillo || 0) * 1.2;
    for (let o = 0; o < d.length; o += 4) {
      if (!d[o + 3]) continue; if (co !== 1 || br) for (let q = 0; q < 3; q++) d[o + q] = (d[o + q] - 128) * co + 128 + br;
      if (c.filtro) { const L = d[o] * .3 + d[o + 1] * .59 + d[o + 2] * .11; if (c.filtro === 'bn') d[o] = d[o + 1] = d[o + 2] = L; else if (c.filtro === 'sepia') { d[o] = L * 1.07 + 18; d[o + 1] = L * .93 + 8; d[o + 2] = L * .72; } else if (t) { d[o + 3] *= Math.min(1, Math.max(0, (215 - L) / 120)); d[o] = t[0]; d[o + 1] = t[1]; d[o + 2] = t[2]; } }
    }
    x.putImageData(D, 0, 0);
  }
  if (tratadas.size > 24) tratadas.delete(tratadas.keys().next().value); tratadas.set(k, l); return l;
}
const FORMAS = { circulo: (x, w, h) => x.ellipse(0, 0, Math.min(w, h) / 2, Math.min(w, h) / 2, 0, 0, 7), redonda: (x, w, h) => x.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * .12), arco: (x, w, h) => { const a = Math.min(w, h * .72), r = a / 2; x.moveTo(-r, h / 2); x.lineTo(-r, -h / 2 + r); x.arc(0, -h / 2 + r, r, Math.PI, 0); x.lineTo(r, h / 2); x.closePath(); }, corazon: (x, w, h) => { const s = Math.min(w, h) / 100; x.moveTo(0, 42 * s); x.bezierCurveTo(-34 * s, 18 * s, -50 * s, 0, -50 * s, -18 * s); x.bezierCurveTo(-50 * s, -50 * s, -10 * s, -54 * s, 0, -27 * s); x.bezierCurveTo(10 * s, -54 * s, 50 * s, -50 * s, 50 * s, -18 * s); x.bezierCurveTo(50 * s, 0, 34 * s, 18 * s, 0, 42 * s); } };

export function medir(c) { // tamaño natural, antes de escala
  if (c.t === 'txt') { const m = componer(c); return { w: m.w, h: m.h }; }
  if (c.t === 'sim') return { w: 100, h: c.id2 === 'linea' ? 30 : 100 };
  const i = imagenes.get(c.img); if (!i) return { w: 100, h: 100 }; const e = 400 / Math.max(i.w, i.h), w = i.w * e, h = i.h * e;
  if (c.forma === 'circulo' || c.forma === 'corazon') { const m = Math.min(w, h); return { w: m, h: m }; } if (c.forma === 'arco') return { w: Math.min(w, h * .72), h }; return { w, h };
}
export function dibujarCapa(x, c, max) {
  if (c.oculta) return; x.save(); x.translate(c.x, c.y); x.rotate(c.r || 0); x.scale(c.s * (c.fx ? -1 : 1), c.s); x.globalAlpha = c.o ?? 1;
  if (c.t === 'txt') {
    const m = componer(c); x.font = m.fuente; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.lineJoin = 'round'; x.translate(-m.cx, -m.cy);
    for (const paso of [c.borde ? 'b' : '', 'r']) if (paso) for (const [ch, gx, gy, a] of m.G) { x.save(); x.translate(gx, gy); if (a) x.rotate(a); if (paso === 'b') { x.lineWidth = c.borde * 2; x.strokeStyle = c.colorBorde || '#fff'; x.strokeText(ch, 0, 0); } else { x.fillStyle = c.color; x.fillText(ch, 0, 0); } x.restore(); }
  } else if (c.t === 'sim') { x.translate(-50, -50); dibujarSimbolo(x, c.id2, c.color); }
  else { const l = tratar(c, max), i = imagenes.get(c.img); if (l) { const e = 400 / Math.max(i.w, i.h), w = i.w * e, h = i.h * e; if (FORMAS[c.forma]) { x.beginPath(); FORMAS[c.forma](x, w, h); x.clip(); } x.imageSmoothingQuality = 'high'; x.drawImage(l, -w / 2, -h / 2, w, h); } }
  x.restore();
}
export function dibujarLado(capas, cm, ancho, max = 1200, lienzo = document.createElement('canvas')) {
  lienzo.vacio = !capas.some((c) => !c.oculta); lienzo.width = ancho; lienzo.height = Math.round((ancho * cm[1]) / cm[0]); const x = lienzo.getContext('2d'); x.scale(ancho / U, ancho / U); for (const c of capas) dibujarCapa(x, c, max); return lienzo;
}
/* Toda la prenda es lienzo. Las medidas siguen en unidades del pecho (0 a 1000), y pueden salirse hacia mangas, hombros o bajo */
export function zonaDe(l) { const a = l.area, z = l.zona ?? a, e = U / a[2]; return { x: (z[0] - a[0]) * e, y: (z[1] - a[1]) * 1.25 * e, w: z[2] * e, h: z[3] * 1.25 * e }; }
export function dibujarMarco(capas, m, ancho, max, lienzo = document.createElement('canvas')) {
  lienzo.vacio = !capas.some((c) => !c.oculta); lienzo.width = ancho; lienzo.height = Math.max(1, Math.round((ancho * m.h) / m.w)); const x = lienzo.getContext('2d'), k = ancho / m.w; x.scale(k, k); x.translate(-m.x, -m.y); for (const c of capas) dibujarCapa(x, c, max); return lienzo;
}
export function dibujarPrenda(capas, l, ancho, max, lienzo) {
  const k = dibujarMarco(capas, zonaDe(l), ancho, max, lienzo); if (!l.hueco || k.vacio) return k;
  const z = l.zona ?? l.area, x = k.getContext('2d'); x.setTransform(k.width / z[2] / 1000, 0, 0, k.height / z[3] / 1000, (-z[0] / z[2]) * k.width, (-z[1] / z[3]) * k.height); x.globalCompositeOperation = 'destination-out'; x.fill(new Path2D(l.hueco)); return k; // el interior del cuello no lleva dibujo
}
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const luz = (h) => { const [r, g, b] = rgb(h); return r * .3 + g * .59 + b * .11; };

/* ---------- Prenda sin WebGL: mismo resultado, calculado por pixel ---------- */
const fotos = new Map();
const fotoBase = (n) => { if (!fotos.has(n)) fotos.set(n, new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { fotos.delete(n); mal(new Error('base')); }; i.src = `/img/base-${n}.webp`; })); return fotos.get(n); };
export function crearPrenda2D(lienzo) {
  const teñidas = new Map(), nuevo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  return { base: fotoBase, async pintar(lado, color, diseno, w, h) {
    const im = await fotoBase(lado.base), W = Math.min(1000, w), Hh = Math.round(W * 1.25), k = [lado.base, color, W].join(); let t = teñidas.get(k);
    if (!t) { const c = nuevo(W, Hh), g = nuevo(W, Hh), x = c.getContext('2d', { willReadFrequently: true }), y = g.getContext('2d'); x.drawImage(im, 0, 0, W, Hh); const D = x.getImageData(0, 0, W, Hh), G = new ImageData(W, Hh), C = rgb(color), m = (1 - (C[0] + C[1] + C[2]) / 3) * .07;
      for (let i = 0; i < D.data.length; i += 4) { if (!D.data[i + 3]) continue; const S = (D.data[i] / 255) * 1.25, b = m * Math.min(1, Math.max(0, S - .62)); for (let q = 0; q < 3; q++) { const v = S < 1 ? C[q] * S : 1 - (1 - C[q]) * (1 - (S - 1) * .9); D.data[i + q] = (v + b) * 255; G.data[i + q] = Math.min(1, .2 + S * .8) * 255; } G.data[i + 3] = D.data[i + 3]; }
      x.putImageData(D, 0, 0); y.putImageData(G, 0, 0); t = { c, g }; if (teñidas.size > 6) teñidas.clear(); teñidas.set(k, t); }
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } const x = lienzo.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(t.c, 0, 0, w, h); if (diseno.vacio) return;
    const a = lado.zona ?? lado.area, d = nuevo(diseno.width, diseno.height), z = d.getContext('2d');
    z.drawImage(t.g, a[0] * W, a[1] * Hh, a[2] * W, a[3] * Hh, 0, 0, d.width, d.height); z.globalCompositeOperation = 'multiply'; z.drawImage(diseno, 0, 0); z.globalCompositeOperation = 'destination-in'; z.drawImage(diseno, 0, 0);
    x.drawImage(d, a[0] * w, a[1] * h, a[2] * w, a[3] * h);
  } };
}

/* ---------- Prenda en WebGL ---------- */
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D B,D;uniform vec3 C;uniform vec4 A;uniform float K;
float s(vec2 u){return texture2D(B,u).r*1.25;}
void main(){vec2 u=vec2(v.x,1.-v.y);vec4 b=texture2D(B,u);float a=b.a,S=b.r*1.25;
vec3 c=S<1.?C*S:1.-(1.-C)*(1.-(S-1.)*.9);c+=(1.-dot(C,vec3(.333)))*clamp(S-.62,0.,1.)*.07;
vec2 e=vec2(.006,.0048);vec2 g=vec2(s(u+vec2(e.x,0.))-s(u-vec2(e.x,0.)),s(u+vec2(0.,e.y))-s(u-vec2(0.,e.y)));
vec2 q=(u-A.xy+g*.0062)/A.zw;
if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 d=texture2D(D,q)*K;float m=mix(1.,S,.8);d.rgb*=min(m,1.06);c=d.rgb+c*(1.-d.a);}
gl_FragColor=vec4(c*a,a);}`;
export function crearPrenda(lienzo) {
  const gl = lienzo.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) return crearPrenda2D(lienzo);
  const p = gl.createProgram(); for (const [t, f] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(t); gl.shaderSource(s, f); gl.compileShader(s); gl.attachShader(p, s); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; } gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(p, n), U_ = { B: u('B'), D: u('D'), C: u('C'), A: u('A'), K: u('K') }; gl.uniform1i(U_.B, 0); gl.uniform1i(U_.D, 1);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; };
  const bases = new Map(), dis = tex();
  const base = (n) => { if (!bases.has(n)) bases.set(n, new Promise((ok, mal) => { const i = new Image(); i.onload = () => { const t = tex(); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); ok(t); }; i.onerror = () => { bases.delete(n); mal(new Error('base')); }; i.src = `/img/base-${n}.webp`; })); return bases.get(n); };
  return {
    base, soltar: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
    async pintar(lado, color, diseno, w, h) {
      const t = await base(lado.base); if (gl.isContextLost()) return false; if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; } gl.viewport(0, 0, w, h);
      // Un lienzo vacío no se sube: hay navegadores que lo ignoran y dejan pintado el diseño anterior
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, dis); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); if (diseno.vacio) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, diseno); gl.uniform1f(U_.K, diseno.vacio ? 0 : 1);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform3fv(U_.C, rgb(color)); gl.uniform4fv(U_.A, lado.zona ?? lado.area); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/* ---------- Guardado en el equipo del cliente ---------- */
const memoria = new Map(); let bd;
const abrir = () => (bd ??= new Promise((ok) => { try { const r = indexedDB.open('firmamento-disena', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } }));
const op = async (modo, f) => { const d = await abrir(); if (!d) return; return new Promise((ok) => { try { const t = d.transaction('kv', modo), r = f(t.objectStore('kv')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ok(); } catch { ok(); } }); };
export const poner = (k, v) => { memoria.set(k, v); return op('readwrite', (s) => s.put(v, k)); };
export const traer = async (k) => memoria.get(k) ?? op('readonly', (s) => s.get(k));
export async function registrarImagen(blob, id) {
  let m; try { m = await createImageBitmap(blob, { imageOrientation: 'from-image' }); } catch { m = await new Promise((ok, mal) => { const i = new Image(), u = URL.createObjectURL(blob); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); mal(new Error('formato')); }; i.src = u; }); }
  let w = m.width || 1000, h = m.height || 1000; const e = Math.min(1, 3000 / Math.max(w, h)); w = Math.round(w * e); h = Math.round(h * e);
  const l = document.createElement('canvas'); l.width = w; l.height = h; const x = l.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, w, h); m.close?.(); imagenes.set(id, { lienzo: l, w, h }); return id;
}
