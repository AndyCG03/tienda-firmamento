// Plantillas compartidas: las usa el navegador y también construir.mjs para dejar lista cada página.
export const pesos = (n) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n);
export const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const ico = (n, c = '') => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const foto = (id, sizes, alt = '', extra = 'loading="lazy"') => `<img src="/img/${e(id)}-800.webp" srcset="/img/${e(id)}-480.webp 480w, /img/${e(id)}-800.webp 800w, /img/${e(id)}-1200.webp 1200w" sizes="${sizes}" width="800" height="1000" alt="${e(alt)}" ${extra}>`;
const corto = (t) => (t.length > 92 ? t.slice(0, 92).replace(/[\s,;:]+\S*$/, '') + '…' : t);

export const pieza = (p, { gustos = [], sizes = '(max-width:1000px) 48vw, 24vw', nivel = 'h3' } = {}) => `<article class="pieza${p.agotado ? ' agotado' : ''}">
  <a class="foto" href="/p/${e(p.id)}" tabindex="-1" aria-hidden="true">${foto(p.id, sizes)}<q>${e(corto(p.verso))}</q>${p.agotado ? '<b class="sello">Agotado</b>' : ''}</a>
  <${nivel}><a href="/p/${e(p.id)}">${e(p.nombre)}</a></${nivel}><p><b>${pesos(p.precio)}</b><cite>${e(p.cita)}</cite></p>
  <button class="gusta" data-gusta="${e(p.id)}" aria-pressed="${gustos.includes(p.id)}" aria-label="Guardar ${e(p.nombre)} en favoritos">${ico('corazon')}</button></article>`;

export const cantidad = (n, at) => `<div class="cant"><button type="button" ${at} data-paso="-1" aria-label="Quitar uno">−</button><output>${n}</output><button type="button" ${at} data-paso="1" aria-label="Agregar uno">+</button></div>`;

export function ficha(p, { tienda, productos, gustos = [] }) {
  const otras = productos.filter((o) => o.id !== p.id && o.tipo === p.tipo && !o.agotado).slice(0, 4);
  const si = gustos.includes(p.id), base = p.tipo === 'ropa' ? ['/ropa', 'Ropa'] : ['/materiales', 'Materiales'];
  return `<a class="volver" href="${base[0]}">${ico('izq')} ${base[1]}</a><div class="ficha"><div class="foto" style="view-transition-name:prenda">${foto(p.id, '(max-width:760px) 100vw, 50vw', `${p.nombre}. ${p.detalle}`, 'fetchpriority="high"')}</div>
    <form id="comprar" data-id="${e(p.id)}" novalidate><h1>${e(p.nombre)}</h1><p class="precio">${pesos(p.precio)}</p>
    <blockquote>${e(p.verso)}<cite>${e(p.cita)}</cite></blockquote><p>${e(p.detalle)}</p>
    ${p.tallas.length ? `<fieldset><legend>Talla</legend><div class="tallas">${p.tallas.map((t) => `<label><input type="radio" name="talla" value="${e(t)}" ${p.tallas.length === 1 ? 'checked' : ''}><span>${e(t)}</span></label>`).join('')}</div><p class="error" id="falta-talla" role="alert" hidden>Elige una talla para agregarla.</p>${p.tallas.length > 1 ? '<p><a class="enlace" href="/tallas">Guía de tallas</a></p>' : ''}</fieldset>` : '<div class="aire"></div>'}
    ${p.agotado ? '<button class="boton" disabled>Agotado</button>' : `<div class="compra">${cantidad(1, 'data-cuantos')}<button class="boton">Agregar al carrito</button></div>`}
    <div class="extras"><button type="button" class="enlace" data-gusta="${e(p.id)}" aria-pressed="${si}">${ico('corazon')} Favoritos</button><button type="button" class="enlace" data-compartir>${ico('compartir')} Compartir</button></div>
    <div class="detalles"><details open><summary>Material</summary><p>${e(p.material)}.</p></details><details><summary>Envío</summary><p>Llega en ${e(tienda.diasEntrega)} a todo México. Cuesta ${pesos(tienda.costoEnvio)} y es gratis desde ${pesos(tienda.envioGratisDesde)}.</p></details><details><summary>Cambios</summary><p>Tienes ${e(tienda.diasCambio)} días para cambiar tu pieza sin usar y con etiquetas.</p></details></div></form></div>
    ${otras.length ? `<section class="mas"><h2>También te puede gustar</h2><div class="rejilla">${otras.map((o) => pieza(o, { gustos })).join('')}</div></section>` : ''}`;
}

// Lo que la portada muestra, listo desde el HTML para que nada salte al cargar
export function portada({ productos, gustos = [] }) {
  const de = (id) => productos.find((p) => p.id === id), unir = (L, f) => L.map(de).filter(Boolean).map(f).join('');
  const fruto = ['Amor', 'Gozo', 'Paz', 'Paciencia', 'Benignidad', 'Bondad', 'Fe', 'Mansedumbre', 'Templanza'].map((t) => `<span>${t}${ico('estrella', 'lleno')}</span>`).join('');
  const flotan = FLOTAN.map(de).filter(Boolean), noche = de('playera-estrellas');
  return {
    'rejilla-ropa': unir(['rompevientos-valiente', 'playera-luz', 'gorra-estrella', 'sudadera-aurora', 'vestido-manto'], (p, i) => pieza(p, i ? { gustos } : { gustos, sizes: '(max-width:1000px) 100vw, 48vw' })),
    carril: productos.filter((p) => p.tipo === 'materiales').map((p) => pieza(p, { gustos, sizes: '(max-width:760px) 72vw, 27vw' })).join(''),
    cinta: fruto.repeat(4),
    puntos: flotan.map((p, i) => `<button data-prenda="${i}" aria-label="${e(p.nombre)}" aria-pressed="${!i}">${ico('estrella', 'lleno')}</button>`).join(''),
    'prenda-actual': flotan[0] ? `${e(flotan[0].nombre)} <b>${pesos(flotan[0].precio)}</b>` : '',
    'noche-dato': noche ? `<span>${e(noche.nombre)}</span><b>${pesos(noche.precio)}</b>` : '',
  };
}
export const FLOTAN = ['sudadera-aguila', 'playera-luz', 'gorra-estrella'];

export const SECCIONES = { '/catalogo': 'Todo', '/ropa': 'Ropa', '/materiales': 'Materiales' };
export function catalogo(ruta, { productos, gustos = [], grupo = '', orden = 'nuevo' }) {
  const seccion = SECCIONES[ruta], tipo = seccion === 'Todo' ? '' : seccion.toLowerCase(), base = productos.filter((p) => !tipo || p.tipo === tipo);
  const L = base.filter((p) => !grupo || p.grupo === grupo);
  if (orden === 'menor') L.sort((a, b) => a.precio - b.precio); if (orden === 'mayor') L.sort((a, b) => b.precio - a.precio);
  return `<h1>${e(grupo || (seccion === 'Todo' ? 'Todo el catálogo' : seccion))}</h1><div class="controles">${Object.entries(SECCIONES).map(([r, t]) => `<a href="${r}" ${r === ruta && !grupo ? 'aria-current="page"' : ''}>${t}</a>`).join('')}${[...new Set(base.map((p) => p.grupo))].map((g) => `<button data-grupo="${e(g)}" aria-pressed="${g === grupo}">${e(g)}</button>`).join('')}
    <select id="orden" aria-label="Ordenar">${[['nuevo', 'Lo más nuevo'], ['menor', 'Menor precio'], ['mayor', 'Mayor precio']].map(([v, t]) => `<option value="${v}" ${v === orden ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div class="rejilla">${L.map((p) => pieza(p, { gustos, nivel: 'h2' })).join('')}</div>`;
}
