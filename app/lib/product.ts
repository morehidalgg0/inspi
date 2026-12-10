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
    'Ebook digital con 4 bonos: páginas de venta editables, 100 prompts de ChatGPT, Mapa de Propósito y comunidad privada.',
  quantity: 1,
  unitPrice: 19900,
  currencyId: 'ARS',
  statementDescriptor: 'DE LA IDEA A INGRESOS', // maximo 22 caracteres en MP
} as const;

/**
 * Valor del pack completo: ebook (30.000) + bono 1 (18.000) + bono 2 (15.000)
 * + bono 3 (12.000) + bono 4 (10.000). Se muestra en el bloque de precio de la
 * landing junto con el ahorro, que se calcula solo a partir de unitPrice.
 */
export const PACK_VALUE = 85000;

/** Días de garantía. Tiene que coincidir con lo que se cumple de verdad. */
export const GUARANTEE_DAYS = 7;

/** 19900 -> "19.900". Manual para que servidor y navegador rendericen igual. */
export function formatPrice(amount: number): string {
  return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
