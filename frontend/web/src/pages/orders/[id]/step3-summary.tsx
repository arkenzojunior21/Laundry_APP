import { useState, useEffect } from 'react'
import api from '@/services/api'
import { useStore } from '@/store'
import { useRouter } from 'next/navigation'
import { Layout } from '@/components/layout/Layout'
import { TopBar } from '@/components/layout/TopBar'

const Step3Summary = ({ orderId }: { orderId: string }) => {
  const { user } = useStore()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [confirmLoading, setConfirmLoading] = useState(false)
  const [order, setOrder] = useState<any>(null)
  const [items, setItems] = useState<any[]>([])
  const [campaigns, setCampaigns] = useState<any[]>([])
  const [selectedCampaign, setSelectedCampaign] = useState<string | null>(null)
  const [discount, setDiscount] = useState(0)

  // Fetch order details
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [orderResp, itemsResp, campaignsResp] = await Promise.all([
          api.orders.getById(orderId),
          api.orders.getItems(orderId),
          api.campaigns.list()
        ])
        setOrder(orderResp)
        setItems(itemsResp)
        setCampaigns(campaignsResp)
      } catch (err) {
        console.error('Gagal fetch data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [orderId])

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  const total = subtotal - discount

  const handleApplyCampaign = async () => {
    if (!selectedCampaign) return
    try {
      const response = await api.campaigns.apply(orderId, selectedCampaign)
      if (response.discountAmount) {
        setDiscount(response.discountAmount)
      }
    } catch (err) {
      alert('Gagal menerapkan promo: ' + (err instanceof Error ? err.message : 'Unknown error'))
    }
  }

  const handleConfirmOrder = async () => {
    setConfirmLoading(true)
    try {
      const response = await api.orders.confirm(orderId!, {
        campaignId: selectedCampaign as string,
        discountAmount: discount as number,
        paymentMethod: order!.paymentMethod as string
      })
      // Generate WhatsApp message
      const waMessage = await api.whatsapp.generateOrderConfirmation(orderId!)
      // Navigate to confirmation page with WhatsApp link
      router.push(`/orders/${orderId}/confirmed?waMessage=${encodeURIComponent(waMessage)}`)
    } catch (err) {
      alert('Gagal konfirmasi pesanan: ' + (err instanceof Error ? err.message : 'Unknown error'))
    } finally {
      setConfirmLoading(false)
    }
  }

  return (
    <Layout userRole={user?.role || 'StoreAdmin'}>
      <TopBar userRole={user?.role || 'StoreAdmin'} />
      <div className="pt-4 pb-8 max-w-2xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-tl mb-6">Step 3: Ringkasan & Pembayaran</h2>

        {loading ? (
          <p className="text-body">Memuat data...</p>
        ) : !order ? (
          <p className="text-ink-lighter">Memuat pesanan...</p>
        ) : (
          <div className="space-y-6">
            {/* Order Info */}
            <div className="bg-card rounded-2xl p-6">
              <h3 className="text-body font-medium mb-4">Informasi Pesanan</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <p><strong>No. Pesanan:</strong> {order.orderNumber || orderId}</p>
                <p><strong>Outlet:</strong> {order.outletName || 'N/A'}</p>
                <p><strong>Pelanggan:</strong> {order.customerName || 'N/A'}</p>
                <p><strong>Status:</strong> {order.status || 'Draft'}</p>
                <p><strong>Metode Bayar:</strong> {order.paymentMethod || 'Cash'}</p>
              </div>
            </div>

            {/* Items */}
            <div className="bg-card rounded-2xl p-6">
              <h3 className="text-body font-medium mb-4">Detail Layanan</h3>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                    <div>
                      <p className="font-medium">{item.serviceName}</p>
                      <p className="text-caption text-ink-lighter">
                        {item.weightKg > 0 ? `${item.weightKg} kg` : `${item.quantity} ${item.unit || 'pcs'}`}
                      </p>
                    </div>
                    <span className="font-medium text-tl">
                      Rp {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Campaign/Discount */}
            <div className="bg-card rounded-2xl p-6">
              <h3 className="text-body font-medium mb-4">Promo & Diskon</h3>
              <div className="space-y-3">
                <div>
                  <label className="label">Pilih Promo</label>
                  <select
                    value={selectedCampaign || ''}
                    onChange={(e) => setSelectedCampaign(e.target.value || null)}
                    className="input"
                  >
                    <option value="">-- Pilih promo --</option>
                    {campaigns.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.name} - {c.discountType === 'Percentage' ? `${c.discountValue}%` : `Rp ${c.discountValue.toLocaleString()}`}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleApplyCampaign}
                  disabled={!selectedCampaign}
                  className="btn btn-secondary w-full"
                >
                  Terapkan Promo
                </button>
                {discount > 0 && (
                  <div className="bg-success/10 text-success p-3 rounded-xl">
                    <p className="font-medium">Diskon diterapkan: Rp {discount.toLocaleString()}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Payment Summary */}
            <div className="bg-tl/5 rounded-2xl p-6">
              <h3 className="text-body font-medium mb-4">Total Pembayaran</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>Rp {subtotal.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-success">
                    <span>Diskon</span>
                    <span>- Rp {discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-2">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-lg text-tl">Rp {total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* WhatsApp Preview */}
            <div className="bg-card rounded-2xl p-6 border border-border">
              <h3 className="text-body font-medium mb-4">Preview Pesan WhatsApp</h3>
              <div className="bg-ink/5 p-4 rounded-xl text-sm font-mono whitespace-pre-wrap max-h-48 overflow-auto">
                {`Halo ${order.customerName || 'Pelanggan'},

Terima kasih telah memesan di ${order.outletName || 'Toko Kami'}!

Detail Pesanan:
${items.map((item: any) => `- ${item.serviceName}: ${item.weightKg > 0 ? item.weightKg + ' kg' : item.quantity + ' ' + (item.unit || 'pcs')} = Rp ${(item.price * item.quantity).toLocaleString()}`).join('\n')}

${discount > 0 ? `Diskon: - Rp ${discount.toLocaleString()}\n` : ''}Total: Rp ${total.toLocaleString()}

Pembayaran: ${order.paymentMethod || 'Cash'}

Pesanan akan segera diproses. Terima kasih!`}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => router.push(`/orders/${orderId}/step2-services`)}
                className="btn btn-secondary flex-1"
              >
                Kembali
              </button>
              <button
                onClick={handleConfirmOrder}
                disabled={confirmLoading || items.length === 0}
                className="btn btn-primary flex-1"
              >
                {confirmLoading ? 'Memproses...' : 'Konfirmasi & Kirim WA'}
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default Step3Summary