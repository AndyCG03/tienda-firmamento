// Cobro con Mercado Pago (Checkout Pro, API de Orders).
// Única función del sitio: todo lo demás es estático. Requiere la variable MP_ACCESS_TOKEN.
import { randomUUID } from 'node:crypto';

const json = (cuerpo, status = 200) =>
  new Response(JSON.stringify(cuerpo), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const texto = (v, max = 120) => String(v ?? '').trim().slice(0, max);

// Los precios salen siempre del catálogo, nunca de lo que mande el navegador.
export function armarPedido(renglones, datos) {
  if (!Array.isArray(renglones) || !renglones.length || renglones.length > 40) return null;
  const items = [];
  for (const r of renglones) {
    const cantidad = Number(r?.cantidad), pers = String(r?.id ?? '').startsWith('disena-') && datos.personaliza?.activo && datos.personaliza.prendas.find((x) => 'disena-' + x.id === r.id);
    if (pers) { // prenda personalizada: base más el costo del segundo lado
      const lados = Number(r.lados), talla = pers.tallas.length ? r.talla : '';
      if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20 || !(lados >= 1 && lados <= pers.lados.length && Number.isInteger(lados)) || (pers.tallas.length && !pers.tallas.includes(talla)) || !/^D-[A-Z0-9]{6,16}$/.test(r.diseno ?? '')) return null;
      const color = texto(r.color, 24).replace(/[^\p{L}\d #]/gu, '');
      items.push({ title: `${pers.nombre} personalizada ${r.diseno}, ${color}${talla ? `, talla ${talla}` : ''}, ${lados} ${lados > 1 ? 'lados' : 'lado'}`, unit_price: (pers.precio + pers.ladoExtra * (lados - 1)).toFixed(2), quantity: cantidad });
      continue;
    }
    const p = datos.productos.find((x) => x.id === r?.id);
    if (!p || p.agotado || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) return null;
    if (p.tallas.length && !p.tallas.includes(r.talla)) return null;
    items.push({ title: p.nombre + (p.tallas.length ? `, talla ${r.talla}` : ''), unit_price: p.precio.toFixed(2), quantity: cantidad });
  }
  const subtotal = items.reduce((s, i) => s + Number(i.unit_price) * i.quantity, 0);
  const envio = subtotal >= datos.tienda.envioGratisDesde ? 0 : datos.tienda.costoEnvio;
  if (envio) items.push({ title: 'Envío a domicilio', unit_price: envio.toFixed(2), quantity: 1 });
  return { items, total: subtotal + envio };
}

export function GET() {
  return json({ listo: Boolean(process.env.MP_ACCESS_TOKEN), archivos: Boolean(process.env.BLOB_READ_WRITE_TOKEN) });
}

export async function POST(request) {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) return json({ error: 'El pago en línea todavía no está conectado.' }, 503);

  let cuerpo;
  try { cuerpo = await request.json(); } catch { return json({ error: 'El pedido llegó incompleto. Vuelve a intentarlo.' }, 400); }
  const sitio = new URL(request.url).origin;
  const datos = await fetch(`${sitio}/catalogo.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!datos) return json({ error: 'No pudimos revisar los precios. Intenta de nuevo en un momento.' }, 502);
  const pedido = armarPedido(cuerpo?.renglones, datos);
  if (!pedido) return json({ error: 'Un producto del carrito ya no está disponible. Revisa tu carrito.' }, 400);

  const c = cuerpo.cliente ?? {};
  const tel = texto(c.telefono, 20).replace(/\D/g, '');
  if (!/^\S+@\S+\.\S+$/.test(texto(c.correo)) || tel.length !== 10 || !/^\d{5}$/.test(texto(c.cp)) || !texto(c.nombre) || !texto(c.calle))
    return json({ error: 'Revisa tus datos de contacto y de envío.' }, 400);

  const [nombre, ...apellidos] = texto(c.nombre).split(/\s+/);
  const direccion = {
    street_name: texto(c.calle), zip_code: texto(c.cp), neighborhood: texto(c.colonia),
    city: texto(c.ciudad), state: texto(c.estado),
  };
  const folio = /^[A-Z0-9-]{6,20}$/.test(cuerpo.folio ?? '') ? cuerpo.folio : `F-${Date.now().toString(36).toUpperCase()}`;
  const base = {
    type: 'online',
    processing_mode: 'manual',
    external_reference: folio,
    total_amount: pedido.total.toFixed(2),
    items: pedido.items,
    payer: { email: texto(c.correo) },
    config: {
      online: {
        success_url: `${sitio}/gracias?pago=listo`,
        pending_url: `${sitio}/gracias?pago=pendiente`,
        failure_url: `${sitio}/gracias?pago=fallo`,
        auto_return: 'approved',
      },
    },
  };
  const completo = {
    ...base,
    payer: { ...base.payer, first_name: nombre, last_name: apellidos.join(' ') || nombre, phone: { area_code: tel.slice(0, 2), number: tel.slice(2) }, address: direccion },
    shipment: { address: direccion },
  };

  const crear = (body) => fetch('https://api.mercadopago.com/v1/orders', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'x-idempotency-key': randomUUID() },
    body: JSON.stringify(body),
  });
  let r = await crear(completo);
  // Si la cuenta no admite los datos opcionales de envío, se cobra con lo indispensable.
  if (r.status === 400) r = await crear(base);
  const orden = await r.json().catch(() => ({}));
  if (!r.ok || !orden.checkout_url) {
    console.error('Mercado Pago', r.status, JSON.stringify(orden.errors ?? orden.message ?? '').slice(0, 500));
    return json({ error: 'Mercado Pago no pudo abrir el pago. Intenta de nuevo en un momento.' }, 502);
  }
  return json({ url: orden.checkout_url, folio });
}
