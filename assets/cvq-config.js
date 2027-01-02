/* Configuración de CV en el Quirófano.
   api: URL del servicio privado (Cloudflare Worker).
   Vacío: en mejorativa.com la revisión dice "Muy pronto"; en otra dirección (o con ?demo) es una demostración con un CV ficticio. */
window.CVQ = {
  api: 'https://panel.mejorativa.com',
  precio: 4.99,
  whatsapp: '50763454868',
  // Yappy Comercial con Botón de Pago activo desde el 11 nov 2026 (solo se muestra a quien entra desde Panamá).
  yappy: true,
  // Precio aproximado en moneda local, según el país desde donde entra la persona. El cobro siempre es en dólares.
  // Tasas revisadas el 1 ene 2027 (últimas publicadas que se pudieron confirmar): MXN 19,95 (FIX de Banxico del
  // 21 dic 2026: 19,9452); COP 3.467 (TRM vigente el 2 y 3 ene 2027: 3.466,66); CRC 449 (Monex del BCCR, cierre del
  // 30 dic 2026: 448,91); EUR 0,934 (BCE, 17 dic 2026: 1 EUR = 1,0711 USD). Antes: 18,57 · 3.297 · 455 · 0,897 (15 nov 2026).
  // Revisarlas cada mes: el texto dice «unos», así que no hace falta exactitud diaria.
  monedaLocal: {
    monedas: {
      MXN: { tasa: 19.95, redondeo: 5, nombre: 'pesos mexicanos' },
      COP: { tasa: 3467, redondeo: 500, nombre: 'pesos colombianos' },
      CRC: { tasa: 449, redondeo: 50, nombre: 'colones' },
      EUR: { tasa: 0.934, redondeo: 1, nombre: 'euros' }
    },
    paises: { MX: 'MXN', CO: 'COP', CR: 'CRC', ES: 'EUR', PT: 'EUR', FR: 'EUR', IT: 'EUR', DE: 'EUR', NL: 'EUR', BE: 'EUR', IE: 'EUR', AT: 'EUR' }
  }
};
