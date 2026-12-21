# Web de Mejorativa (mejorativa.com)

## Archivos protegidos

- `img/firma/`: imágenes de la firma de correo de Miguel. Nunca borrar, mover ni renombrar
  nada de esta carpeta, ni siquiera al limpiar imágenes de redes sociales. Ver `img/firma/LEEME.md`.
- `6f1d2c8a9b3e4f70a5c2d18e9b47f3a1.txt` (raíz): llave de IndexNow para Bing y otros buscadores.
  La usa `.github/workflows/indexnow.yml`. No es un archivo temporal de redes: no borrarlo.
- `img/correo/`: logo de los correos que manda panel.mejorativa.com. No borrarlo.
- Logo: usar solo el monograma oficial (`img/monograma-*.svg`) y el logo horizontal
  (`img/logo-mejorativa*.svg`). El "ícono sólido" (mejorativa-icono-*) está prohibido.

## Coherencia de precios y condiciones (dic 2026)

- La fuente de verdad de planes, precios, cupos y condiciones de los programas para empresas son las propuestas en
  `propuestas/*.pdf`. Si cambia una propuesta, hay que alinear `/negociacion/`, `/presentaciones/`, `/empresas/`, el inicio
  (tarjeta y preguntas frecuentes), `llms.txt` y los datos estructurados (JSON-LD) de esas páginas.
- El programa in-house de presentaciones se llama «Presentar para Decidir». «Presentar sin Aburrir» queda solo para el
  taller abierto y la trayectoria.
- Las preguntas frecuentes van dos veces en cada página (HTML y JSON-LD `FAQPage`): deben decir lo mismo.

## Fechas que vencen solas

- Un bloque con `data-hasta="2026-12-19T13:00:00-05:00"` se oculta solo pasada esa hora y muestra el bloque cuyo id está
  en `data-luego`; con `data-luego-texto`, cambia su texto. Lo hace `assets/site.js`. Al anunciar un taller nuevo, actualizar
  la fecha en el inicio (`.event-band`), `/talleres/` y `/para-ti/`.
- Desde el 20 dic 2026 el estado «ya pasó» también está fijo en el HTML (para buscadores, asistentes y las versiones
  Markdown, que no corren JS): el bloque con fecha lleva `hidden`, el bloque `-luego` no, y los textos con
  `data-luego-texto` ya muestran el texto de después. Al anunciar un taller nuevo: quitar `hidden` del bloque con fecha,
  devolvérselo al bloque `-luego`, y actualizar `data-hasta`, los textos, `llms.txt` y el JSON-LD (evento en
  `/taller-negociacion/` y `CourseInstance` en `/negociacion/`, que se quitaron al pasar el taller del 19 dic).

## Menú, pie y versiones

- El menú móvil (`.sheet`) y el pie (`footer`) son iguales en todas las páginas y van copiados en cada HTML: si cambian,
  cambian en todas. Al tocar un CSS o JS, subir su `?v=` en todos los HTML que lo cargan.
