import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import api from '@/services/api'
import { useStore } from '@/store'
import { useRouter } from 'next/navigation'

const Step2Services = ({ orderId }: { orderId: string }) => {
  const { user } = useStore()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [order, setOrder] = useState<any>(null)
  const [services, setServices] = useState<any[]>([])
  const [items, setItems] = useState<any[]>([])
  const [pricingRules, setPricingRules] = useState<any[]>([])
  const [prices, setPrices] = useState<Record<string, number>>({})

  // Fetch order details and services for the outlet
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [orderResp, servicesResp, pricingResp] = await Promise.all([
          api.orders.getById(orderId),
          api.services.listByOutlet(order?.outletId || ''),
          api.pricing.getPricingRulesByOutlet(order?.outletId || '')
        ])
        setOrder(orderResp)
        setServices(servicesResp)
        setPricingRules(pricingResp)
        // Set initial prices from pricing rules
        const initialPrices: Record<string, number> = {}
        servicesResp.forEach((svc: any) => {
          const rule = pricingResp.find((r: any) => r.serviceId === svc.id)
          if (rule) {
            initialPrices[svc.id] = rule.pricePerKg || rule.pricePerPiece || 0
          }
        })
        setPrices(initialPrices)
      } catch (err) {
        console.error('Gagal fetch data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [orderId])

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm
  const watchedItems = watch('items')

  // Calculate totals
  const calculateTotals = (items: any[]) => {
    return items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  }

  const handleAddItem = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId)
    if (!service) return
    setItems(prev => [
      ...prev,
      {
        id: `${serviceId}-${Date.now()}`,
        serviceId,
        serviceName: service.name,
        price: prices[serviceId] || 0,
        quantity: 1,
        weightKg: 0,
        unit: service.unit || 'pcs'
      }
    ])
  }

  const handleRemoveItem = (itemId: string) => {
    setItems(prev => prev.filter(item => item.id !== itemId))
  }

  const handleUpdateItem = (itemId: string, field: string, value: any) => {
    setItems(prev => prev.map(item => 
      item.id === itemId ? { ...item, [field]: value } : item
    ))
  }

  const onSubmit = async (data: any) => {
    setLoading(true)
    try {
      // Update order with items
      await api.orders.updateItems(orderId, items)
      router.push(`/orders/${orderId}/step3-summary`)
    } catch (err) {
      alert('Gagal menyimpan layanan: ' + (err instanceof Error ? err.message : 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="bg-card rounded-2xl p-8 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-tl mb-6">Step 2: Layanan & Berat/Qty</h2>

        {loading ? (
          <p className="text-body">Memuat data...</p>
        ) : !order ? (
          <p className="text-ink-lighter">Memuat pesanan...</p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Order Info */}
            <div className="bg-tl/5 rounded-xl p-4">
              <p className="text-sm"><strong>Outlet:</strong> {order.outletName || 'N/A'}</p>
              <p className="text-sm"><strong>Pelanggan:</strong> {order.customerName || 'N/A'}</p>
            </div>

            {/* Available Services */}
            <div>
              <h3 className="text-body font-medium mb-3">Pilih Layanan</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {services.map((service) => (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => handleAddItem(service.id)}
                    className="p-3 border border-border rounded-xl hover:border-tl hover:bg-tl/5 transition-colors text-left"
                  >
                    <p className="font-medium">{service.name}</p>
                    <p className="text-caption text-ink-lighter">
                      Rp {prices[service.id]?.toLocaleString() || 0} / {service.unit || 'pcs'}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Items Table */}
            <div>
              <h3 className="text-body font-medium mb-3">Item Pesanan</h3>
              {items.length === 0 ? (
                <p className="text-ink-lighter py-8 text-center">Belum ada layanan dipilih</p>
              ) : (
                <div className="overflow-x-auto rounded-border">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="pr-4 text-caption font-medium">Layanan</th>
                        <th className="pr-4 text-caption font-medium">Harga</th>
                        <th className="pr-4 text-caption font-medium">Berat (Kg)</th>
                        <th className="pr-4 text-caption font-medium">Qty</th>
                        <th className="pr-4 text-caption font-medium">Subtotal</th>
                        <th className="pr-4 text-caption font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => (
                        <tr key={item.id} className="border-b border-border/50">
                          <td className="pr-4 py-3">{item.serviceName}</td>
                          <td className="pr-4 py-3">
                            <input
                              type="number"
                              value={item.price}
                              onChange={(e) => handleUpdateItem(item.id, 'price', Number(e.target.value))}
                              className="input w-24"
                              min="0"
                            />
                          </td>
                          <td className="pr-4 py-3">
                            <input
                              type="number"
                              step="0.1"
                              value={item.weightKg}
                              onChange={(e) => handleUpdateItem(item.id, 'weightKg', parseFloat(e.target.value))}
                              className="input w-20"
                              min="0"
                            />
                          </td>
                          <td className="pr-4 py-3">
                            <input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => handleUpdateItem(item.id, 'quantity', Number(e.target.value))}
                              className="input w-16"
                              min="1"
                            />
                          </td>
                          <td className="pr-4 py-3">
                            <span className="font-medium text-tl">
                              Rp {(item.price * item.quantity).toLocaleString()}
                            </span>
                          </td>
                          <td className="pr-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-danger hover:text-red-700 text-sm"
                            >
                              Hapus
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Totals */}
            <div className="border-t border-border pt-4">
              <div className="flex justify-between">
                <span className="text-body">Subtotal</span>
                <span className="font-medium text-tl">
                  Rp {calculateTotals(items).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-body">Estimasi Total</span>
                <span className="font-bold text-xl text-tl">
                  Rp {calculateTotals(items).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => router.push(`/orders/${orderId}/step1-customer`)}
                className="btn btn-secondary flex-1"
              >
                Kembali
              </button>
              <button
                type="submit"
                disabled={loading || items.length === 0}
                className="btn btn-primary flex-1"
              >
                {loading ? 'Mengirim...' : 'Lanjut ke Ringkasan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default Step2Services