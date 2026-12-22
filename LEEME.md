# Tienda Firmamento

## Cambiar productos, precios o datos
Edita `catalogo.json`:
- `tienda`: nombre, WhatsApp (con lada, por ejemplo `525512345678`), Instagram, envío y plazos. Si compras un dominio, agrega `"dominio": "tudominio.mx"`.
- `productos`: nombre, precio, tallas, versículo y materiales. Agrega `"agotado": true` para dejar de vender uno sin borrarlo.
- Cuando los datos sean reales, cambia `"muestra": true` a `false`. Se quitan los avisos de muestra y Google ya puede mostrar la tienda.

## Cambiar fotos
Sube la foto a `fotos/` con el `id` del producto como nombre, en vertical (4:5) y de al menos 1200×1500: `fotos/gorra-estrella.jpg`. Sirve JPG, PNG o WebP; si ya había una con otro formato, bórrala. Al publicar se convierte sola a WebP en tres tamaños y se crea la imagen para WhatsApp. Los recortes de la portada, con fondo transparente, van en `fotos/recortes/`.

## Diseña la tuya
En `catalogo.json`, `personaliza` tiene las prendas, sus precios, el costo del segundo lado (`ladoExtra`), las tallas y los colores de tela. `zona` es la parte de la foto donde se puede diseñar (toda la prenda); para limitarla, hazla más chica. `area` es el pecho, donde caen las ideas y los textos nuevos, y `cm` su tamaño real: de ahí salen todas las medidas. `cuerpo` (opcional) es donde se reparte un diseño que viene de otra prenda. `hueco` es el interior del cuello, que no lleva dibujo. Cada archivo de impresión trae en su nombre el tamaño y el lugar del dibujo. Las fotos en blanco están en `fotos/bases/`. Pon `"activo": false` para esconderlo.

Los archivos de impresión se guardan en Vercel Blob cuando el proyecto tiene conectado un almacén (Storage, Create, Blob). Llegan a la carpeta `disenos/` con el código del pedido. Si no hay almacén, el cliente los descarga y los manda por WhatsApp.

## Publicar
Vercel descarga la rama `main` de este repositorio cada vez que compila. Después de editar: proyecto en Vercel, Deployments, menú del último, **Redeploy**.

## Mercado Pago
En Vercel, Settings, Environment Variables, agrega `MP_ACCESS_TOKEN` y haz Redeploy. Prueba una compra con las credenciales de prueba antes de abrir.

## Probar en tu computadora
`npm install && npm run build` deja el sitio en `.vercel/output`.

## Tallas

Se usan etiquetas de México: ECH, CH, M, G, EG, EEG y Unitalla. En `catalogo.json`, `guias` tiene las medidas en centímetros de cada tipo de prenda y su equivalencia en número de mujer y de hombre. Son de muestra: cámbialas por las de tu proveedor. Cada producto elige su guía con `guia`, y en `tallas` se quitan las que no se vendan.
