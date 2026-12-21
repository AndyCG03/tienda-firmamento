import { crearCielo } from './cielo.js';
import { pesos, e, ico, pieza as armarPieza, cantidad, ficha, catalogo, portada as armarPortada, FLOTAN, SECCIONES } from './piezas.js';

// Enlaces antiguos (#p-id) a su página propia
if (location.hash.startsWith('#p-')) history.replaceState(null, '', '/p/' + location.hash.slice(3));

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sinAcentos = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

/* ---------- Génesis 1:3, una vez por visita ---------- */
{
  let visto = false; try { visto = sessionStorage.getItem('luz'); sessionStorage.setItem('luz', '1'); } catch {}
  const g = $('#genesis'), entrada = location.pathname === '/' && !location.hash;
  if (!visto && !quieto && entrada && !location.search) { g.classList.add('va'); const fin = () => g.remove(); g.addEventListener('click', fin); setTimeout(fin, 2300); } else g.remove();
}

const { tienda, productos, personaliza } = await (await fetch('/catalogo.json')).json();
const de = (id) => productos.find((p) => p.id === id);
// Renglón del carrito: producto del catálogo o prenda personalizada
const art = (r) => {
  if (!r.diseno) { const p = de(r.id); return p && !p.agotado ? { ...p, img: `/img/${p.id}-480.webp`, href: `/p/${p.id}`, nota: r.talla ? `Talla ${r.talla}` : p.grupo } : null; }
  const p = personaliza?.activo && personaliza.prendas.find((x) => 'disena-' + x.id === r.id); if (!p) return null;
  return { id: r.id, nombre: `${p.nombre} a tu gusto`, precio: p.precio + p.ladoExtra * (r.lados - 1), img: r.mini, href: `/disena?d=${r.diseno}`, nota: [r.color, r.talla && `talla ${r.talla}`, r.lados > 1 && 'dos lados'].filter(Boolean).join(', '), clave: r.diseno, verso: 'Todo lo que hagáis, hacedlo de ánimo, como al Señor.', cita: 'Colosenses 3:23' };
};
const pieza = (p, op) => armarPieza(p, { gustos, ...op });

/* ---------- Estado ---------- */
let carrito = leer('firmamento.carrito', []).filter((r) => art(r) && r.cantidad > 0);
let gustos = leer('firmamento.gustos', []).filter(de);
const subtotal = () => carrito.reduce((s, r) => s + art(r).precio * r.cantidad, 0);
const envio = () => (!carrito.length || subtotal() >= tienda.envioGratisDesde ? 0 : tienda.costoEnvio);

$$('[data-nombre]').forEach((n) => (n.textContent = tienda.nombre));
if (!tienda.muestra) $$('[data-muestra]').forEach((n) => n.remove());
if (tienda.instagram) $('#redes').innerHTML = `<a href="https://instagram.com/${e(tienda.instagram)}">Instagram</a>`;

let relojAviso;
function avisar(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('si'); clearTimeout(relojAviso); relojAviso = setTimeout(() => a.classList.remove('si'), 2600); }

/* ---------- Piezas ---------- */
for (const [id, html] of Object.entries(armarPortada({ productos, gustos }))) if (!$('#' + id).children.length || gustos.length) $('#' + id).innerHTML = html;
if (!de('playera-estrellas')) $('.noche-producto')?.remove();

/* ---------- Portada ---------- */
const flotan = FLOTAN.map(de).filter(Boolean);
const cielo = crearCielo($('#cielo'), $('#percha'), flotan.map((p) => `/img/${p.id}-corte.webp`), { quieto, forzar: /[?&]prueba/.test(location.search), alListo: () => document.documentElement.classList.add('con-gl') });
let prenda = 0, relojPrenda;
function mostrarPrenda(i) {
  prenda = i; const p = flotan[i], a = $('#prenda-actual');
  a.href = '/p/' + p.id; a.innerHTML = `${e(p.nombre)} <b>${pesos(p.precio)}</b>`;
  $$('#puntos button').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
  cielo?.mostrar(i); if (!cielo) $('#percha img').src = `/img/${p.id}-corte.webp`;
}
mostrarPrenda(0);
if (!quieto) relojPrenda = setInterval(() => { if (!document.hidden && scrollY < innerHeight * 0.6 && !$('#vista-inicio').hidden) mostrarPrenda((prenda + 1) % flotan.length); }, 7000);

/* ---------- Efectos ligados al desplazamiento ---------- */
$('#versogrande').innerHTML = $('#versogrande').textContent.trim().split(/\s+/).map((w) => `<span>${e(w)}</span>`).join(' ');
const palabras = $$('#versogrande span'), aguila = $('#aguila'), vuelo = $('.aguila-prenda');
let pendiente = false;
function alDesplazar() {
  pendiente = false; const alto = innerHeight;
  $('#barra').classList.toggle('solida', scrollY > 30 || $('#vista-inicio').hidden);
  if ($('#vista-inicio').hidden) return;
  const r = aguila.getBoundingClientRect(), a = (alto * 0.35 - r.top) / (r.height - alto * 0.72);
  if (r.top < alto && r.bottom > 0) {
    const n = quieto ? palabras.length : Math.round(a * palabras.length * 1.12);
    palabras.forEach((w, i) => w.classList.toggle('viva', i < n));
    if (!quieto) { vuelo.style.setProperty('--v', `${(0.5 - Math.min(1.1, Math.max(-0.2, a))) * 17}vh`); vuelo.style.setProperty('--g', `${(a - 0.5) * -7}deg`); }
  }
  if (!quieto) for (const f of $$('.foto')) { const b = f.getBoundingClientRect(); if (b.bottom > 0 && b.top < alto) f.style.setProperty('--p', `${((b.top + b.height / 2) / alto - 0.5) * -4}%`); }
}
const pedirDesplazar = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(alDesplazar); } };
addEventListener('scroll', pedirDesplazar, { passive: true }); addEventListener('resize', pedirDesplazar);
document.addEventListener('pointermove', (ev) => {
  const f = ev.target.closest?.('.pieza')?.querySelector('.foto') ?? ev.target.closest?.('.foto'); if (!f) return;
  const b = f.getBoundingClientRect(); f.style.setProperty('--x', `${((ev.clientX - b.left) / b.width) * 100}%`); f.style.setProperty('--y', `${((ev.clientY - b.top) / b.height) * 100}%`);
}, { passive: true });

/* ---------- Salmo 147:4, escribir un nombre con estrellas ---------- */
{
  const c = $('#estrellas'), x = c.getContext('2d'); let W, H, k, S = [], corre = false, visible = false, lineas = [], t0 = 0, previo = 0;
  const azar = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  function medir() {
    const r = c.getBoundingClientRect(); if (!r.width) return; k = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * k; c.height = H * k;
    const n = Math.round(Math.min(620, 260 + (W * H) / 3200));
    S = Array.from({ length: n }, () => { const px = azar() * W, arriba = azar() < 0.72, py = (arriba ? azar() * 0.5 : 0.5 + azar() * 0.5) * H, z = arriba ? azar() : azar() * 0.6; return { x: px, y: py, hx: px, hy: py, r: 0.45 + z * z * z * 2, f: azar() * 6.28, oro: azar() > 0.86, d: azar() }; });
    lineas = []; if (nombre) formar(nombre);
  }
  let nombre = '';
  function formar(t) {
    nombre = t; for (const s of S) { s.tx = null; } lineas = [];
    if (!t) return despertar();
    const o = document.createElement('canvas'), y = o.getContext('2d', { willReadFrequently: true }), an = Math.min(W * 0.9, 1100), al = Math.min(H * 0.3, 260); o.width = an; o.height = al;
    let cuerpo = al * 0.8; y.font = `${cuerpo}px Marcellus`; cuerpo *= Math.min(1, (an * 0.96) / y.measureText(t).width); y.font = `${cuerpo}px Marcellus`; y.textAlign = 'center'; y.textBaseline = 'middle'; y.lineWidth = 1.6; y.strokeText(t, an / 2, al / 2);
    const d = y.getImageData(0, 0, an | 0, al | 0).data, P = [], paso = Math.max(5, cuerpo / 21), w = an | 0;
    for (let j = 0; j < al - 1; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 110 && P.every((q) => (q[0] - i) ** 2 + (q[1] - j) ** 2 > paso * paso)) P.push([i, j]);
    const ox = (W - an) / 2, oy = Math.min(H * 0.07 + 40, 120), libres = [...S].sort((a, b) => a.d - b.d);
    P.slice(0, Math.floor(S.length * 0.86)).forEach((q, i) => { const s = libres[i]; s.tx = q[0] + ox; s.ty = q[1] + oy; s.espera = (q[0] / an) * 0.9; });
    const U = S.filter((s) => s.tx != null); U.forEach((s, i) => { let n = 0; for (let j = i + 1; j < U.length && n < 2; j++) if ((U[j].tx - s.tx) ** 2 + (U[j].ty - s.ty) ** 2 < (paso * 1.45) ** 2) { lineas.push([s, U[j]]); n++; } });
    t0 = performance.now(); despertar();
  }
  function pintar(a) {
    corre = false; const dt = Math.min(0.05, (a - previo) / 1000 || 0.016); previo = a; const seg = (a - t0) / 1000;
    x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, H);
    for (const s of S) {
      const va = s.tx != null && (quieto || seg > (s.espera ?? 0)), dx = va ? s.tx : s.hx, dy = va ? s.ty : s.hy, v = quieto ? 1 : 1 - Math.exp(-dt * 3.4);
      s.x += (dx - s.x) * v; s.y += (dy - s.y) * v;
      const b = quieto ? 0.85 : 0.55 + 0.45 * Math.sin(a / 900 + s.f), r = va ? Math.max(1.25, s.r) : s.r;
      x.globalAlpha = va ? 0.75 + 0.25 * b : b; x.fillStyle = va || s.oro ? '#ffe3a1' : '#fff'; x.beginPath(); x.arc(s.x, s.y, r, 0, 7); x.fill();
      if (r > 1.6) { x.globalAlpha *= 0.4; x.fillRect(s.x - r * 4, s.y - 0.3, r * 8, 0.6); x.fillRect(s.x - 0.3, s.y - r * 4, 0.6, r * 8); }
    }
    if (lineas.length && (seg > 1.7 || quieto)) { x.globalAlpha = quieto ? 0.35 : Math.min(0.35, (seg - 1.7) * 0.3); x.strokeStyle = '#ffe3a1'; x.lineWidth = 0.7; x.beginPath(); for (const [p, q] of lineas) { x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); } x.stroke(); }
    x.globalAlpha = 1; if (!quieto) despertar();
  }
  const despertar = () => { if (!corre && visible && !document.hidden) { corre = true; requestAnimationFrame(pintar); } };
  new ResizeObserver(() => { medir(); despertar(); }).observe(c);
  new IntersectionObserver(([v]) => { visible = v.isIntersecting; previo = performance.now(); despertar(); }).observe(c);
  document.addEventListener('visibilitychange', despertar);
  $('#nombrar').addEventListener('submit', (ev) => {
    ev.preventDefault(); const t = $('#tu-nombre').value.trim(); if (!t) return $('#tu-nombre').focus();
    formar(t); $('#tu-nombre').blur(); $('#noche').scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
  });
}

/* ---------- Carrito ---------- */
function guardarCarrito() {
  guardar('firmamento.carrito', carrito); const n = carrito.reduce((s, r) => s + r.cantidad, 0), c = $('#cuenta');
  c.hidden = !n; c.textContent = n; $('#abrir-carrito').setAttribute('aria-label', `Abrir carrito, ${n} ${n === 1 ? 'pieza' : 'piezas'}`);
}
function pintarCarrito() {
  const falta = tienda.envioGratisDesde - subtotal(), c = $('#carrito');
  c.innerHTML = `<header><h2>Tu carrito</h2><form method="dialog"><button class="cerrar" aria-label="Cerrar">${ico('cerrar')}</button></form></header>` + (carrito.length
    ? `<div class="sube">${falta > 0 ? `Te faltan <b>${pesos(falta)}</b> para el envío gratis.` : '<b>Tu envío es gratis.</b>'}<i style="--a:${Math.min(100, (subtotal() / tienda.envioGratisDesde) * 100)}%"></i></div>
      <ul>${carrito.map((r, i) => { const p = art(r); return `<li><img src="${e(p.img)}" alt="" width="84" height="105"><a href="${e(p.href)}">${e(p.nombre)}</a><b>${pesos(p.precio * r.cantidad)}</b><small>${e(p.nota)}</small>${cantidad(r.cantidad, `data-renglon="${i}"`)}<button class="quitar" data-quitar="${i}" aria-label="Quitar ${e(p.nombre)}">Quitar</button></li>`; }).join('')}</ul>
      <footer>${sumas()}<a class="boton" href="/pagar">Continuar al pago</a></footer>`
    : `<div class="vacio" style="padding:30px 22px"><p>Aún no agregas nada.</p><a class="boton" href="/catalogo">Ver el catálogo</a></div>`);
}
const sumas = () => `<div><p class="suma"><span>Subtotal</span><span>${pesos(subtotal())}</span></p><p class="suma"><span>Envío</span><span>${envio() ? pesos(envio()) : 'Gratis'}</span></p><p class="suma total"><span>Total</span><span>${pesos(subtotal() + envio())} MXN</span></p></div>`;
async function agregar(nuevo, desde, origen) {
  const r = !nuevo.diseno && carrito.find((c) => c.id === nuevo.id && c.talla === nuevo.talla); if (r) r.cantidad = Math.min(20, r.cantidad + nuevo.cantidad); else carrito.push(nuevo);
  guardar('firmamento.carrito', carrito); const a = art(nuevo), alto = $('#abrir-carrito').getBoundingClientRect();
  if (!quieto) { try { const { empacar } = await import('./empaque.js'); const i = new Image(); i.src = a.img; await Promise.race([i.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 700))]); await empacar({ img: a.img, origen: origen?.getBoundingClientRect(), destino: alto, ...(nuevo.diseno ? { verso: a.verso, cita: a.cita } : a.tipo === 'ropa' ? { verso: 'Vestíos pues, como escogidos de Dios.', cita: 'Colosenses 3:12' } : { verso: 'Todas vuestras cosas sean hechas con caridad.', cita: '1 Corintios 16:14' }) }); } catch {} }
  guardarCarrito(); const c = $('#cuenta'); c.classList.remove('late'); void c.offsetWidth; c.classList.add('late'); avisar('Agregado al carrito'); desde?.focus?.({ preventScroll: true });
}

/* ---------- Vistas ---------- */
const V = $('#vista');
let grupo = '', orden = 'nuevo', desmontar = null, almacen = false;
const vistas = {
  catalogo(ruta = location.pathname) { V.innerHTML = catalogo(ruta, { productos, gustos, grupo, orden }); },
  favoritos() {
    V.innerHTML = `<h1>Favoritos</h1>` + (gustos.length ? `<div class="rejilla" style="margin-top:34px">${gustos.map(de).map((p) => pieza(p, { nivel: 'h2' })).join('')}</div>` : `<div class="vacio"><p>Toca el corazón de una prenda para guardarla aquí.</p><a class="boton" href="/catalogo">Ver el catálogo</a></div>`);
  },
  producto(p) { V.innerHTML = ficha(p, { tienda, productos, gustos }); },
  perdida() { V.innerHTML = `<h1>No encontramos esta página</h1><div class="vacio"><p>Puede que el producto ya no esté a la venta.</p><a class="boton" href="/catalogo">Ver el catálogo</a></div>`; },
  envios() {
    V.innerHTML = `<div class="prosa"><h1>Envíos y cambios</h1><h2>Envíos</h2><p>Enviamos a todo México. Tu pedido llega en ${e(tienda.diasEntrega)}.</p><p>El envío cuesta ${pesos(tienda.costoEnvio)} y es gratis en compras desde ${pesos(tienda.envioGratisDesde)}.</p><h2>Cambios</h2><p>Si la talla no te quedó, tienes ${tienda.diasCambio} días desde que recibes el pedido para cambiarla. La pieza debe venir sin usar y con etiquetas.</p>${tienda.muestra ? '<p class="muestra">Costos y plazos de muestra. Confirma los tuyos antes de abrir la tienda.</p>' : ''}</div>`;
  },
  tallas() {
    V.innerHTML = `<div class="prosa"><h1>Guía de tallas</h1><p style="margin-top:18px">Mide una prenda que te quede bien, extendida sobre una mesa, y compárala. Medidas en centímetros.</p><table><thead><tr><th>Talla</th><th>Ancho de pecho</th><th>Largo</th><th>Manga</th></tr></thead><tbody>${[['CH', 53, 69, 21], ['M', 56, 72, 22], ['G', 59, 75, 23], ['XG', 62, 78, 24]].map((f) => `<tr>${f.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>${tienda.muestra ? '<p class="muestra">Medidas de muestra para playeras. Cámbialas por las de tu proveedor.</p>' : ''}</div>`;
  },
  privacidad() {
    V.innerHTML = `<div class="prosa"><h1>Aviso de privacidad</h1><p style="margin-top:18px">${e(tienda.nombre)} usa tu nombre, correo, teléfono y dirección solo para cobrar, preparar y entregar tu pedido, y para responderte si nos escribes.</p><p>El pago se procesa en Mercado Pago. No vemos ni guardamos los datos de tu tarjeta.</p><p>Tu carrito y tus favoritos se guardan en tu propio navegador. Puedes pedir acceso, corrección o eliminación de tus datos cuando quieras.</p>${tienda.muestra ? '<p class="muestra">Borrador. Antes de abrir, agrega el nombre legal del responsable, su domicilio y un medio de contacto.</p>' : ''}</div>`;
  },
  async disena() {
    V.innerHTML = '<div class="estudio"><p class="invita">Preparando tu estudio…</p></div>';
    if (!$('link[href="/disena.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/disena.css'; const ok = new Promise((f) => (l.onload = l.onerror = f)); document.head.append(l); await ok; }
    const { montar } = await import('./disena.js'); if (location.pathname !== '/disena') return;
    const cerrar = await montar(V, { personaliza, tienda, avisar, quieto, editar: new URLSearchParams(location.search).get('d'), agregar: (r, b) => agregar(r, b, $('#prenda3')) });
    if (location.pathname !== '/disena') cerrar(); else desmontar = cerrar;
  },
  pagar() {
    if (!carrito.length) { V.innerHTML = `<h1>Pago</h1><div class="vacio"><p>Tu carrito está vacío.</p><a class="boton" href="/catalogo">Ver el catálogo</a></div>`; return; }
    const estados = 'Aguascalientes,Baja California,Baja California Sur,Campeche,Chiapas,Chihuahua,Ciudad de México,Coahuila,Colima,Durango,Estado de México,Guanajuato,Guerrero,Hidalgo,Jalisco,Michoacán,Morelos,Nayarit,Nuevo León,Oaxaca,Puebla,Querétaro,Quintana Roo,San Luis Potosí,Sinaloa,Sonora,Tabasco,Tamaulipas,Tlaxcala,Veracruz,Yucatán,Zacatecas'.split(',');
    const campo = (id, t, at = '', c = '') => `<div class="campo ${c}"><label for="${id}">${t}</label><input id="${id}" name="${id}" ${at}><p class="error" hidden></p></div>`;
    V.innerHTML = `<h1>Pago</h1><form class="pagar" id="pago" novalidate><div>
      <section><h2>Contacto</h2><div class="campos">${campo('nombre', 'Nombre y apellido', 'autocomplete="name" required')}${campo('correo', 'Correo', 'type="email" autocomplete="email" required', 'm')}${campo('telefono', 'Teléfono (10 dígitos)', 'type="tel" inputmode="numeric" autocomplete="tel-national" required', 'm')}</div></section>
      <section><h2>Dirección de envío</h2><div class="campos">${campo('calle', 'Calle y número', 'autocomplete="address-line1" required')}${campo('colonia', 'Colonia', 'autocomplete="address-line2" required', 'm')}${campo('cp', 'Código postal', 'inputmode="numeric" maxlength="5" autocomplete="postal-code" required', 'm')}${campo('ciudad', 'Ciudad o municipio', 'autocomplete="address-level2" required', 'm')}
        <div class="campo m"><label for="estado">Estado</label><select id="estado" name="estado" autocomplete="address-level1" required><option value="">Elige tu estado</option>${estados.map((s) => `<option>${s}</option>`).join('')}</select><p class="error" hidden></p></div>${campo('referencias', 'Referencias para el repartidor (opcional)')}</div></section>
      <section><h2>Forma de pago</h2><div class="medios" id="medios"><p>Buscando formas de pago…</p></div></section></div>
      <aside class="resumen"><h2>Tu pedido</h2><ul>${carrito.map((r) => { const p = art(r); return `<li><img src="${e(p.img)}" alt="" width="52" height="65"><span>${r.cantidad} × ${e(p.nombre)}${r.diseno || r.talla ? `, ${e(p.nota.toLowerCase())}` : ''}</span><b>${pesos(p.precio * r.cantidad)}</b></li>`; }).join('')}</ul>${sumas()}<button class="boton" disabled>Confirmar pedido</button><p class="error" id="fallo" role="alert" hidden></p></aside></form>`;
    medios();
  },
  gracias() {
    let o = null; try { o = JSON.parse(sessionStorage.getItem('pedido')); } catch {}
    const estado = new URLSearchParams(location.search).get('pago');
    if (estado === 'fallo') { V.innerHTML = `<div class="gracias"><h1>El pago no se completó</h1><p>No se hizo ningún cargo. Tu carrito sigue guardado para que lo intentes otra vez.</p><a class="boton" href="/pagar">Volver al pago</a></div>`; return; }
    if (!o) { V.innerHTML = `<div class="gracias"><h1>No hay un pedido reciente</h1><a class="boton" href="/catalogo">Ver el catálogo</a></div>`; return; }
    if (estado) { carrito = []; guardarCarrito(); }
    const wa = tienda.whatsapp && `https://wa.me/${tienda.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(o.texto)}`;
    const t = estado === 'pendiente' ? ['Tu pago está pendiente', 'Mercado Pago nos avisa cuando se acredite. Si elegiste OXXO, paga con la ficha que te dieron.'] : estado ? ['Gracias por tu compra', 'Recibimos el aviso de Mercado Pago. Te escribiremos con tu guía de envío.'] : wa ? ['Un último paso', 'Envíanos el pedido por WhatsApp y te confirmamos el total y la forma de pago.'] : ['Pedido de prueba listo', 'Todavía no hay una forma de pago conectada, así que no se envió ni se cobró nada. Así se verá el pedido:'];
    V.innerHTML = `<div class="gracias"><h1>${t[0]}</h1><p>${t[1]}</p><pre id="texto-pedido"></pre>${wa ? `<a class="boton" href="${e(wa)}">Enviar por WhatsApp</a>` : '<a class="boton" href="/">Volver al inicio</a>'}</div>`;
    $('#texto-pedido').textContent = o.texto;
    if (o.disenos?.length) { // sin almacén conectado, el cliente comparte sus archivos de impresión
      const c = document.createElement('div'); c.className = 'disenos'; c.innerHTML = '<h2>Archivos de tu diseño</h2><p>Guárdalos y envíalos junto con tu pedido para que lo imprimamos.</p><p class="muestra">Preparando tus archivos…</p>'; $('#texto-pedido').after(c);
      import('./disena.js').then(async ({ archivosDe }) => { for (const id of o.disenos) for (const a of await archivosDe(id, personaliza)) { const b = document.createElement('button'); b.className = 'boton claro'; b.textContent = `Guardar ${a.lado} (${id})`; b.onclick = async () => { const f = new File([a.blob], a.nombre, { type: a.blob.type }); if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { return await navigator.share({ files: [f] }); } catch { return; } } const l = document.createElement('a'); l.href = URL.createObjectURL(a.blob); l.download = a.nombre; l.click(); }; c.append(b); } c.querySelector('.muestra')?.remove(); });
    }
  },
};

async function medios() {
  let mp = false; try { const r = await fetch('/api/pagar', { signal: AbortSignal.timeout(6000) }); if (r.ok) { const j = await r.json(); mp = j.listo; almacen = j.archivos; } } catch {}
  const m = $('#medios'); if (!m) return; const L = [];
  if (mp) L.push(['mp', 'Mercado Pago', 'Tarjeta, OXXO, transferencia SPEI o saldo.']);
  if (tienda.whatsapp) L.push(['wa', 'Acordar por WhatsApp', 'Te mandamos los datos para transferir o depositar.']);
  if (!L.length) L.push(['prueba', 'Pedido de prueba', 'Aún no hay cobro conectado. Puedes recorrer el proceso sin pagar.']);
  m.innerHTML = L.map(([v, t, d], i) => `<label><input type="radio" name="medio" value="${v}" ${i ? '' : 'checked'}><b>${t}</b><small>${d}</small></label>`).join('');
  const b = $('#pago .boton'); b.disabled = false; const poner = () => (b.textContent = $('#pago [name=medio]:checked').value === 'mp' ? 'Pagar con Mercado Pago' : 'Confirmar pedido'); poner(); m.addEventListener('change', poner);
}
const reglas = { correo: [/^\S+@\S+\.\S+$/, 'Escribe un correo como nombre@correo.com.'], telefono: [/^\d{10}$/, 'Escribe los 10 dígitos, con lada.'], cp: [/^\d{5}$/, 'El código postal tiene 5 dígitos.'] };
function revisar(c) {
  const v = ['telefono', 'cp'].includes(c.name) ? c.value.replace(/\D/g, '').replace(/^52(?=\d{10}$)/, '') : c.value.trim(), er = c.parentElement.querySelector('.error');
  const m = c.required && !v ? 'Falta este dato.' : reglas[c.name] && !reglas[c.name][0].test(v) ? reglas[c.name][1] : '';
  er.textContent = m; er.hidden = !m; c.setAttribute('aria-invalid', !!m); return m ? null : v;
}
async function confirmar(f) {
  const campos = $$('.campo input,.campo select', f), d = {}; let malo; for (const c of campos) { const v = revisar(c); if (v === null) malo ??= c; else d[c.name] = v; } if (malo) return malo.focus();
  const folio = 'F-' + Date.now().toString(36).toUpperCase(), medio = f.elements.medio.value, b = $('.boton', f);
  const disenos = [...new Set(carrito.map((r) => r.diseno).filter(Boolean))], ligas = [];
  if (disenos.length && almacen) {
    const antes = b.textContent; b.disabled = true; b.textContent = 'Guardando tus diseños…'; $('#fallo').hidden = true;
    try { const { archivosDe } = await import('./disena.js'); for (const id of disenos) for (const a of await archivosDe(id, personaliza)) { const r = await fetch(`/api/diseno?id=${id}&lado=${a.lado}`, { method: 'POST', headers: { 'content-type': a.blob.type }, body: a.blob }), j = await r.json(); if (!r.ok) throw new Error(j.error); ligas.push(`${id} ${a.lado}: ${j.url}`); } }
    catch { b.disabled = false; b.textContent = antes; const p = $('#fallo'); p.textContent = 'No pudimos guardar tus diseños. Revisa tu conexión e intenta de nuevo.'; p.hidden = false; return; }
    b.disabled = false; b.textContent = antes;
  }
  const texto = [`Pedido ${folio}`, ...carrito.map((r) => `${r.cantidad} × ${art(r).nombre}${r.diseno ? ` (${r.diseno}), ${art(r).nota}` : r.talla ? `, talla ${r.talla}` : ''}: ${pesos(art(r).precio * r.cantidad)}`), `Envío: ${envio() ? pesos(envio()) : 'gratis'}`, `Total: ${pesos(subtotal() + envio())} MXN`, '', d.nombre, `${d.calle}, ${d.colonia}`, `${d.cp} ${d.ciudad}, ${d.estado}`, ...(d.referencias ? [d.referencias] : []), `Tel. ${d.telefono}`, d.correo, ...(ligas.length ? ['', 'Archivos de impresión:', ...ligas] : [])].join('\n');
  try { sessionStorage.setItem('pedido', JSON.stringify({ folio, texto, disenos: ligas.length ? [] : disenos })); } catch {}
  if (medio === 'mp') {
    b.disabled = true; b.textContent = 'Abriendo Mercado Pago…'; $('#fallo').hidden = true;
    try {
      const r = await fetch('/api/pagar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ folio, cliente: d, renglones: carrito.map(({ mini, ...r }) => r) }) }), j = await r.json();
      if (!r.ok) throw new Error(j.error); location.href = j.url;
    } catch (x) { b.disabled = false; b.textContent = 'Pagar con Mercado Pago'; const p = $('#fallo'); p.textContent = x.message && !/fetch|JSON/i.test(x.message) ? x.message : 'No hay conexión con el pago. Revisa tu internet e intenta de nuevo.'; p.hidden = false; }
    return;
  }
  carrito = []; guardarCarrito(); ir('/gracias');
}

/* ---------- Rutas ---------- */
const TITULO = 'Ropa y materiales cristianos'; const alturas = new Map(); let aqui = null;
history.scrollRestoration = 'manual';
function leerRuta() {
  const r = location.pathname.replace(/\/$/, '') || '/', id = r.startsWith('/p/') && decodeURIComponent(r.slice(3));
  if (r === '/') return { r, vista: null };
  if (id !== false) return { r, vista: de(id) ? 'producto' : 'perdida', p: de(id) };
  if (SECCIONES[r]) return { r, vista: 'catalogo' };
  return { r, vista: ['disena', 'favoritos', 'envios', 'tallas', 'privacidad', 'pagar', 'gracias'].includes(r.slice(1)) ? r.slice(1) : 'perdida' };
}
function ruta({ primera = false, volver = false } = {}) {
  const { r, vista, p } = leerRuta(), alto = alturas.get(r) ?? 0; if (aqui && aqui !== r) grupo = '';
  const seccion = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  $$('dialog[open]').forEach((d) => d.close());
  const cambiar = () => {
    desmontar?.(); desmontar = null;
    $('#vista-inicio').hidden = !!vista; V.hidden = !vista;
    document.documentElement.style.scrollBehavior = 'auto';
    if (vista) vistas[vista](p);
    document.title = `${p ? p.nombre : vista === 'disena' ? 'Diseña tu playera' : vista ? $('h1', V)?.textContent : TITULO} | ${tienda.nombre}`;
    if (volver) scrollTo(0, alto); else if (!vista && seccion) seccion.scrollIntoView(); else if (!primera) scrollTo(0, 0);
    if (vista && !primera) V.focus({ preventScroll: true });
    requestAnimationFrame(() => (document.documentElement.style.scrollBehavior = '')); alDesplazar();
  };
  if (!primera && aqui !== r && document.startViewTransition && !quieto) {
    const f = p && $$('a.foto').find((n) => { const b = n.getBoundingClientRect(); return n.getAttribute('href') === r && b.width && b.bottom > 0 && b.top < innerHeight; });
    if (f) f.style.viewTransitionName = 'prenda'; document.startViewTransition(() => { if (f) f.style.viewTransitionName = ''; cambiar(); });
  } else cambiar();
  aqui = r;
}
function ir(destino) {
  const u = new URL(destino, location.href); alturas.set(aqui, scrollY);
  const blanco = u.pathname === location.pathname && u.hash && document.getElementById(u.hash.slice(1));
  if (blanco) { $$('dialog[open]').forEach((d) => d.close()); blanco.focus({ preventScroll: true }); return blanco.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth' }); }
  if (u.pathname === '/disena' && u.search && location.pathname === '/disena') { location.href = u; return; }
  if (u.href !== location.href) history.pushState(null, '', u); ruta();
}
addEventListener('popstate', () => { ruta({ volver: true }); });
addEventListener('scroll', () => { if (aqui) alturas.set(aqui, scrollY); }, { passive: true });
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[href]'); if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || a.target || a.origin !== location.origin) return;
  ev.preventDefault(); ir(a.href);
});

/* ---------- Eventos ---------- */
$('#abrir-carrito').onclick = () => { pintarCarrito(); $('#carrito').showModal(); };
$('#abrir-menu').onclick = () => $('#menu').showModal();
$('#abrir-buscar').onclick = () => { $('#buscador').showModal(); $('#q').value = ''; buscar(); $('#q').focus(); };
function buscar() {
  const q = sinAcentos($('#q').value.trim()), L = productos.filter((p) => !q || sinAcentos(`${p.nombre} ${p.grupo} ${p.tipo} ${p.cita} ${p.verso} ${p.detalle}`).includes(q)).slice(0, q ? 9 : 6);
  $('#resultados').innerHTML = L.length ? L.map((p) => `<a href="/p/${e(p.id)}"><img src="/img/${e(p.id)}-480.webp" alt="" width="60" height="75"><span>${e(p.nombre)}</span><b>${pesos(p.precio)}</b><small>${e(p.cita)}</small></a>`).join('') : '<p>No encontramos nada con esas palabras. Prueba con “sudadera” o “Salmo”.</p>';
}
$('#q').oninput = buscar; $('#buscador form').onsubmit = (ev) => { if (ev.submitter?.ariaLabel !== 'Cerrar' || document.activeElement === $('#q')) { ev.preventDefault(); const a = $('#resultados a'); if (a && $('#q').value.trim()) ir(a.href); else $('#buscador').close(); } };
$$('dialog').forEach((d) => d.addEventListener('click', (ev) => { if (ev.target === d) d.close(); }));

document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button,a'); if (!b) return; const d = b.dataset;
  if (d.prenda) { clearInterval(relojPrenda); mostrarPrenda(+d.prenda); }
  if (d.mueve) { const c = $('#carril'); c.scrollBy({ left: +d.mueve * (c.firstElementChild.offsetWidth + 20), behavior: quieto ? 'auto' : 'smooth' }); }
  if (d.gusta) { const si = !gustos.includes(d.gusta); gustos = si ? [...gustos, d.gusta] : gustos.filter((g) => g !== d.gusta); guardar('firmamento.gustos', gustos); $$(`[data-gusta="${d.gusta}"]`).forEach((x) => x.setAttribute('aria-pressed', si)); avisar(si ? 'Guardado en favoritos' : 'Quitado de favoritos'); if (!si && location.pathname === '/favoritos') vistas.favoritos(); }
  if (d.grupo) { grupo = grupo === d.grupo ? '' : d.grupo; const x = $('.controles').scrollLeft; vistas.catalogo(); $('.controles').scrollLeft = x; $(`[data-grupo="${d.grupo}"]`)?.focus({ preventScroll: true }); }
  if (d.compartir != null) compartir();
  if (d.renglon != null) { const r = carrito[d.renglon]; r.cantidad = Math.min(20, r.cantidad + +d.paso); if (!r.cantidad) carrito.splice(d.renglon, 1); guardarCarrito(); pintarCarrito(); }
  if (d.quitar != null) { carrito.splice(d.quitar, 1); guardarCarrito(); pintarCarrito(); }
  if (d.cuantos != null) { const o = b.parentElement.querySelector('output'); o.textContent = Math.min(20, Math.max(1, +o.textContent + +d.paso)); }
});
async function compartir() {
  const url = location.origin + location.pathname, title = $('h1', V).textContent;
  if (navigator.share) { try { await navigator.share({ title, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); avisar('Enlace copiado'); } catch { avisar(url); }
}
document.addEventListener('change', (ev) => { if (ev.target.id === 'orden') { orden = ev.target.value; vistas.catalogo(); $('#orden').focus(); } if (ev.target.name === 'talla') $('#falta-talla')?.setAttribute('hidden', ''); });
document.addEventListener('focusout', (ev) => { if (ev.target.closest?.('#pago .campo') && ev.target.value) revisar(ev.target); });
document.addEventListener('submit', (ev) => {
  if (ev.target.id === 'comprar') {
    ev.preventDefault(); const p = de(ev.target.dataset.id), t = new FormData(ev.target).get('talla') ?? '';
    if (p.tallas.length && !t) { $('#falta-talla').hidden = false; $('[name=talla]').focus(); return; }
    agregar({ id: p.id, talla: t, cantidad: +$('.cant output', ev.target).textContent }, ev.submitter, $('.ficha .foto img'));
  }
  if (ev.target.id === 'pago') { ev.preventDefault(); confirmar(ev.target); }
});

guardarCarrito();
ruta({ primera: true });
if (/[?&]prueba/.test(location.search)) window.__cielo = cielo;
