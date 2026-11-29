import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import api from '@/services/api'
import { useStore } from '@/store'
import { useRouter } from 'next/navigation'

const Step1Customer = ({ orderId }: { orderId: string }) => {
  const { user } = useStore()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [outlets, setOutlets] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [customer, setCustomer] = useState<any>(null)

  // Fetch outlets and services
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [outletsResp, servicesResp] = await Promise.all([
          api.stores.list(),
          api.services.listByOutlet('') // will be filtered by selected outlet
        ])
        setOutlets(outletsResp)
        // For now, set default services
        setServices([]) // services akan di-filter berdasarkan outlet
      } catch (err) {
        console.error('Gagal fetch data:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [orderId])

  const { register, handleSubmit, formState: { errors }, reset } = useForm
  const onSubmit = async (data: any) => {
    setLoading(true)
    try {
      // Create order with selected outlet and services
      const orderData = {
        customerId: data.customerId,
        outletId: data.outletId,
        serviceIds: data.serviceIds,
        pickupTimeWindow: data.pickupTimeWindow,
        deliveryTimeWindow: data.deliveryTimeWindow,
        customerNotes: data.customerNotes,
        deliveryAddress: data.deliveryAddress,
        pickupAddress: data.pickupAddress,
        paymentMethod: data.paymentMethod
      }
      // Kirim ke API untuk membuat order
      const response = await api.orders.create(orderData)
      router.push(`/orders/${orderId}/step2-services`)
    } catch (err) {
      alert('Gagal membuat pesanan: ' + (err instanceof Error ? err.message : 'Unknown error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg p-6">
      <div className="bg-card rounded-2xl p-8 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-tl mb-6">Step 1: Pelanggan & Alamat</h2>

        {loading ? (
          <p className="text-body">Memuat data...</p>
        ) : !customer ? (
          <p className="text-ink-lighter">Memuat pelanggan...</p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Customer Selection */}
            <div>
              <label className="label">Pilih Pelanggan</label>
              <select
                {...register('customerId')}
                className="input"
                onChange={(e) => setCustomer(e.target.value)}
                required
              >
                <option value="">-- Pilih pelanggan --</option>
                {/* Customers akan di-load dari API */}
              </select>
              {errors.customerId && <p className="text-danger text-xs mt-1">{errors.customerId.message}</p>}
            </div>

            {/* Outlet Selection */}
            <div>
              <label className="label">Pilih Toko</label>
              <select
                {...register('outletId')}
                className="input"
                required
              >
                <option value="">-- Pilih toko --</option>
                {outlets.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
              {errors.outletId && <p className="text-danger text-xs mt-1">{errors.outletId.message}</p>}
            </div>

            {/* Services Selection */}
            <div>
              <label className="label">Pilih Layanan</label>
              <select
                multiple
                {...register('serviceIds', { valueAsNumber: true })}
                className="input"
                required
                size={6}
              >
                <option value="">-- Pilih layanan --</option>
                {/* Services akan di-load */}
              </select>
              {errors.serviceIds && <p className="text-danger text-xs mt-1">{errors.serviceIds.message}</p>}
            </div>

            {/* Time Windows */}
            <div>
              <label className="label">Jaman Penjemputan</label>
              <input
                {...register('pickupTimeWindow')}
                type="time"
                className="input"
                placeholder="HH:MM"
              />
              <label className="label">Jaman Pengantaran</label>
              <input
                {...register('deliveryTimeWindow')}
                type="time"
                className="input"
                placeholder="HH:MM"
              />
            </div>

            {/* Addresses */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Alamat Pengantaran</label>
                <textarea
                  {...register('deliveryAddress', { only: ['street', 'city', 'province', 'postalCode', 'country'] })}
                  className="input"
                  rows={3}
                  placeholder="Jl. Contoh No. 123, Kota Jakarta"
                />
              </div>
              <div>
                <label className="label">Alamat Penjemputan</label>
                <textarea
                  {...register('pickupAddress', { only: ['street', 'city', 'province', 'postalCode', 'country'] })}
                  className="input"
                  rows={3}
                  placeholder="Jl. Contoh No. 123, Kota Jakarta"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="label">Metode Pembayaran</label>
              <select
                {...register('paymentMethod')}
                className="input"
              >
                <option value="Cash">Cash</option>
                <option value="Transfer">Transfer Bank</option>
                <option value="EWallet">EWallet (DANA/Gopay)</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="btn btn-secondary flex-1"
              >
                Kembali
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary flex-1"
              >
                {loading ? 'Mengirim...' : 'Lanjut ke Langkah 2'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default Step1Customer
