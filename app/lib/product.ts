/**
 * Fuente única de verdad del producto. La usan el checkout, el webhook, el
 * pixel de Meta y la landing: si cambiás el precio acá, cambia en todos lados.
 *
 * No importa el SDK de Mercado Pago a propósito, para que se pueda usar también
 * desde componentes de cliente sin sumar el SDK al bundle del navegador.
 */
export const PRODUCT = {
  id: 'ebook-idea-ingresos',
  title: 'De la Idea a los Ingresos + 4 Bonos',
  description:
    'Ebook digital con 4 bonos: páginas de venta editables, 100 prompts de ChatGPT, Mapa de Propósito y comunidad privada en Telegram.',
  quantity: 1,
  unitPrice: 19900,
  currencyId: 'ARS',
  statementDescriptor: 'DE LA IDEA A INGRESOS', // maximo 22 caracteres en MP
  /** Suma de los valores de la tabla de la landing (ebook + 4 bonos). */
  packValue: 85000,
  /** Días de garantía de devolución. Se muestran en la landing y en el FAQ. */
  guaranteeDays: 10,
  /**
   * Último día del precio de lanzamiento (hora de Argentina). Después de esa
   * fecha la landing deja de mostrar la urgencia sola: no queda una promesa
   * vencida. Si extendés el lanzamiento, cambiá solo esta fecha.
   */
  launchPriceUntil: '2026-12-31T23:59:59-03:00',
  launchPriceLabel: '31/12',
} as const;

/** true mientras dure el precio de lanzamiento. */
export function isLaunchPriceActive(now: Date = new Date()): boolean {
  return now.getTime() <= new Date(PRODUCT.launchPriceUntil).getTime();
}

/** 19900 -> "19.900". Manual para que servidor y navegador rendericen igual. */
export function formatPrice(amount: number): string {
  return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
