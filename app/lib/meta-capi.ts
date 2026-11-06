import { createHash } from 'node:crypto';
import { isSandboxToken } from './mercadopago';
import { META_PIXEL_ID, META_PRODUCT } from './meta-pixel';

const GRAPH_API_VERSION = 'v24.0';

/**
 * Datos del navegador del comprador, capturados en /api/checkout. El webhook no
 * los tiene: quien lo llama es Mercado Pago, no el comprador.
 */
export type MetaBrowserData = {
  fbp?: string;
  fbc?: string;
  clientIp?: string;
  userAgent?: string;
};

type PurchaseEvent = MetaBrowserData & {
  /** ID del pago. Es el mismo eventID del pixel: Meta deduplica por este valor. */
  paymentId: string | number;
  email: string;
  siteUrl: string;
  approvedAt?: string;
};

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

/**
 * Envia el Purchase a Meta desde el servidor, asi la compra se registra aunque
 * el comprador use un bloqueador o nunca vuelva a /success.
 *
 * No lanza errores a proposito: un fallo de Meta no debe hacer que el webhook
 * responda 500, porque el cliente ya pago y ya recibio su ebook.
 */
export async function sendCapiPurchase(event: PurchaseEvent): Promise<void> {
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN?.trim();

  if (!accessToken) {
    console.warn('[Meta CAPI] Falta META_CAPI_ACCESS_TOKEN, no se envia el Purchase.');
    return;
  }

  const testEventCode = process.env.META_TEST_EVENT_CODE?.trim();

  try {
    // Un pago de prueba no debe contar como venta real en las campañas.
    if (!testEventCode && (await isSandboxToken())) {
      console.log(`[Meta CAPI] Pago de prueba ${event.paymentId}: no se envia el Purchase.`);
      return;
    }

    const approvedAt = event.approvedAt ? Date.parse(event.approvedAt) : NaN;
    const eventTime = Number.isNaN(approvedAt) ? Date.now() : approvedAt;

    const response = await fetch(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/${META_PIXEL_ID}/events`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({
          access_token: accessToken,
          ...(testEventCode ? { test_event_code: testEventCode } : {}),
          data: [
            {
              event_name: 'Purchase',
              event_id: String(event.paymentId),
              event_time: Math.floor(eventTime / 1000),
              event_source_url: `${event.siteUrl}/success`,
              action_source: 'website',
              user_data: {
                em: [sha256(event.email.trim().toLowerCase())],
                fbp: event.fbp,
                fbc: event.fbc,
                client_ip_address: event.clientIp,
                client_user_agent: event.userAgent,
              },
              custom_data: { ...META_PRODUCT, num_items: 1 },
            },
          ],
        }),
      },
    );

    if (!response.ok) {
      console.error(
        `[Meta CAPI] Meta rechazo el Purchase ${event.paymentId} (HTTP ${response.status}): ${await response.text()}`,
      );
      return;
    }

    console.log(`[Meta CAPI] Purchase ${event.paymentId} enviado.`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido';
    console.error(`[Meta CAPI] No se pudo enviar el Purchase ${event.paymentId}: ${message}`);
  }
}
