import { generateWhatsAppLink } from './utils';

export interface OrderWhatsAppData {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  storeName: string;
  outletName: string;
  items: Array<{
    serviceName: string;
    qty: number;
    weightKg?: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  total: number;
  pricingTier: string;
  notes?: string;
  estimatedReadyAt?: Date;
}

/**
 * Generate WhatsApp message for order confirmation
 * Format per REA analysis from chingu-laundry.com
 */
export function generateOrderWhatsAppMessage(data: OrderWhatsAppData): string {
  const tierLabels: Record<string, string> = {
    REGULER: 'Reguler (2-3 hari)',
    ONE_DAY: '1 Hari (Besok)',
    EXPRESS: 'Express (6-12 jam)',
    QUICK: 'Quick (2-4 jam)',
  };

  const tierLabel = tierLabels[data.pricingTier] || data.pricingTier;
  const estimatedReady = data.estimatedReadyAt
    ? data.estimatedReadyAt.toLocaleString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

  const itemsText = data.items
    .map(
      (item, i) =>
        `${i + 1}. ${item.serviceName} x${item.qty}${item.weightKg ? ` (${item.weightKg}kg)` : ''} - ${formatCurrency(item.unitPrice)}/unit = ${formatCurrency(item.lineTotal)}`
    )
    .join('\n');

  return `🧺 *PESANAN LAUNDRY BARU*\n\n` +
    `📋 *No. Pesanan:* ${data.orderNumber}\n` +
    `👤 *Pelanggan:* ${data.customerName} (${data.customerPhone})\n` +
    `🏪 *Outlet:* ${data.storeName} - ${data.outletName}\n` +
    `⚡ *Paket:* ${tierLabel}\n` +
    `📦 *Est. Selesai:* ${estimatedReady}\n\n` +
    `📝 *Detail:*\n${itemsText}\n\n` +
    `💰 *Ringkasan:*\n` +
    `  Subtotal: ${formatCurrency(data.subtotal)}\n` +
    `  Biaya Antar/Jemput: ${formatCurrency(data.deliveryFee)}\n` +
    `  Diskon: -${formatCurrency(data.discountAmount)}\n` +
    `  ─────────────────\n` +
    `  *TOTAL: ${formatCurrency(data.total)}*\n\n` +
    (data.notes ? `📝 *Catatan:* ${data.notes}\n\n` : '') +
    `Terima kasih telah memesan! Status pesanan akan diupdate via WhatsApp ini.`;
}

/**
 * Generate WhatsApp message for status update
 */
export function generateStatusWhatsAppMessage(
  orderNumber: string,
  customerName: string,
  newStatus: string,
  outletName: string,
  estimatedReadyAt?: Date
): string {
  const statusEmoji: Record<string, string> = {
    BARU: '📝',
    DIPROSES: '🔄',
    SELESAI: '✅',
    DIAMBIL: '📦',
    BATAL: '❌',
  };

  const emoji = statusEmoji[newStatus] || '📌';
  const estimatedText = estimatedReadyAt
    ? `\n📦 Estimasi selesai: ${estimatedReadyAt.toLocaleString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })}`
    : '';

  return `${emoji} *UPDATE STATUS PESANAN*\n\n` +
    `📋 No. Pesanan: ${orderNumber}\n` +
    `👤 Pelanggan: ${customerName}\n` +
    `🏪 Outlet: ${outletName}\n` +
    `📌 Status: *${newStatus}*${estimatedText}\n\n` +
    `Terima kasih!`;
}

/**
 * Send WhatsApp message (deep link only for Phase 1)
 */
export async function sendWhatsAppMessage(
  phone: string,
  message: string
): Promise<{ success: boolean; link: string }> {
  const cleanPhone = phone.replace(/\D/g, '');
  const link = generateWhatsAppLink(cleanPhone, message);
  // Phase 1: Return deep link only, actual sending handled by frontend
  return { success: true, link };
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}