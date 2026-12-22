// Estudio para personalizar prendas: imágenes, textos, versículos y símbolos por capas.
import { e, ico, pesos, tallero } from './piezas.js';
import { SIMBOLOS, dibujarSimbolo } from './simbolos.js';
import { U, FUENTES, cargarFuente, imagenes, medir, dibujarCapa, dibujarLado, dibujarMarco, dibujarPrenda, zonaDe, crearPrenda, crearPrenda2D, luz, poner, traer, registrarImagen, tratar } from './lienzo.js';

const VERSOS = [['Esfuérzate y sé valiente', 'Josué 1:6', 'corona montes ancla'], ['Todo lo puedo en Cristo que me fortalece', 'Filipenses 4:13', 'alas montes llama'], ['Jehová es mi pastor; nada me faltará', 'Salmo 23:1', 'olivo laurel espiga'], ['Levantarán las alas como águilas', 'Isaías 40:31', 'alas montes nube'], ['Yo soy la luz del mundo', 'Juan 8:12', 'amanecer estrella cruzluz'], ['Yo y mi casa serviremos á Jehová', 'Josué 24:15', 'biblia olivo corazon'], ['Dios es amor', '1 Juan 4:8', 'corazon cruz paloma'], ['Grande es tu fidelidad', 'Lamentaciones 3:23', 'amanecer ancla espiga'], ['El gozo de Jehová es vuestra fortaleza', 'Nehemías 8:10', 'corona llama laurel'], ['Estad quietos, y conoced que yo soy Dios', 'Salmo 46:10', 'montes nube olivo'], ['Levántate, resplandece', 'Isaías 60:1', 'amanecer estrella llama'], ['No temas, que yo soy contigo', 'Isaías 41:10', 'ancla alas cruz'], ['Jehová es mi luz y mi salvación', 'Salmo 27:1', 'cruzluz llama estrella'], ['Yo soy el camino, y la verdad, y la vida', 'Juan 14:6', 'cruz cruzluz biblia'], ['Sea la luz', 'Génesis 1:3', 'amanecer estrella gloria'], ['Consumado es', 'Juan 19:30', 'espinas cruz cruzluz']];
const TINTAS = ['#ffffff', '#17181b', '#17389a', '#a9cbea', '#c9962f', '#f3cf7a', '#a11a2c', '#f08a5d', '#e6a7b7', '#1d4633', '#7fb7a4', '#b7aedd'];
const PESTANAS = [['prenda', 'Prenda', 'prenda'], ['imagen', 'Imagen', 'imagen'], ['texto', 'Texto', 'texto'], ['verso', 'Versos', 'libro'], ['simbolo', 'Símbolos', 'estrella'], ['plantilla', 'Ideas', 'chispa'], ['capas', 'Capas', 'capas']];
const DIBUJOS = { prenda: 'M8 4 3 7l2 5 2.5-1V20h9v-9l2.5 1 2-5-5-3c-.8 1.5-2 2.2-4 2.2S8.8 5.5 8 4z', imagen: 'M4 5h16v14H4zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 9.5h.01', texto: 'M5 7V5h14v2M12 5v14M9 19h6', libro: 'M12 6.5C10 5 7 4.6 4 5.2V18c3-.6 6-.2 8 1.3 2-1.5 5-1.9 8-1.3V5.2c-3-.6-6-.2-8 1.3zM12 6.5V19', chispa: 'M12 3v5M12 16v5M3 12h5M16 12h5M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18', capas: 'm12 4 9 4.5-9 4.5-9-4.5zM3 12.5 12 17l9-4.5M3 16.5 12 21l9-4.5', deshacer: 'M8 5 4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11h-3', rehacer: 'm16 5 4 4-4 4M20 9H10a5.5 5.5 0 0 0 0 11h3', bajar: 'M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14', lupa: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 20.5 20.5M10.5 7.5v6M7.5 10.5h6', ojo: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', candado: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', copiar: 'M8 8h12v12H8zM16 8V4H4v12h4', borrar: 'M5 7h14M9.5 7V4h5v3M7 7l1 13h8l1-13', girar: 'M19 12a7 7 0 1 1-2.5-5.4M17 3v4h-4', crecer: 'M14 20h6v-6M20 20 4 4M10 4H4v6', arriba: 'm6 14 6-6 6 6', abajo: 'm6 10 6 6 6-6', centro: 'M12 3v18M6 8h12v8H6z', espejo: 'M12 3v18M9 7 3 17h6zM15 7l6 10h-6z' };
Object.assign(DIBUJOS, { cruz: 'M6.5 6.5l11 11M17.5 6.5l-11 11', color: 'M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11zM9 15a3 3 0 0 0 3 3', curva: 'M3.5 17a8.5 8.5 0 0 1 17 0M7 9.5 5.6 7.6M12 7.5V5M17 9.5l1.4-1.9', borde: 'M7 20 11 5h2l4 15M8.6 14.5h6.8', espacio: 'M4 5v14M20 5v14M8 12h8M10 9.5 7.5 12l2.5 2.5M14 9.5l2.5 2.5-2.5 2.5', letra: 'M3.5 18 8 6h1l4.5 12M5.3 14h6.4M20.5 11v7M20.5 14.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', forma: 'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M12 4v16', efecto: 'M12 4a8 8 0 1 0 0 16zM12 4a8 8 0 0 1 0 16', fondo: 'M4 4h6v6H4zM14 14h6v6h-6zM14 4h6v6M10 20H4v-6', ajuste: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', listo: 'm5 12.5 4.5 4.5L19 7.5', izq: 'm14.5 5-7 7 7 7' });
// En celular, cada herramienta abre solo sus propios controles
const HERRAMIENTAS = { txt: [['escribir', 'Texto', 'texto'], ['letra', 'Letra', 'letra'], ['color', 'Color', 'color'], ['acomoda', 'Acomodar', 'centro'], ['curva', 'Curva', 'curva'], ['borde', 'Contorno', 'borde'], ['espacio', 'Espacio', 'espacio']], sim: [['color', 'Color', 'color'], ['acomoda', 'Acomodar', 'centro']], img: [['forma', 'Forma', 'forma'], ['efecto', 'Efecto', 'efecto'], ['fondo', 'Fondo', 'fondo'], ['ajuste', 'Ajustes', 'ajuste'], ['acomoda', 'Acomodar', 'centro']] };
const d = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${DIBUJOS[n]}"/></svg>`;
const nid = () => Math.random().toString(36).slice(2, 9);
const copia = (o) => JSON.parse(JSON.stringify(o));

export async function montar(V, { personaliza, guias: medidas = {}, tienda, avisar, agregar, quieto, editar }) {
  const { prendas, colores } = personaliza;
  const vacio = () => ({ prenda: prendas[0].id, color: '#17389a', nombreColor: 'Cobalto', lados: { frente: [], espalda: [] } });
  const clave = editar ? 'edita:' + editar : 'borrador'; // editar uno guardado no toca el borrador
  let doc = (await traer(clave)) || (editar && (await traer('dis:' + editar))) || vacio(); doc = copia(doc);
  if (!prendas.some((p) => p.id === doc.prenda)) doc = vacio();
  let lado = 'frente', sel = null, pestana = 'prenda', viva = true, historia = [JSON.stringify(doc)], paso = 0, sucio = true, guias = [], tDibujo = 0;
  const P = () => prendas.find((p) => p.id === doc.prenda), L = () => P().lados.find((l) => l.id === lado) ?? P().lados[0], capas = () => (doc.lados[lado] ??= []), H = () => (U * L().cm[1]) / L().cm[0], Z = () => zonaDe(L()), enZona = (c) => { const z = Z(); c.x = Math.min(z.x + z.w, Math.max(z.x, c.x)); c.y = Math.min(z.y + z.h, Math.max(z.y, c.y)); return c; };
  const capa = () => capas().find((c) => c.id === sel), $ = (s) => V.querySelector(s), $$ = (s) => [...V.querySelectorAll(s)];
  const tinta = () => (luz(doc.color) < .5 ? '#ffffff' : '#17389a');

  const celular = matchMedia('(max-width:640px),(max-width:1000px) and (min-height:501px)'), movil = () => celular.matches; let hoja = false, grupo = '', alturaHoja = 0;
  V.innerHTML = `<div class="estudio"><h1 class="oculto">Diseña tu playera</h1>
    <div class="tope"><a href="/" aria-label="Salir del estudio">${d('izq')}</a><button data-m="deshacer" aria-label="Deshacer">${d('deshacer')}</button><button data-m="rehacer" aria-label="Rehacer">${d('rehacer')}</button></div>
    <section class="mesa" aria-label="Tu prenda"><div class="barra-mesa"><div class="lados" id="lados" role="group" aria-label="Lado de la prenda"></div><div class="mandos"><button data-m="deshacer" aria-label="Deshacer">${d('deshacer')}</button><button data-m="rehacer" aria-label="Rehacer">${d('rehacer')}</button><button data-m="lupa" aria-label="Acercar" aria-pressed="false">${d('lupa')}</button><button data-a="capas" class="solo-movil" aria-label="Ver capas">${d('capas')}</button><button data-m="descargar" aria-label="Descargar vista previa">${d('bajar')}</button></div></div>
      <div class="escena" id="escena"><canvas id="prenda3" aria-label="Vista previa de tu diseño" role="img"></canvas><div class="area" id="area"><i class="gv"></i><i class="gh"></i></div><div class="caja" id="caja" hidden><button class="tirador tl" data-t="borrar" aria-label="Borrar">${d('cruz')}</button><button class="tirador tr" data-t="girar" aria-label="Girar">${d('girar')}</button><button class="tirador bl" data-t="copiar" aria-label="Duplicar">${d('copiar')}</button><button class="tirador br" data-t="crecer" aria-label="Cambiar tamaño">${d('crecer')}</button></div><div class="invita" id="invita"><p>${matchMedia('(pointer:coarse)').matches ? 'Sube una imagen' : 'Arrastra una imagen aquí'} o elige una idea para empezar</p><button data-a="archivo">${d('imagen')}Subir imagen</button><button data-a="ideas">${d('chispa')}Ver ideas</button></div></div>
      <p class="medida" id="medida" role="status"></p></section>
    <aside class="taller"><div class="pestanas" role="tablist">${PESTANAS.map(([k, t, i]) => `<button role="tab" data-p="${k}" aria-selected="${k === pestana}">${i === 'estrella' ? ico('estrella', 'lleno') : d(i)}<span>${t}</span></button>`).join('')}</div><div class="herramientas" id="herramientas" role="toolbar" aria-label="Editar elemento" hidden></div><button class="asa" id="asa" aria-label="Cerrar panel"></button><div class="panel" id="panel" role="tabpanel"></div>
      <div class="cierre"><div><b id="precio"></b><small id="detalle-precio"></small></div><button class="boton" id="terminar">Elegir talla</button></div></aside>
    <input type="file" id="archivo" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/heic,image/avif,image/gif" multiple hidden><dialog id="revisar" class="cajon" aria-label="Revisa tu diseño"></dialog></div>`;
  const est = $('.estudio'), mesa = $('.mesa'), escena = $('#escena'), caja = $('#caja'), tela = document.createElement('canvas');
  // Si el teléfono retira la memoria gráfica, se cambia a la versión sin ella para que la prenda nunca se quede congelada
  let lienzo = $('#prenda3'), gl = crearPrenda(lienzo) ?? sinGrafica();
  function sinGrafica() { const n = lienzo.cloneNode(); lienzo.replaceWith(n); lienzo = n; return crearPrenda2D(n); }
  const vigilar = lienzo; vigilar.addEventListener('webglcontextlost', () => { if (viva && lienzo === vigilar) { gl = sinGrafica(); pedir(); } });

  /* ---------- Dibujo ---------- */
  let pidiendo = 0;
  const pedir = () => { sucio = true; if (!pidiendo && viva) pidiendo = requestAnimationFrame(cuadro); };
  async function cuadro() {
    pidiendo = 0; if (!viva || !sucio) return; sucio = false; const r = escena.getBoundingClientRect(); if (!r.width) return;
    const con = gl, base = L().base; try { await con.base(base); } catch { return avisar('No se pudo cargar la prenda. Revisa tu conexión.'); }
    if (!viva || gl !== con || base !== L().base) return pedir(); // cambió mientras cargaba
    const k = Math.min(2, devicePixelRatio || 1), w = Math.round(Math.min(1400, r.width * k)), h = Math.round(w * 1.25); dibujarPrenda(capas(), L(), Math.round(Math.min(1700, Math.max(700, (L().zona ?? L().area)[2] * w * 1.25))), 1100, tela);
    if ((await con.pintar(L(), doc.color, tela, w, h)) === false && gl === con) { gl = sinGrafica(); return pedir(); }
    colocar();
  }
  const px = () => { const r = escena.getBoundingClientRect(), a = L().area; return { r, x: a[0] * r.width, y: a[1] * r.height, k: (a[2] * r.width) / U }; };
  function colocar() {
    const { r, x, y, k } = px(), A = $('#area'), z = Z(); A.style.cssText = `left:${x + z.x * k}px;top:${y + z.y * k}px;width:${z.w * k}px;height:${z.h * k}px;--gx:${((U / 2 - z.x) / z.w) * 100}%;--gy:${((H() / 2 - z.y) / z.h) * 100}%`; A.classList.toggle('v', guias.includes('v')); A.classList.toggle('h', guias.includes('h'));
    $('#invita').hidden = capas().length > 0; const c = capa(); caja.hidden = !c || c.oculta; escena.classList.toggle('elegida', !!c);
    if (c) { const m = medir(c), w = Math.max(26, m.w * c.s * k), h = Math.max(26, m.h * c.s * k); caja.style.cssText = `width:${w}px;height:${h}px;transform:translate(${x + c.x * k - w / 2}px,${y + c.y * k - h / 2}px) rotate(${c.r || 0}rad)`; caja.classList.toggle('fija', !!c.bloq); caja.classList.toggle('chica', Math.min(w, h) < 58);
      const cm = L().cm[0] / U, an = m.w * c.s * cm, al = m.h * c.s * cm; let t = `${an.toFixed(1)} × ${al.toFixed(1)} cm`; if (c.t === 'img') { const i = imagenes.get(c.img); if (i) { const dpi = Math.max(i.w, i.h) / ((400 * c.s * cm) / 2.54); if (dpi < 110) t += '. La imagen es chica para este tamaño y puede verse borrosa.'; } } else if (fuera(c)) t += '. Lo que sale de la prenda no se imprime.'; $('#medida').textContent = t; alcance(r, x + c.x * k, y + c.y * k, w, h, c.r || 0); }
    else $('#medida').textContent = capas().length && !movil() ? 'Toca un elemento para editarlo.' : '';
  }
  // si el elemento es más grande que la pantalla, sus botones se quedan a la vista
  function alcance(r, cx, cy, w, h, a) {
    const m = mesa.getBoundingClientRect(), mv = movil(), I = m.left + 26, D2 = m.right - (mv && !hoja ? 80 : 26), S = m.top + (mv ? 84 : 84), B = m.bottom - (mv ? (hoja ? 34 : 98) + $('#medida').offsetHeight : 56), co = Math.cos(a), se = Math.sin(a);
    for (const [q, i, j] of [['.tl', -1, -1], ['.tr', 1, -1], ['.bl', -1, 1], ['.br', 1, 1]]) { const X = r.left + cx + (i * w * co - j * h * se) / 2, Y = r.top + cy + (i * w * se + j * h * co) / 2, dx = Math.min(D2, Math.max(I, X)) - X, dy = Math.min(B, Math.max(S, Y)) - Y; $(q).style.translate = w > 110 && h > 110 ? `${dx * co + dy * se}px ${dy * co - dx * se}px` : ''; }
  }
  // al escribir, el texto no crece más allá del pecho, o del ancho que ya tenía
  const caber = (c, tope = 0) => { if (c?.t !== 'txt') return; const m = medir(c), k = Math.min(1, Math.max(U * .97, tope) / (m.w * c.s), (Z().h * .97) / (m.h * c.s)); if (k < 1) c.s *= k; };
  const fuera = (c) => { const m = medir(c), a = c.r || 0, w = (Math.abs(m.w * Math.cos(a)) + Math.abs(m.h * Math.sin(a))) * c.s / 2, h = (Math.abs(m.w * Math.sin(a)) + Math.abs(m.h * Math.cos(a))) * c.s / 2; const z = Z(); return c.x - w < z.x - 12 || c.x + w > z.x + z.w + 12 || c.y - h < z.y - 12 || c.y + h > z.y + z.h + 12; };
  const guardarYa = () => poner(clave, copia(doc));
  function anotar() { const s = JSON.stringify(doc); if (s === historia[paso]) return; historia = [...historia.slice(Math.max(0, paso - 60), paso + 1), s]; paso = historia.length - 1; clearTimeout(tDibujo); tDibujo = setTimeout(guardarYa, 300); mandos(); }
  const mandos = () => { $$('[data-m=deshacer]').forEach((b) => (b.disabled = paso === 0)); $$('[data-m=rehacer]').forEach((b) => (b.disabled = paso === historia.length - 1)); precio(); };
  function saltar(n) { if (!historia[paso + n]) return; paso += n; doc = JSON.parse(historia[paso]); if (!capa()) sel = null; todo(); clearTimeout(tDibujo); tDibujo = setTimeout(guardarYa, 300); }
  /* ---------- Vista: prenda completa, acercamiento libre o el elemento que se edita ---------- */
  let vista = null, altoEntero = 0; // vista = { h: alto en px, fx, fy: punto de la prenda al centro }
  const aUnidades = (fx, fy) => { const a = L().area; return { x: ((fx - a[0]) / a[2]) * U, y: (((fy - a[1]) * 1.25) / a[2]) * U }; };
  const altoLibre = () => (movil() ? est.clientHeight - $('.tope').offsetHeight - (hoja ? alturaHoja : 0) - (est.classList.contains('teclado') ? 0 : ($('#herramientas').hidden ? $('.pestanas') : $('#herramientas')).offsetHeight) : mesa.clientHeight - 90);
  const altoCerca = () => { const a = L().area; return Math.min((altoLibre() * .8) / a[3], ((mesa.clientWidth * .84) / a[2]) * 1.25); };
  const colocarVista = (h, fx, fy, si) => { for (const [k, v] of [['--z', `${Math.round(h)}px`], ['--cx', `${(.5 - fx) * 100}%`], ['--cy', `${(.5 - fy) * 100}%`]]) escena.style.setProperty(k, v); escena.classList.toggle('cerca', si); };
  function encuadrar() {
    const a = L().area, W = mesa.clientWidth, alto = altoLibre(), c = capa();
    if (!movil()) { if (!vista) { escena.classList.remove('cerca'); altoEntero = escena.offsetHeight; } else colocarVista(vista.h, vista.fx, vista.fy, true); return pedir(); }
    altoEntero = Math.min(W * 1.62, alto * (hoja ? 1.24 : 1.16));
    if (vista) colocarVista(vista.h, vista.fx, vista.fy, true);
    else if (hoja && (c ? !!grupo : !['prenda', 'capas'].includes(pestana))) { // se acerca al pecho, o adonde esté el dibujo
      let q = { x0: 0, y0: 0, x1: U, y1: H() }; const z = Z(), caja2 = (c) => { const m = medir(c), g = c.r || 0, w = ((Math.abs(m.w * Math.cos(g)) + Math.abs(m.h * Math.sin(g))) * c.s) / 2, h = ((Math.abs(m.w * Math.sin(g)) + Math.abs(m.h * Math.cos(g))) * c.s) / 2; return { x0: Math.max(z.x, c.x - w), y0: Math.max(z.y, c.y - h), x1: Math.min(z.x + z.w, c.x + w), y1: Math.min(z.y + z.h, c.y + h) }; };
      if (c) { const b = caja2(c); if (b.x0 < -20 || b.y0 < -20 || b.x1 > U + 20 || b.y1 > H() + 20) { const mx = Math.max(180, (U * .8 - (b.x1 - b.x0)) / 2), my = Math.max(180, (H() * .7 - (b.y1 - b.y0)) / 2); q = { x0: b.x0 - mx, y0: b.y0 - my, x1: b.x1 + mx, y1: b.y1 + my }; } }
      else for (const k of capas()) if (!k.oculta) { const b = caja2(k); q = { x0: Math.min(q.x0, b.x0), y0: Math.min(q.y0, b.y0), x1: Math.max(q.x1, b.x1), y1: Math.max(q.y1, b.y1) }; }
      const e = a[2] / U, w = (q.x1 - q.x0) * e, h = ((q.y1 - q.y0) * e) / 1.25; colocarVista(Math.max(altoEntero * .9, Math.min((alto * .8) / h, ((W * .84) / w) * 1.25)), a[0] + ((q.x0 + q.x1) / 2) * e, a[1] + (((q.y0 + q.y1) / 2) * e) / 1.25, true);
    } else colocarVista(altoEntero, .5, .5, false);
    pedir();
  }
  function ponVista(v) { if (v) { const z = L().zona ?? L().area; v.h = Math.min(altoEntero * 5, v.h); v.fx = Math.min(z[0] + z[2], Math.max(z[0], v.fx)); v.fy = Math.min(z[1] + z[3], Math.max(z[1], v.fy)); if (v.h < altoEntero * 1.05) v = null; } vista = v; marcarLupa(); encuadrar(); }
  // punto de la prenda bajo el dedo, para que lo siga al pasear o pellizcar
  const agarre = (X, Y) => { const r = escena.getBoundingClientRect(), v = vista ?? { fx: .5, fy: .5 }; return { h: r.height, ux: (X - r.left) / r.width, uy: (Y - r.top) / r.height, cx: r.left + v.fx * r.width, cy: r.top + v.fy * r.height }; };
  function llevar(g, X, Y, h) { escena.classList.add('directa'); ponVista({ h, fx: g.ux - (X - g.cx) / (h / 1.25), fy: g.uy - (Y - g.cy) / h }); }
  const altoPanel = () => { const n = $('#panel'), y = n.getBoundingClientRect().top - n.scrollTop; return Math.ceil(Math.max(0, ...[...n.children].map((k) => k.getBoundingClientRect().bottom - y))) + 16; };
  function ajustarHoja(alto) { // la hoja mide lo que mide su contenido, sin tapar la prenda
    if (!movil()) return; est.classList.toggle('con-hoja', hoja); $('#panel').inert = !hoja; const T = est.clientHeight; alturaHoja = !hoja ? 0 : alto ?? Math.min(altoPanel(), Math.round(T * (est.classList.contains('teclado') ? .5 : .47))); est.style.setProperty('--hoja', alturaHoja + 'px'); encuadrar();
  }
  const usados = () => P().lados.filter((l) => doc.lados[l.id]?.some((c) => !c.oculta)).length;
  const costo = () => P().precio + P().ladoExtra * Math.max(0, usados() - 1);
  function precio() { $('#terminar').innerHTML = `<b class="solo-movil">${pesos(costo())}</b> ${P().tallas.length ? 'Elegir talla' : 'Continuar'}`; $('#precio').textContent = pesos(costo()); $('#detalle-precio').textContent = `${P().nombre}, ${doc.nombreColor.toLowerCase()}${usados() > 1 ? ', dos lados' : ''}`; }
  function pintarLados() { $('#lados').hidden = P().lados.length < 2; $('#lados').innerHTML = P().lados.map((l) => `<button data-lado="${l.id}" aria-pressed="${l.id === lado}">${l.nombre}</button>`).join(''); }
  function todo() { if (!P().lados.some((l) => l.id === lado)) lado = P().lados[0].id; pintarLados(); panel(); mandos(); encuadrar(); }
  function elegir(id, ver = true) { if (sel === id) return colocar(); sel = id; grupo = ''; if (movil()) hoja = false; if (ver) panel(); colocar(); }

  /* ---------- Agregar y modificar ---------- */
  // un texto nuevo busca lugar libre debajo o encima de lo que ya hay
  function hueco(n) { let a = 1e9, b = -1e9; for (const q of capas()) if (!q.oculta) { const h = (medir(q).h * q.s) / 2; a = Math.min(a, q.y - h); b = Math.max(b, q.y + h); } if (b < a) return; const h = medir(n).h * n.s; if (b + h + 45 < H()) n.y = b + h / 2 + 35; else if (a - h - 45 > 0) n.y = a - h / 2 - 35; }
  function sumar(c, { x, y, ajusta = .72, paso = 0 } = {}) {
    const libre = y == null && !vista, v = y == null && vista && aUnidades(vista.fx, vista.fy); x ??= (v ? v.x : U / 2) + paso; y ??= (v ? v.y : H() / 2) + paso; const visto = v ? (mesa.clientWidth / px().k) * .6 : 1e9;
    const n = { id: nid(), x, y, s: 1, r: 0, o: 1, ...c }; if (!c.s) { const m = medir(n); n.s = Math.min(Math.min(U * ajusta, visto) / m.w, Math.min(H() * ajusta, visto) / m.h); } if (libre && n.t === 'txt') hueco(n); capas().push(n); sel = n.id; if (movil()) { hoja = false; grupo = ''; } anotar(); panel(); pedir(); return n;
  }
  const partir = (t) => { const w = t.split(' '), f = Math.max(1, Math.round(t.length / 13)), m = t.length / f; const R = ['']; for (const p of w) { const u = R.length - 1; if (R[u] && (R[u] + ' ' + p).length > m + 3 && R.length < f + 1) R.push(p); else R[u] = (R[u] + ' ' + p).trim(); } return R.join('\n'); };
  const texto = (t, fuente = 'Marcellus', mas = {}) => ({ t: 'txt', texto: t, fuente, color: tinta(), auto: 1, curva: 0, espacio: 0, alto: 1.12, alin: 'centro', ...mas });
  async function subir(archivos, donde) {
    let n = 0; for (const f of [...archivos].slice(0, 8)) {
      if (!/^image\//.test(f.type) && !/\.(heic|heif|png|jpe?g|webp|svg|avif)$/i.test(f.name)) { avisar('Ese archivo no es una imagen.'); continue; } if (f.size > 25e6) { avisar('La imagen pesa más de 25 MB. Usa una más ligera.'); continue; }
      const id = 'i' + nid(); try { await registrarImagen(f, id); } catch { avisar('No pudimos abrir esa imagen. Prueba con JPG o PNG.'); continue; }
      await poner('img:' + id, f); const g = (await traer('galeria')) || []; await poner('galeria', [id, ...g].slice(0, 24)); sumar({ t: 'img', img: id, forma: '', quita: 0 }, { x: donde?.x, y: donde?.y, paso: n * 40 }); n++; pestana = 'imagen'; panel();
    }
  }
  async function traerImagenes(D) { const f = new Set(Object.values(D.lados).flat().filter((c) => c.t === 'img').map((c) => c.img)); await Promise.all([...f].map(async (id) => { if (!imagenes.has(id)) { const b = await traer('img:' + id); if (b) await registrarImagen(b, id).catch(() => {}); } })); await Promise.all([...new Set(Object.values(D.lados).flat().filter((c) => c.t === 'txt').map((c) => c.fuente))].map(cargarFuente)); }

  /* ---------- Ideas ---------- */
  const IDEAS = [
    ['Sea la luz', (t) => [{ t: 'sim', id2: 'amanecer', color: t, x: 500, y: 400, s: 5.6 }, texto('SEA LA LUZ', 'Cinzel', { x: 500, y: 760, s: 1.18, color: t }), texto('Génesis 1:3', 'Marcellus', { x: 500, y: 875, s: .5, color: t })]],
    ['Valiente', (t) => [texto('ESFUÉRZATE', 'Anton', { x: 500, y: 420, s: 1.9, color: t }), texto('y sé valiente', 'Dancing', { x: 540, y: 600, s: 1.35, color: '#c9962f', auto: 0 }), texto('JOSUÉ 1:6', 'Montserrat', { x: 500, y: 740, s: .42, espacio: 20, color: t })]],
    ['Alas', (t) => [{ t: 'sim', id2: 'alas', color: t, x: 500, y: 400, s: 7 }, texto('Levantarán las alas\ncomo águilas', 'Playfair', { x: 500, y: 870, s: .8, color: t }), texto('Isaías 40:31', 'Marcellus', { x: 500, y: 1010, s: .44, color: t })]],
    ['Pastor', (t) => [{ t: 'sim', id2: 'laurel', color: t, x: 500, y: 560, s: 8.4 }, texto('Jehová\nes mi pastor', 'Abril', { x: 500, y: 480, s: .62, color: t }), texto('Salmo 23', 'Marcellus', { x: 500, y: 640, s: .44, color: t })]],
    ['Dios es amor', (t) => [{ t: 'sim', id2: 'corazon', color: '#a11a2c', x: 500, y: 690, s: 4.3 }, texto('DIOS ES AMOR', 'Righteous', { x: 500, y: 380, s: 1.12, curva: 38, color: t })]],
    ['Montes', (t) => [{ t: 'sim', id2: 'halo', color: t, x: 500, y: 560, s: 8.8 }, { t: 'sim', id2: 'montes', color: t, x: 500, y: 540, s: 4.2 }, texto('ALZARÉ MIS OJOS', 'Bebas', { x: 500, y: 300, s: .78, curva: 40, espacio: 4, color: t }), texto('SALMO 121', 'Bebas', { x: 500, y: 830, s: .62, color: t })]],
    ['Consumado', (t) => [{ t: 'sim', id2: 'espinas', color: t, x: 500, y: 460, s: 6.4 }, texto('Consumado es', 'Gótica', { x: 500, y: 890, s: 1.15, color: t })]],
    ['Paz', (t) => [{ t: 'sim', id2: 'gloria', color: '#c9962f', x: 500, y: 520, s: 8.6 }, { t: 'sim', id2: 'paloma', color: t, x: 500, y: 520, s: 3.2 }, texto('Mi paz os doy', 'Vibes', { x: 500, y: 1040, s: 1.25, color: t })]],
  ];
  const deIdea = (f) => f(tinta()).map((c) => ({ id: nid(), r: 0, o: 1, auto: c.color === tinta() ? 1 : 0, ...c }));
  // Al pasar a una prenda con menos espacio se reduce el conjunto completo; al volver, recupera su tamaño
  let origen = null; // de qué prenda y con qué acomodo viene el diseño, para no deformarlo al ir y volver
  const orilla = (c) => { const m = medir(c), g = c.r || 0; return { w: ((Math.abs(m.w * Math.cos(g)) + Math.abs(m.h * Math.sin(g))) * c.s) / 2, h: ((Math.abs(m.w * Math.sin(g)) + Math.abs(m.h * Math.cos(g))) * c.s) / 2 }; };
  const cubrir = (c, z) => { const m = medir(c); Object.assign(c, { cubre: true, r: 0, s: Math.max(z.w / m.w, z.h / m.h) * 1.01, x: z.x + z.w / 2, y: z.y + z.h / 2 }); };
  function cambiarPrenda(id) {
    if (id === doc.prenda) return; vista = null; marcarLupa();
    if (!origen || JSON.stringify(doc.lados) !== origen.queda) origen = { prenda: doc.prenda, era: JSON.stringify(doc.lados) };
    const Pa = prendas.find((k) => k.id === origen.prenda); doc.lados = JSON.parse(origen.era); doc.prenda = id; if (!P().lados.some((l) => l.id === lado)) lado = 'frente';
    if (id !== origen.prenda) for (const l of P().lados) {
      const C = (doc.lados[l.id] ?? []).filter((c) => !c.cubre), v = Pa.lados.find((k) => k.id === l.id) ?? Pa.lados[0], zn = zonaDe(l), zv = zonaDe(v), al = (U * l.cm[1]) / l.cm[0], av = (U * v.cm[1]) / v.cm[0];
      for (const c of doc.lados[l.id] ?? []) if (c.cubre) cubrir(c, zn); if (!C.length) continue; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const c of C) { const o = orilla(c); x0 = Math.min(x0, c.x - o.w); x1 = Math.max(x1, c.x + o.w); y0 = Math.min(y0, c.y - o.h); y1 = Math.max(y1, c.y + o.h); }
      if (x0 > -60 && x1 < U + 60 && y0 > -60 && y1 < av + 60) { // un diseño de pecho sigue en el pecho
        if (y1 <= al + 12) continue; const k = Math.min(1, (al * .94) / (y1 - y0)), cy = (y0 + y1) / 2, medio = k < 1 ? al / 2 : al - (y1 - y0) / 2 - 10; for (const c of C) { c.x = U / 2 + (c.x - U / 2) * k; c.y = medio + (c.y - cy) * k; c.s *= k; } continue;
      }
      if (l.cuerpo) Object.assign(zn, zonaDe({ ...l, zona: l.cuerpo })); if (v.cuerpo) Object.assign(zv, zonaDe({ ...v, zona: v.cuerpo })); // en la bolsa, sin caer en las asas
      const kx = zn.w / zv.w, ky = zn.h / zv.h, k = Math.min(kx, ky); // uno repartido por la prenda se reparte en la nueva
      for (const c of C) { c.s *= k; const o = orilla(c), entre = (v2, a, n, m) => (2 * m >= n ? a + n / 2 : Math.min(a + n - m, Math.max(a + m, v2))); c.x = entre(zn.x + (c.x - zv.x) * kx, zn.x, zn.w, o.w); c.y = entre(zn.y + (c.y - zv.y) * ky, zn.y, zn.h, o.h); }
    }
    origen.queda = JSON.stringify(doc.lados);
  }
  function encajar(L2) { // centra el conjunto y lo ajusta al área de esta prenda
    let a = 1e9, b = -1e9, y0 = 1e9, y1 = -1e9; for (const c of L2) { const m = medir(c), w = (m.w * c.s) / 2, h = (m.h * c.s) / 2; a = Math.min(a, c.x - w); b = Math.max(b, c.x + w); y0 = Math.min(y0, c.y - h); y1 = Math.max(y1, c.y + h); }
    const k = Math.min((U * .92) / (b - a), (H() * .9) / (y1 - y0), 1.45), cx = (a + b) / 2, cy = (y0 + y1) / 2, alto = (y1 - y0) * k, arriba = Math.min(H() / 2, alto / 2 + H() * .09); for (const c of L2) { c.x = U / 2 + (c.x - cx) * k; c.y = arriba + (c.y - cy) * k; c.s *= k; } return L2;
  }
  async function poneIdea(f) { vista = null; marcarLupa(); const c = deIdea(f); await traerImagenes({ lados: { a: c } }); const habia = sel; doc.lados[lado] = encajar(c); sel = null; anotar(); if (habia || pestana !== 'plantilla') panel(); pedir(); }
  async function inspirame() {
    const a = (l) => l[Math.floor(Math.random() * l.length)], [v, cita, sims] = a(VERSOS), s2 = a(sims.split(' ')), f = a(['Cinzel', 'Playfair', 'Abril', 'Anton', 'Righteous', 'Gótica', 'Dancing', 'Marcador', 'Bebas', 'Marcellus']), col = a(colores), mayus = ['Cinzel', 'Anton', 'Bebas'].includes(f);
    doc.color = col[1]; doc.nombreColor = col[0]; for (const c of Object.values(doc.lados).flat()) if (c.auto) c.color = tinta(); const t = tinta(), oro = Math.random() < .5 && Math.abs(luz(col[1]) - .55) > .17 ? '#c9962f' : t;
    await Promise.all([cargarFuente(f), cargarFuente('Marcellus')]); const T = texto(partir(v), f, { mayus, color: t, x: 500 }), C = texto(cita, 'Marcellus', { color: oro, auto: oro === t ? 1 : 0, x: 500, s: .5 }), S = { t: 'sim', id2: s2, color: oro, x: 500, s: 4.4 }, m = medir(T); T.s = Math.min(1.5, 860 / m.w);
    S.y = 220; T.y = 440 + 50 + (m.h * T.s) / 2; C.y = T.y + (m.h * T.s) / 2 + 70; await poneIdea(() => [S, T, C]); todo();
  }

  /* ---------- Paneles ---------- */
  const paleta = (dato, actual, lista = TINTAS) => `<div class="paleta" data-paleta="${dato}">${lista.map((c) => `<button data-color="${c}" style="--c:${c}" aria-label="Color ${c}" aria-pressed="${c === actual}"></button>`).join('')}<label class="libre" title="Otro color"><input type="color" value="${e(actual || '#17389a')}" data-libre aria-label="Otro color"></label></div>`;
  const rango = (k, t, v, a, b, p = 1) => `<label class="rango"><span>${t}</span><input type="range" data-k="${k}" min="${a}" max="${b}" step="${p}" value="${v}"></label>`;
  function editor(c) {
    const comun = `<section data-g="acomoda"><div class="fila"><button data-a="centrar">${d('centro')}Centrar</button><button data-a="espejo">${d('espejo')}Voltear</button><button data-a="subir">${d('arriba')}Adelante</button><button data-a="bajar">${d('abajo')}Atrás</button>${c.t === 'img' ? `<button data-a="cubrir">${d('prenda')}Cubrir toda la prenda</button>` : ''}<button data-a="candado" aria-pressed="${!!c.bloq}">${d('candado')}Fijar</button></div>${rango('r', 'Giro', Math.round(((c.r || 0) * 180) / Math.PI), -180, 180)}${rango('o', 'Opacidad', Math.round((c.o ?? 1) * 100), 10, 100)}</section>`;
    if (c.t === 'txt') return `<div class="editor"><div class="cab"><h2>Editar texto</h2><button class="enlace" data-a="listo">Listo</button></div><section data-g="escribir"><textarea id="tx" rows="${Math.min(4, c.texto.split('\n').length + 1)}" aria-label="Texto" maxlength="220">${e(c.texto)}</textarea></section>
      <section data-g="letra"><div class="tipos">${FUENTES.map(([f]) => `<button data-fuente="${f}" aria-pressed="${f === c.fuente}" style="font-family:'D-${f}',serif">${f}</button>`).join('')}</div></section><section data-g="color"><h3>Color</h3>${paleta('color', c.color)}</section>
      <section data-g="escribir"><div class="fila"><button data-alin="izq" aria-pressed="${c.alin === 'izq'}">Izquierda</button><button data-alin="centro" aria-pressed="${c.alin === 'centro'}">Centro</button><button data-alin="der" aria-pressed="${c.alin === 'der'}">Derecha</button><button data-a="mayus" aria-pressed="${!!c.mayus}">MAYÚS</button></div></section>
      <section data-g="curva">${rango('curva', 'Curva', c.curva, -100, 100)}</section><section data-g="espacio">${rango('espacio', 'Espacio entre letras', c.espacio, -8, 60)}${rango('alto', 'Espacio entre líneas', Math.round(c.alto * 100), 70, 200)}</section><section data-g="borde">${rango('borde', 'Contorno', c.borde || 0, 0, 16)}${c.borde ? `<h3>Color del contorno</h3>${paleta('colorBorde', c.colorBorde || '#ffffff')}` : ''}</section>${comun}</div>`;
    if (c.t === 'sim') return `<div class="editor"><div class="cab"><h2>${e(SIMBOLOS[c.id2][0])}</h2><button class="enlace" data-a="listo">Listo</button></div><section data-g="color"><h3>Color</h3>${paleta('color', c.color)}</section>${comun}</div>`;
    return `<div class="editor"><div class="cab"><h2>Editar imagen</h2><button class="enlace" data-a="listo">Listo</button></div><section data-g="forma"><h3>Forma</h3><div class="fila">${[['', 'Original'], ['redonda', 'Suave'], ['circulo', 'Círculo'], ['arco', 'Arco'], ['corazon', 'Corazón']].map(([k, t]) => `<button data-forma="${k}" aria-pressed="${(c.forma || '') === k}">${t}</button>`).join('')}</div></section>
      <section data-g="efecto"><h3>Efecto</h3><div class="fila">${[['', 'Normal'], ['bn', 'Blanco y negro'], ['sepia', 'Sepia'], ['tinta', 'Una tinta']].map(([k, t]) => `<button data-filtro="${k}" aria-pressed="${(c.filtro || '') === k}">${t}</button>`).join('')}</div>${c.filtro === 'tinta' ? paleta('color', c.color || tinta()) : ''}</section>
      <section data-g="fondo">${rango('quita', 'Quitar fondo liso', c.quita || 0, 0, 60)}</section><section data-g="ajuste">${rango('brillo', 'Brillo', c.brillo || 0, -60, 60)}${rango('contraste', 'Contraste', c.contraste || 0, -60, 80)}</section>${comun}</div>`;
  }
  function herramientas(c) {
    const h = $('#herramientas'), ver = movil() && !!c; h.hidden = !ver; $('.pestanas').classList.toggle('fuera', ver); if (!ver) { h.dataset.de = ''; return; }
    if (h.dataset.de !== c.id) { h.dataset.de = c.id; h.innerHTML = `<button data-a="listo" class="hecho">${d('listo')}<span>Listo</span></button><div>${HERRAMIENTAS[c.t].map(([k, t, i]) => `<button data-grupo2="${k}">${d(i)}<span>${t}</span></button>`).join('')}<button data-t="copiar">${d('copiar')}<span>Duplicar</span></button></div><button data-t="borrar" class="quita">${d('borrar')}<span>Borrar</span></button>`; }
    h.querySelectorAll('[data-grupo2]').forEach((b) => b.setAttribute('aria-pressed', hoja && b.dataset.grupo2 === grupo));
  }
  async function panel() { await pintarPanel(); if (viva) ajustarHoja(); }
  async function pintarPanel() {
    const n = $('#panel'), c = capa(); if (!c) grupo = ''; if (c && !grupo && movil()) hoja = false; n.dataset.g = c ? grupo : ''; herramientas(c); if (movil()) queueMicrotask(() => viva && ajustarHoja()); $$('[data-p]').forEach((b) => b.setAttribute('aria-selected', !c && b.dataset.p === pestana && (hoja || !movil()))); n.scrollTop = 0;
    if (c) { n.innerHTML = editor(c); if (c.t === 'txt') FUENTES.forEach(([f]) => cargarFuente(f)); return; }
    if (pestana === 'prenda') n.innerHTML = `<h2>Elige tu prenda</h2><div class="prendas">${prendas.map((p) => `<button data-prenda3="${p.id}" aria-pressed="${p.id === doc.prenda}"><i style="--c:${doc.color};--b:url(/img/base-${p.lados[0].base}-mini.webp)"></i><b>${p.nombre}</b><small>${pesos(p.precio)}</small></button>`).join('')}</div><h2>Color: <span id="nombre-color">${e(doc.nombreColor)}</span></h2><div class="paleta telas">${colores.map(([t, h]) => `<button data-tela="${h}" data-t="${e(t)}" style="--c:${h}" aria-label="${e(t)}" aria-pressed="${h === doc.color}"></button>`).join('')}<label class="libre"><input type="color" id="tela-libre" value="${doc.color}" aria-label="Otro color de tela"></label></div><p class="nota">El último círculo abre todos los colores. ${e(personaliza.nota)}</p>`;
    if (pestana === 'imagen') { n.innerHTML = `<h2>Tus imágenes</h2><button class="suelta" data-a="archivo">${d('imagen')}<b>Subir foto o logo</b><span>También puedes arrastrarla sobre la prenda o pegarla. PNG con fondo transparente se ve mejor.</span></button><div class="galeria" id="galeria"></div>`; galeria(); }
    if (pestana === 'texto') { n.innerHTML = `<h2>Agregar texto</h2><button class="boton ancho" data-a="texto">Escribir un texto</button><h3>O empieza con un estilo</h3><div class="estilos">${FUENTES.map(([f]) => `<button data-estilo="${f}" style="font-family:'D-${f}',serif">${['Fe', 'Gracia', 'Santo', 'Gloria', 'LIBRE', 'VALIENTE', 'JESÚS', 'Renacido', 'Aleluya', 'Bendecida', 'Amén', 'Esperanza', 'Creo', 'Vivo está'][FUENTES.findIndex((x) => x[0] === f)]}</button>`).join('')}</div>`; FUENTES.forEach(([f]) => cargarFuente(f)); }
    if (pestana === 'verso') n.innerHTML = `<h2>Versículos</h2><p class="nota">Toca uno para ponerlo en tu prenda. Reina-Valera 1909.</p><div class="versos">${VERSOS.map(([v, q], i) => `<button data-verso="${i}"><q>${e(v)}</q><cite>${q}</cite></button>`).join('')}</div>`;
    if (pestana === 'simbolo') { n.innerHTML = `<h2>Símbolos</h2><div class="simbolos">${Object.entries(SIMBOLOS).map(([k, [t]]) => `<button data-sim="${k}" draggable="true" title="${t}" aria-label="${t}"><canvas width="112" height="112"></canvas></button>`).join('')}</div>`; $$('[data-sim]').forEach((b) => { const x = b.firstChild.getContext('2d'); x.translate(8, 8); x.scale(.96, .96); dibujarSimbolo(x, b.dataset.sim, '#17389a'); }); }
    if (pestana === 'plantilla') { n.innerHTML = `<h2>Ideas para empezar</h2><button class="boton oro ancho" data-a="inspirame">Inspírame</button><p class="nota">Combina al azar un versículo, un símbolo, una letra y un color. Reemplaza lo que hay en este lado.</p><div class="ideas">${IDEAS.map(([t], i) => `<button data-idea="${i}" style="--c:${doc.color}"><canvas></canvas><span>${t}</span></button>`).join('')}</div>`; const K = $$('[data-idea] canvas'); for (const [i, k] of K.entries()) { const c2 = deIdea(IDEAS[i][1]); await traerImagenes({ lados: { a: c2 } }); if (!k.isConnected) return; dibujarLado(encajar(c2), L().cm, 300, 300, k); } }
    if (pestana === 'capas') n.innerHTML = `<h2>Capas de ${L().nombre.toLowerCase()}</h2>${capas().length ? `<ul class="capas">${[...capas()].reverse().map((q) => `<li><button data-elige="${q.id}">${q.t === 'txt' ? d('texto') : q.t === 'img' ? d('imagen') : ico('estrella', 'lleno')}<span>${e(q.t === 'txt' ? q.texto.replace(/\n/g, ' ') : q.t === 'img' ? 'Imagen' : SIMBOLOS[q.id2][0])}</span></button><button data-cap="arriba" data-id="${q.id}" aria-label="Adelante">${d('arriba')}</button><button data-cap="abajo" data-id="${q.id}" aria-label="Atrás">${d('abajo')}</button><button data-cap="ojo" data-id="${q.id}" aria-label="Ocultar o mostrar" aria-pressed="${!q.oculta}">${d('ojo')}</button><button data-cap="borrar" data-id="${q.id}" aria-label="Borrar">${d('borrar')}</button></li>`).join('')}</ul><button class="enlace" data-a="limpiar">Vaciar este lado</button>` : '<p class="nota">Aún no hay nada en este lado.</p>'}${P().lados.length > 1 && capas().length ? `<button class="enlace" data-a="copiarlado" style="margin-left:22px">Copiar al otro lado</button>` : ''}`;
  }
  async function galeria() { const ids = (await traer('galeria')) || [], g = $('#galeria'); if (!g) return; for (const id of ids) { if (!imagenes.has(id)) { const b = await traer('img:' + id); if (!b) continue; await registrarImagen(b, id).catch(() => {}); } const i = imagenes.get(id); if (!i || !g.isConnected) continue; const b = document.createElement('button'), k = document.createElement('canvas'), m = 150 / Math.min(i.w, i.h); k.width = k.height = 150; k.getContext('2d').drawImage(i.lienzo, (150 - i.w * m) / 2, (150 - i.h * m) / 2, i.w * m, i.h * m); b.dataset.gal = id; b.draggable = true; b.setAttribute('aria-label', 'Usar esta imagen'); b.append(k); g.append(b); } }

  /* ---------- Toques sobre la prenda ---------- */
  const punto = (ev) => { const { r, x, y, k } = px(); return { x: (ev.clientX - r.left - x) / k, y: (ev.clientY - r.top - y) / k, cx: ev.clientX, cy: ev.clientY }; };
  const tocada = (p) => [...capas()].reverse().find((c) => { if (c.oculta || c.bloq) return; const m = medir(c), a = -(c.r || 0), dx = p.x - c.x, dy = p.y - c.y, X = dx * Math.cos(a) - dy * Math.sin(a), Y = dx * Math.sin(a) + dy * Math.cos(a), g = 14 / px().k; return Math.abs(X) < (m.w * c.s) / 2 + g && Math.abs(Y) < (m.h * c.s) / 2 + g; });
  const dedos = new Map(); let gesto = null;
  escena.addEventListener('pointerdown', (ev) => {
    if (ev.button || ev.target.closest('.invita button')) return; const t = ev.target.closest('[data-t]')?.dataset.t; if (t === 'borrar' || t === 'copiar') return;
    dedos.set(ev.pointerId, punto(ev)); try { escena.setPointerCapture(ev.pointerId); } catch {} const p = punto(ev); let c = capa();
    if (dedos.size === 2 && c && !c.bloq) { const [a, b] = [...dedos.values()]; gesto = { m: 'pinza', d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), c0: { ...c }, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; return; }
    if (dedos.size === 2 && !c && movil()) { const [a, b] = [...dedos.values()]; gesto = { m: 'zoom', d: Math.hypot(a.cx - b.cx, a.cy - b.cy), ...agarre((a.cx + b.cx) / 2, (a.cy + b.cy) / 2) }; return; }
    if (t && c) { gesto = { m: t, c0: { ...c }, d: Math.hypot(p.x - c.x, p.y - c.y), a: Math.atan2(p.y - c.y, p.x - c.x) }; ev.preventDefault(); return; }
    const q = tocada(p); if (q) { if (q.id !== sel) elegir(q.id); c = q; gesto = { m: 'mover', p, c0: { ...c }, quieto: true }; ev.preventDefault(); } else if (ev.pointerType === 'touch') gesto = { m: 'vacio', x: ev.clientX, y: ev.clientY, ...agarre(ev.clientX, ev.clientY) }; else { elegir(null); gesto = vista ? { m: 'pasear', ...agarre(ev.clientX, ev.clientY) } : null; }
  });
  escena.addEventListener('pointermove', (ev) => {
    if (!dedos.has(ev.pointerId)) return; const p = punto(ev); dedos.set(ev.pointerId, p); const c = capa();
    if (gesto?.m === 'zoom') { if (dedos.size > 1) { const [a, b] = [...dedos.values()]; llevar(gesto, (a.cx + b.cx) / 2, (a.cy + b.cy) / 2, (gesto.h * Math.hypot(a.cx - b.cx, a.cy - b.cy)) / Math.max(1, gesto.d)); } return; }
    if (gesto?.m === 'vacio') { if (Math.hypot(ev.clientX - gesto.x, ev.clientY - gesto.y) > 10) { if (vista) gesto.m = 'pasear'; else gesto = null; } return; }
    if (gesto?.m === 'pasear') { llevar(gesto, ev.clientX, ev.clientY, gesto.h); return; }
    if (!gesto || !c || c.bloq) return; const g = gesto, c0 = g.c0, im = 12 / px().k; guias = [];
    if (g.quieto) { if (Math.hypot(p.x - g.p.x, p.y - g.p.y) * px().k < 5) return; g.quieto = false; }
    if (g.m === 'mover') { c.x = c0.x + p.x - g.p.x; c.y = c0.y + p.y - g.p.y; if (Math.abs(c.x - U / 2) < im) { c.x = U / 2; guias.push('v'); } if (Math.abs(c.y - H() / 2) < im) { c.y = H() / 2; guias.push('h'); } }
    const giro = (a) => { const q = Math.PI / 12, z = Math.round(a / q) * q; let r = Math.abs(a - z) < .045 ? z : a; r = Math.atan2(Math.sin(r), Math.cos(r)); c.r = r; };
    if (g.m === 'crecer') c.s = Math.min(40, Math.max(.05, (c0.s * Math.hypot(p.x - c0.x, p.y - c0.y)) / Math.max(1, g.d)));
    if (g.m === 'girar') giro((c0.r || 0) + Math.atan2(p.y - c0.y, p.x - c0.x) - g.a);
    if (g.m === 'pinza' && dedos.size > 1) { const [a, b] = [...dedos.values()]; c.s = Math.min(40, Math.max(.05, (c0.s * Math.hypot(a.x - b.x, a.y - b.y)) / Math.max(1, g.d))); giro((c0.r || 0) + Math.atan2(b.y - a.y, b.x - a.x) - g.a); c.x = c0.x + (a.x + b.x) / 2 - g.mx; c.y = c0.y + (a.y + b.y) / 2 - g.my; }
    delete c.cubre; enZona(c); pedir();
  });
  const soltar = (ev) => { if (!dedos.delete(ev.pointerId)) return; escena.classList.remove('directa'); if (['pasear', 'zoom'].includes(gesto?.m)) { gesto = null; return pedir(); } if (gesto) { const era = gesto.m; gesto = null; guias = []; if (era === 'vacio') { if (!sel && hoja && movil()) { hoja = false; panel(); } return elegir(null); } anotar(); colocar(); if (era !== 'mover') { const r = $('[data-k=r]'); if (r && capa()) r.value = Math.round(((capa().r || 0) * 180) / Math.PI); } } };
  escena.addEventListener('pointerup', soltar); escena.addEventListener('pointercancel', soltar);
  escena.addEventListener('transitionend', (ev) => { if (ev.target === escena) pedir(); });
  mesa.addEventListener('wheel', (ev) => { if (!ev.ctrlKey && !vista) return; ev.preventDefault(); const g = agarre(ev.clientX, ev.clientY); llevar(g, ev.clientX, ev.clientY, g.h * Math.exp(-ev.deltaY * .0022)); escena.classList.remove('directa'); }, { passive: false });
  escena.addEventListener('dblclick', () => { if (capa()?.t === 'txt') $('#tx')?.select(); });

  // en celular se puede pellizcar en cualquier parte de la mesa, también fuera de la prenda
  mesa.addEventListener('pointerdown', (ev) => { if (ev.target === mesa && ev.pointerType === 'touch') escena.dispatchEvent(new PointerEvent('pointerdown', ev)); });

  /* ---------- Hoja y teclado del celular ---------- */
  const asa = $('#asa'); let tira = null;
  asa.addEventListener('pointerdown', (ev) => { tira = { y: ev.clientY, h: alturaHoja, m: 0 }; asa.setPointerCapture(ev.pointerId); est.classList.add('tirando'); });
  asa.addEventListener('pointermove', (ev) => { if (!tira) return; tira.m = tira.y - ev.clientY; ajustarHoja(Math.max(0, Math.min(est.clientHeight * .72, tira.h + tira.m))); });
  const finTira = () => { if (!tira) return; const { m, h } = tira; tira = null; est.classList.remove('tirando'); if (Math.abs(m) < 6 || m < -h * .35) { cerrarHoja(); } else ajustarHoja(m > 40 ? Math.min(altoPanel(), est.clientHeight * .7) : undefined); };
  asa.addEventListener('pointerup', finTira); asa.addEventListener('pointercancel', finTira); asa.addEventListener('click', (ev) => { if (!ev.detail) cerrarHoja(); });
  function cerrarHoja() { hoja = false; grupo = ''; panel(); }
  const marcarLupa = () => $('[data-m=lupa]').setAttribute('aria-pressed', !!vista);
  const vv = window.visualViewport; let altoMayor = 0, ancho = innerWidth;
  function medirVentana() { if (!movil() || !vv) { est.style.removeProperty('--vh'); return; } if (innerWidth !== ancho) { ancho = innerWidth; altoMayor = 0; } altoMayor = Math.max(altoMayor, vv.height); est.style.setProperty('--vh', vv.height + 'px'); est.style.setProperty('--vt', vv.offsetTop + 'px'); est.classList.toggle('teclado', vv.scale < 1.05 && vv.height < altoMayor * .78); ajustarHoja(); }

  /* ---------- Botones ---------- */
  const mover = (id, n) => { const L2 = capas(), i = L2.findIndex((c) => c.id === id), j = i + n; if (i < 0 || j < 0 || j >= L2.length) return; [L2[i], L2[j]] = [L2[j], L2[i]]; anotar(); pedir(); };
  const borrar = (id) => { doc.lados[lado] = capas().filter((c) => c.id !== id); if (sel === id) sel = null; anotar(); panel(); pedir(); };
  const duplicar = () => { const c = capa(); if (c) sumar(enZona({ ...copia(c), id: nid(), x: c.x + 50, y: c.y + 50 })); };
  function tela2(h, t) { doc.color = h; doc.nombreColor = t; for (const c of Object.values(doc.lados).flat()) if (c.auto) c.color = tinta(); $$('[data-tela]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tela === h)); if ($('#nombre-color')) $('#nombre-color').textContent = t; $$('.prendas i').forEach((i) => i.style.setProperty('--c', h)); precio(); pedir(); }
  V.addEventListener('click', alClic); V.addEventListener('input', alEscribir); V.addEventListener('change', alCambiar);
  async function alClic(ev) {
    const b = ev.target.closest('button'); if (!b || !viva || !b.closest('.estudio')) return; const x = b.dataset, c = capa();
    if (x.p) { const misma = pestana === x.p && !sel; pestana = x.p; sel = null; if (movil()) hoja = !(misma && hoja); panel(); colocar(); }
    else if (x.grupo2) { const misma = hoja && grupo === x.grupo2; grupo = misma ? '' : x.grupo2; hoja = !misma; panel(); if (grupo === 'escribir') $('#tx')?.focus(); }
    else if (x.lado) { if (x.lado !== lado) { lado = x.lado; sel = null; if (!quieto) escena.animate([{ transform: 'perspective(1200px) rotateY(75deg)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); todo(); } }
    else if (x.m === 'deshacer') saltar(-1); else if (x.m === 'rehacer') saltar(1); else if (x.m === 'lupa') { if (vista) ponVista(null); else { const a = L().area; ponVista({ h: altoCerca(), fx: a[0] + a[2] / 2, fy: a[1] + a[3] / 2 }); } } else if (x.m === 'descargar') descargar();
    else if (x.t === 'borrar') borrar(sel); else if (x.t === 'copiar') duplicar();
    else if (x.prenda3) { cambiarPrenda(x.prenda3); anotar(); todo(); }
    else if (x.tela) { tela2(x.tela, x.t); anotar(); }
    else if (x.verso) { const [v, q] = VERSOS[x.verso]; vista = null; marcarLupa(); sumar(texto(partir(v), 'Playfair'), { y: H() * .46, ajusta: .8 }); await cargarFuente('Playfair'); const a = capa(), m = medir(a); a.s = Math.min((U * .8) / m.w, (H() * .55) / m.h, 1.5); await cargarFuente('Marcellus'); sumar(texto(q, 'Marcellus', { s: Math.max(.4, a.s * .45) }), { y: Math.min(H() - 30, a.y + (m.h * a.s) / 2 + 60) }); elegir(a.id); pedir(); }
    else if (x.sim) sumar({ t: 'sim', id2: x.sim, color: tinta(), auto: 1 }, { ajusta: .5 });
    else if (x.gal) sumar({ t: 'img', img: x.gal, forma: '', quita: 0 });
    else if (x.estilo) { await cargarFuente(x.estilo); sumar(texto(b.textContent, x.estilo), { ajusta: .6 }); escribir(); }
    else if (x.idea) poneIdea(IDEAS[x.idea][1]);
    else if (x.elige) { vista = null; marcarLupa(); elegir(x.elige); encuadrar(); }
    else if (x.cap) { const q = capas().find((k) => k.id === x.id); if (x.cap === 'arriba') mover(x.id, 1); if (x.cap === 'abajo') mover(x.id, -1); if (x.cap === 'ojo') { q.oculta = !q.oculta; anotar(); pedir(); } if (x.cap === 'borrar') borrar(x.id); panel(); }
    else if (x.fuente && c) { await cargarFuente(x.fuente); c.fuente = x.fuente; caber(c); $$('[data-fuente]').forEach((k) => k.setAttribute('aria-pressed', k === b)); anotar(); pedir(); }
    else if (x.alin && c) { c.alin = x.alin; anotar(); panel(); pedir(); }
    else if (x.color && c) { c[b.parentElement.dataset.paleta] = x.color; if (b.parentElement.dataset.paleta === 'color') c.auto = 0; b.parentElement.querySelectorAll('button').forEach((k) => k.setAttribute('aria-pressed', k === b)); anotar(); pedir(); }
    else if (x.forma != null && c) { c.forma = x.forma; anotar(); panel(); pedir(); }
    else if (x.filtro != null && c) { c.filtro = x.filtro; if (x.filtro === 'tinta') c.color ||= tinta(); anotar(); panel(); pedir(); }
    else if (x.a === 'archivo') $('#archivo').click();
    else if (x.a === 'texto') { await cargarFuente('Marcellus'); sumar(texto('Tu texto'), { ajusta: .6 }); escribir(); }
    else if (x.a === 'ideas' || x.a === 'capas') { const p = x.a === 'ideas' ? 'plantilla' : 'capas'; hoja = !(hoja && !sel && pestana === p); pestana = p; sel = null; panel(); colocar(); }
    else if (x.a === 'inspirame') inspirame();
    else if (x.a === 'limpiar') { doc.lados[lado] = []; sel = null; anotar(); panel(); pedir(); }
    else if (x.a === 'copiarlado') { const o = P().lados.find((l) => l.id !== lado).id; doc.lados[o] = copia(capas()).map((q) => ({ ...q, id: nid() })); anotar(); avisar('Copiado al otro lado'); }
    else if (x.a && c) { if (x.a === 'listo') return elegir(null); if (x.a === 'centrar') c.x = U / 2; if (x.a === 'cubrir') { cubrir(c, Z()); vista = null; marcarLupa(); hoja = false; grupo = ''; const L2 = capas(), i = L2.indexOf(c); L2.splice(i, 1); L2.unshift(c); anotar(); panel(); return pedir(); } if (x.a === 'espejo') c.fx = !c.fx; if (x.a === 'mayus') { c.mayus = !c.mayus; caber(c); } if (x.a === 'candado') c.bloq = !c.bloq; if (x.a === 'subir') return mover(sel, 1); if (x.a === 'bajar') return mover(sel, -1); if ('mayus,candado'.includes(x.a)) b.setAttribute('aria-pressed', !!(x.a === 'mayus' ? c.mayus : c.bloq)); anotar(); pedir(); }
    else if (b.id === 'terminar') revisar();
    else if (x.cierra != null) $('#revisar').close();
  }
  function escribir() { if (movil()) { grupo = 'escribir'; hoja = true; panel(); } $('#tx')?.focus(); $('#tx')?.select(); }
  let tEsc = 0; const luego = () => { clearTimeout(tEsc); tEsc = setTimeout(anotar, 350); };
  function alEscribir(ev) {
    const t = ev.target, c = capa(); if (!viva) return;
    if (t.id === 'tx' && c) { const w0 = medir(c).w * c.s; c.texto = t.value; caber(c, w0); pedir(); luego(); }
    else if (t.dataset.k && c) { const v = +t.value, k = t.dataset.k; c[k] = k === 'r' ? (v * Math.PI) / 180 : k === 'o' || k === 'alto' ? v / 100 : v; if ('curva,espacio,alto'.includes(k)) caber(c); if (k === 'borde' && !c.colorBorde) c.colorBorde = luz(c.color) > .5 ? '#17181b' : '#ffffff'; pedir(); luego(); }
    else if (t.dataset.libre != null && c) { const k = t.closest('[data-paleta]').dataset.paleta; c[k] = t.value; if (k === 'color') c.auto = 0; pedir(); luego(); }
    else if (t.id === 'tela-libre') { tela2(t.value, 'Color ' + t.value); luego(); }
  }
  function alCambiar(ev) { if (ev.target.id === 'archivo') { subir(ev.target.files); ev.target.value = ''; } if (ev.target.dataset.k === 'borde') panel(); }

  /* ---------- Arrastrar, pegar y teclado ---------- */
  const oye = (o, t, f, op) => { o.addEventListener(t, f, op); salidas.push(() => o.removeEventListener(t, f, op)); }, salidas = [];
  oye(V, 'dragstart', (ev) => { const b = ev.target.closest?.('[data-sim],[data-gal]'); if (b) ev.dataTransfer.setData('text/plain', b.dataset.sim ? 'sim:' + b.dataset.sim : 'gal:' + b.dataset.gal); });
  let sobre = 0; oye(window, 'dragenter', (ev) => { ev.preventDefault(); sobre++; escena.classList.add('recibe'); }); oye(window, 'dragleave', () => { if (--sobre <= 0) { sobre = 0; escena.classList.remove('recibe'); } }); oye(window, 'dragover', (ev) => ev.preventDefault());
  oye(window, 'drop', (ev) => { ev.preventDefault(); sobre = 0; escena.classList.remove('recibe'); const p = punto(ev), z = Z(), en = p.x > z.x - 60 && p.x < z.x + z.w + 60 && p.y > z.y - 60 && p.y < z.y + z.h + 60, q = en ? enZona(p) : {}; if (ev.dataTransfer.files.length) return subir(ev.dataTransfer.files, en ? q : null); const [k, v] = ev.dataTransfer.getData('text/plain').split(':'); if (!en) return; if (k === 'sim' && SIMBOLOS[v]) sumar({ t: 'sim', id2: v, color: tinta(), auto: 1 }, { ...q, ajusta: .4 }); if (k === 'gal' && imagenes.has(v)) sumar({ t: 'img', img: v, forma: '', quita: 0 }, { ...q, ajusta: .5 }); });
  oye(window, 'paste', (ev) => { if (/INPUT|TEXTAREA/.test(ev.target.tagName)) return; const f = [...(ev.clipboardData?.files ?? [])]; if (f.length) { ev.preventDefault(); subir(f); } });
  oye(window, 'keydown', (ev) => {
    if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || $('#revisar').open || document.querySelector('dialog[open]')) return; const c = capa(), m = ev.ctrlKey || ev.metaKey;
    if (m && ev.key.toLowerCase() === 'z') { ev.preventDefault(); return saltar(ev.shiftKey ? 1 : -1); } if (m && ev.key.toLowerCase() === 'y') { ev.preventDefault(); return saltar(1); } if (!c) return;
    if (m && ev.key.toLowerCase() === 'd') { ev.preventDefault(); return duplicar(); } if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); return borrar(sel); } if (ev.key === 'Escape') return elegir(null);
    const f = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (f && !c.bloq && !ev.target.closest('[role=tablist]')) { ev.preventDefault(); const n = ev.shiftKey ? 40 : 6; c.x += f[0] * n; c.y += f[1] * n; pedir(); luego(); }
  });

  /* ---------- Vista previa, archivos y compra ---------- */
  async function maqueta(l, ancho = 1000, fondo = true, D = doc) {
    let k = document.createElement('canvas'); const g = crearPrenda(k), w = ancho, h = Math.round(ancho * 1.25), s = document.createElement('canvas'); s.width = w; s.height = h; const x = s.getContext('2d');
    if (fondo) { const i = new Image(); i.src = '/img/cielo-vertical.webp'; await i.decode().catch(() => {}); if (i.width) { const m = Math.max(w / i.width, h / i.height); x.drawImage(i, (w - i.width * m) / 2, 0, i.width * m, i.height * m); } }
    const dis = dibujarPrenda(D.lados[l.id] ?? [], l, Math.round(Math.min(2000, ancho * 1.4)), 1800); if (!g || (await g.pintar(l, D.color, dis, w, h)) === false) { k = document.createElement('canvas'); await crearPrenda2D(k).pintar(l, D.color, dis, w, h); }
    x.drawImage(k, 0, 0); g?.soltar?.(); return s;
  }
  const aBlob = (c, t = 'image/webp', q = .95) => new Promise((ok) => c.toBlob(ok, t, q));
  async function descargar() { const b = await aBlob(await maqueta(L(), 1600), 'image/jpeg', .92); entregar(b, `mi-diseno-${lado}.jpg`); }
  async function entregar(b, nombre) { const f = new File([b], nombre, { type: b.type }); if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [f], title: 'Mi diseño' }); return; } catch (x) { if (x.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; a.target = '_self'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

  async function revisar() {
    const ll = P().lados.filter((l) => doc.lados[l.id]?.some((c) => !c.oculta)); if (!ll.length) { avisar('Agrega una imagen, un texto o un símbolo primero.'); pestana = 'plantilla'; sel = null; panel(); return; }
    sel = null; colocar(); const D = $('#revisar'), cuentaX = 1; D.innerHTML = `<header><h2>Así quedará</h2><button class="cerrar" data-cierra aria-label="Cerrar">${ico('cerrar')}</button></header><form class="revisa" novalidate><div class="maquetas">${ll.map(() => '<canvas></canvas>').join('')}</div><p>${P().nombre} color ${e(doc.nombreColor.toLowerCase())}, ${ll.map((l) => l.nombre.toLowerCase()).join(' y ')}.</p>
      ${P().tallas.length ? tallero(P().tallas, medidas[P().guia], 'r-talla') : ''}
      <label class="acepta"><input type="checkbox" name="derechos"><span>Tengo permiso para usar las imágenes y textos de este diseño.</span></label><p class="error" id="r-der" role="alert" hidden>Marca esta casilla para continuar.</p>
      <div class="linea"><b class="precio">${pesos(costo())}</b><div class="cant"><button type="button" data-n="-1" aria-label="Quitar uno">−</button><output>${cuentaX}</output><button type="button" data-n="1" aria-label="Agregar uno">+</button></div></div><button class="boton ancho">Agregar al carrito</button><p class="nota">Las piezas personalizadas se hacen solo para ti, así que no tienen cambio por talla.</p></form>`;
    D.showModal(); const K = [...D.querySelectorAll('.maquetas canvas')]; for (const [i, l] of ll.entries()) { const m = await maqueta(l, 720); if (!K[i].isConnected) return; K[i].width = m.width; K[i].height = m.height; K[i].getContext('2d').drawImage(m, 0, 0); }
    const f = D.querySelector('form'), o = f.querySelector('output'); f.addEventListener('click', (ev) => { const n = ev.target.dataset?.n; if (n) o.textContent = Math.min(20, Math.max(1, +o.textContent + +n)); });
    f.addEventListener('submit', async (ev) => {
      ev.preventDefault(); const q = new FormData(f), t = q.get('talla') || '', falta = P().tallas.length && !t, der = !q.get('derechos'); if ($('#r-talla')) $('#r-talla').hidden = !falta; $('#r-der').hidden = !der; if (falta || der) return;
      const b = f.querySelector('.boton'); b.disabled = true; b.textContent = 'Guardando tu diseño…'; const id = 'D-' + (Date.now().toString(36) + nid().slice(0, 3)).toUpperCase(); await poner('dis:' + id, copia(doc)); const mini = document.createElement('canvas'); mini.width = 168; mini.height = 210; mini.getContext('2d').drawImage(K[0], 0, 0, 168, 210);
      D.close(); agregar({ id: 'disena-' + doc.prenda, talla: t, cantidad: +o.textContent, lados: ll.length, diseno: id, color: doc.nombreColor, mini: mini.toDataURL('image/jpeg', .72) }, $('#terminar')).then(() => { if (movil() && viva) document.querySelector('#abrir-carrito').click(); });
    });
  }

  V.classList.add('ancha'); let tRo = 0; const ro = new ResizeObserver(() => { if (!movil()) return pedir(); colocar(); clearTimeout(tRo); tRo = setTimeout(pedir, 90); }); ro.observe(escena); await traerImagenes(doc); medirVentana(); todo(); if (editar) avisar('Aquí está tu diseño, puedes cambiarlo');
  if (vv) { oye(vv, 'resize', medirVentana); oye(vv, 'scroll', medirVentana); } oye(celular, 'change', () => { hoja = false; grupo = ''; est.classList.remove('con-hoja', 'teclado'); $('#panel').inert = false; medirVentana(); todo(); });
  return () => { viva = false; gl.soltar?.(); ro.disconnect(); salidas.forEach((f) => f()); V.removeEventListener('click', alClic); V.removeEventListener('input', alEscribir); V.removeEventListener('change', alCambiar); V.classList.remove('ancha'); clearTimeout(tDibujo); clearTimeout(tEsc); guardarYa(); };
}

/* Archivos listos para imprimir de un diseño guardado: PNG o WebP transparente por lado. */
export async function archivosDe(id, personaliza) {
  const doc = await traer('dis:' + id); if (!doc) return []; const P = personaliza.prendas.find((p) => p.id === doc.prenda), R = [], todas = Object.values(doc.lados).flat();
  for (const c of todas) { if (c.t === 'txt') await cargarFuente(c.fuente); if (c.t === 'img' && !imagenes.has(c.img)) { const b = await traer('img:' + c.img); if (b) await registrarImagen(b, c.img).catch(() => {}); } }
  for (const l of P.lados) {
    const capas = (doc.lados[l.id] ?? []).filter((c) => !c.oculta); if (!capas.length) continue; const z = zonaDe(l), cm = l.cm[0] / U; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const c of capas) { const m = medir(c), g = c.r || 0, o = (c.borde || 0) * c.s + 4, w = ((Math.abs(m.w * Math.cos(g)) + Math.abs(m.h * Math.sin(g))) * c.s) / 2 + o, h = ((Math.abs(m.w * Math.sin(g)) + Math.abs(m.h * Math.cos(g))) * c.s) / 2 + o; x0 = Math.min(x0, c.x - w); x1 = Math.max(x1, c.x + w); y0 = Math.min(y0, c.y - h); y1 = Math.max(y1, c.y + h); }
    x0 = Math.max(x0, z.x); y0 = Math.max(y0, z.y); x1 = Math.min(x1, z.x + z.w); y1 = Math.min(y1, z.y + z.h); if (x1 - x0 < 1 || y1 - y0 < 1) continue;
    const m = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, n1 = (v) => +v.toFixed(1), W = n1(m.w * cm), A = n1(m.h * cm), arriba = n1((y0 - z.y) * cm), lado = n1(((x0 + x1) / 2 - U / 2) * cm); let ancho = Math.round(Math.min(5000, Math.sqrt((15e6 * m.w) / m.h), (W / 2.54) * 400)), b;
    for (let i = 0; i < 6; i++) { const k = dibujarMarco(capas, m, ancho, 3000); b = await new Promise((ok) => k.toBlob(ok, 'image/webp', .96)); if (b && b.size < 4e6) break; ancho = Math.round(ancho * .78); }
    const sitio = Math.abs(lado) < .5 ? 'centrado' : `${Math.abs(lado)} cm a la ${lado < 0 ? 'izquierda' : 'derecha'} del centro`;
    if (b) R.push({ lado: l.id, medida: `${W} × ${A} cm, a ${arriba} cm del borde de arriba, ${sitio}`, nombre: `${id}-${l.id}-${W}x${A}cm-a-${arriba}cm-de-arriba-${sitio.replace(/ /g, '-')}.${b.type === 'image/png' ? 'png' : 'webp'}`, blob: b });
  }
  return R;
}
