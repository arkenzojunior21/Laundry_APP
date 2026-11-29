import { useState, useEffect } from 'react'
import api from '@/services/api'
import { useStore } from '@/store'
import { useRouter } from 'next/navigation'
import { Layout } from '@/components/layout/Layout'
import { TopBar } from '@/components/layout/TopBar'

const Step1Customer = () => {
  const { user } = useStore()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [outlets, setOutlets] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [form, setForm] = useState<{
    customerId: string
    outletId: string
    selectedServices: any[]
  }>({
    customerId: '',
    outletId: '',
    selectedServices: []
  })
  const [error, setError] = useState<string | null>(null)

  // Fetch outlets and services
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [outletsResp, servicesResp, customersResp] = await Promise.all([
          api.outlets.list(),
          api.services.listByOutlet(''), // empty to get all, or specific outlet
          api.customers.list()
        ])
        setOutlets(outletsResp)
        setServices(servicesResp)
        setCustomers(customersResp)
      } catch (err) {
        console.error('Gagal fetch data:', err)
        setError('Gagal memuat data outlet, layanan, dan pelanggan')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const handleNext = async () => {
    if (!form.customerId || !form.outletId) {
      alert('Silakan pilih pelanggan dan outlet terlebih dahulu')
      return
    }
    setLoading(true)
    try {
      const response = await api.orders.walkIn({
        customerId: form.customerId,
        outletId: form.outletId,
        services: form.selectedServices
      })
      router.push(`/orders/${response.id}/step2-services`)
    } catch (err: any) {
      alert('Gagal membuat pesanan: ' + (err.response?.data?.message || err.message))
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout userRole={user?.role || 'StoreAdmin'}>
      <TopBar userRole={user?.role || 'StoreAdmin'} />
      <div className="pt-4 max-w-2xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-tl mb-6">Step 1: Pilih Pelanggan</h2>

        {error && (
          <div className="bg-danger/10 text-danger rounded-xl p-4 mb-6">
            <p>{error}</p>
          </div>
        )}

        {loading ? (
          <p className="text-body">Memuat data...</p>
        ) : (
          <form className="space-y-6">
            {/* Customer Selection */}
            <div className="bg-card rounded-2xl p-6">
              <h3 className="text-body font-medium mb-4">Pilih Pelanggan</h3>
              <select
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
                className="input w-full"
              >
                <option value="">-- Pilih pelanggan --</option>
                {customers.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name} - {c.email}
                  </option>
                ))}
              </select>
            </div>

            {/* Outlet Selection */}
            <div className="bg-card rounded-2xl p-6">
              <h3 className="text-body font-medium mb-4">Pilih Outlet</h3>
              <select
                value={form.outletId}
                onChange={(e) => setForm({ ...form, outletId: e.target.value })}
                className="input w-full"
              >
                <option value="">-- Pilih outlet --</option>
                {outlets.map((o: any) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Services Selection */}
            <div className="bg-card rounded-2xl p-6">
              <h3 className="text-body font-medium mb-4">Pilih Layanan</h3>
              <p className="text-caption text-ink-lighter">
                Outlet: {form.outletId ? outlets.find((o: any) => o.id === form.outletId)?.name || '' : ''}
              </p>
              <div className="space-y-3">
                {services.map((s: any) => {
                  const outletServices = form.outletId
                    ? outlets.find((o: any) => o.id === form.outletId)?.services || []
                    : []
                  const isAvailable = outletServices.some((os: any) => os.id === s.id)
                  return (
                    <div
                      key={s.id}
                      className={`flex items-center justify-between py-2 border-b border-border/50 last:border-0 ${isAvailable ? '' : 'opacity-50 cursor-not-allowed'}`}
                    >
                      <span className="font-medium">
                        {s.name}
                      </span>
                      <span className="text-caption text-ink-lighter">
                        {s.pricePerKg > 0 ? `Rp ${s.pricePerKg.toLocaleString()}/kg` : `Rp ${s.pricePerPiece?.toLocaleString() || 0}/pcs`}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => router.push('/stores')}
                className="btn btn-secondary flex-1"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={form.customerId === '' || form.outletId === ''}
                className="btn btn-primary flex-1"
              >
                {loading ? 'Memproses...' : 'Lanjut ke Step 2'}
              </button>
            </div>
          </form>
        )}
      </div>
    </Layout>
  )
}

export default Step1Customer