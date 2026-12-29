<h1 align="center">Tienda Firmamento</h1>

<p align="center">Ropa con mensajes de fe y un editor para diseñar la tuya</p>

Tienda de ropa con mensajes de fe. Tiene catálogo con tallas y guía de medidas, pago con Mercado Pago, pedidos por WhatsApp y un editor para que cada cliente diseñe su prenda.

**Stack:** JavaScript sin framework, esbuild, sharp y Vercel (funciones y Blob).

## Ejecutar

```bash
npm install
npm run build    # genera el sitio en .vercel/output
```

## Dónde está cada cosa

| Ruta | Contenido |
|---|---|
| `catalogo.json` | Productos, precios, tallas y datos de la tienda |
| `fotos/` | Fotos de productos |
| `app.js` | Tienda y carrito |
| `disena.js`, `lienzo.js`, `piezas.js` | Editor de diseños |
| `api/` | Funciones del servidor |
| `construir.mjs` | Compilación e imágenes |

## Configuración

El pago necesita `MP_ACCESS_TOKEN` en las variables de entorno de Vercel. Los archivos de impresión se guardan en Vercel Blob si el proyecto tiene un almacén conectado.

La guía para editar productos, fotos, tallas y diseños está en [LEEME.md](LEEME.md).

---

<p align="center">
  <sub>Desarrollado por <a href="https://andyclemente.com"><b>Andy Clemente Gago</b></a><br>
  <a href="https://andyclemente.com">andyclemente.com</a> · <a href="https://github.com/AndyCG03">GitHub</a> · <a href="https://www.linkedin.com/in/andy-clemente-gago/">LinkedIn</a></sub>
</p>
