# Tienda Firmamento

Sitio estático más una sola función (`api/pagar.js`), que solo se usa al abrir la pantalla de pago.

## Qué editar
Todo está en `catalogo.json`:
- `tienda`: nombre, WhatsApp (con lada, por ejemplo `525512345678`), Instagram, costo de envío y plazos.
- `productos`: nombre, precio, tallas, versículo y materiales. Las fotos van en `img/` con el `id` del producto: `id.webp` (1120×1400) e `id-m.webp` (600×750).
- Cuando los datos sean reales, cambia `"muestra": true` a `false` y se quitan los avisos de muestra.

## Publicar cambios
El proyecto de Vercel descarga la rama `main` de este repositorio cada vez que compila. Después de editar aquí, abre el proyecto en Vercel, Deployments, y toca **Redeploy** (sin usar la caché).

## Conexiones
- **Mercado Pago**: en Vercel, Settings, Environment Variables, agrega `MP_ACCESS_TOKEN` con el Access Token de producción y vuelve a desplegar.
- **WhatsApp**: llena `whatsapp` en `catalogo.json`.

## Antes de abrir
Completa el aviso de privacidad (nombre legal, domicilio y contacto) en `app.js`, y haz una compra de prueba con las credenciales de prueba de Mercado Pago.
