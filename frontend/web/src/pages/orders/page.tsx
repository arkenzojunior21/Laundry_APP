import { useEffect, useState } from 'react'
import api from '@/services/api'
import { useStore } from '@/store'
import { useRouter } from 'next/navigation'
import { Layout } from '@/components/layout/Layout'
import { TopBar } from '@/components/layout/TopBar'

const OrdersPage = () => {
  const { user } = useStore()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [filters, setFilters] = useState({
    status: '',
    dateFrom: '',
    dateTo: '',
    search: ''
  })

  // Fetch orders
  const fetchOrders = async () => {
    setLoading(true)
    try {
      const data = await api.orders.list({
        page,
        pageSize,
        status: filters.status,
        dateFrom: filters.dateFrom,
        dateTo: filters.dateTo,
        search: filters.search
      })
      setOrders(data.items)
      setTotal(data.totalCount)
    } catch (err) {
      console.error('Gagal fetch orders:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [page, filters])

  const handleCreateOrder = () => {
    router.push('/orders/new/step1-customer')
  }

  const handleViewOrder = (orderId: string) => {
    router.push(`/orders/${orderId}`)
  }

  const handlePrintWhatsApp = async (orderId: string) => {
    try {
      const message = await api.whatsapp.generateOrderConfirmation(orderId)
      // Open WhatsApp with pre-filled message
      const encodedMessage = encodeURIComponent(message)
      window.open(`https://wa.me/?text=${encodedMessage}`, '_blank')
    } catch (err) {
      alert('Gagal generate pesan WhatsApp')
    }
  }

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      'Draft': 'badge-secondary',
      'Pending': 'badge-warning',
      'Confirmed': 'badge-primary',
      'Processing': 'badge-info',
      'Ready': 'badge-success',
      'Delivered': 'badge-success',
      'Completed': 'badge-success',
      'Cancelled': 'badge-danger'
    }
    return badges[status] || 'badge-secondary'
  }

  return (
    <Layout userRole={user?.role || 'StoreAdmin'}>
      <TopBar userRole={user?.role || 'StoreAdmin'} />
      <div className="pt-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-tl">Daftar Pesanan</h2>
          <button
            onClick={handleCreateOrder}
            disabled={loading}
            className="btn btn-primary"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h6v-2H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v4h-2v6zM13 9l-2-2v2H8c-1.1 0-2 .9-2 2v2h2V9h2V7c0-1.1-.9-2-2-2h2V5c0-1.1.9-2 2-2h2v2h2v2h2v2h2v2zm7 6V5c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v2h2v2h2v2h2v2zm-7 4h2v2H5v-2h2v2h2v2zm7-14c1.1 0 2 .9 2 2v2h2V5c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2V5zm-2-4h-2V5h2v2zM5 13h2v2H5v-2zm0 4h2v2H5v-2zm4-12l2 .98H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2h-2zm4 16l2-.98c.4-.19.52-.45.52-.77v-4c0-.32-.12-.62-.32-.88l2.06-1.03-1.02-2.05c-.2-.39-.5-.65-.82-.65h-2c-.32 0-.52.26-.52.58v4zm-6 .98l2 .98H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2h-2zm8-.98l2 .98c.4-.19.52-.45.52-.77v-4c0-.32-.12-.62-.32-.88l2.06-1.03-1.02-2.05c-.2-.39-.5-.65-.82-.65h-2c-.32 0-.52.26-.52.58v4zm8-.98l2 .98c.4-.19.52-.45.52-.77v-4c0-.32-.12-.62-.32-.88l2.06-1.03-1.02-2.05c-.2-.39-.5-.65-.82-.65h-2c-.32 0-.52.26-.52.58v4zM3 3v2h2V3H3zm0 18v-2H2v2zm0-8v2H2v-2zm14-2v2H16V3zm-6 8v2H8v-2zm6 10v2h-2v-2z"/></svg>
            Buat Pesanan Baru
          </button>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-2xl p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Cari pesanan..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="input"
            />
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="input"
            >
              <option value="">Semua Status</option>
              <option value="Draft">Draft</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Processing">Processing</option>
              <option value="Ready">Ready</option>
              <option value="Delivered">Delivered</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
              className="input"
              placeholder="Dari tanggal"
            />
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
              className="input"
              placeholder="Sampai tanggal"
            />
          </div>
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="py-12 text-body text-center">Memuat...</div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-ink-lighter text-center">
            <p>Belum ada pesanan</p>
            <p className="mt-2">Klik tombol di atas untuk membuat pesanan baru</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-border bg-card">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pr-4 text-caption font-medium text-left py-3">No. Pesanan</th>
                    <th className="pr-4 text-caption font-medium text-left py-3">Pelanggan</th>
                    <th className="pr-4 text-caption font-medium text-left py-3">Outlet</th>
                    <th className="pr-4 text-caption font-medium text-left py-3">Status</th>
                    <th className="pr-4 text-caption font-medium text-left py-3">Total</th>
                    <th className="pr-4 text-caption font-medium text-left py-3">Tanggal</th>
                    <th className="pr-4 text-caption font-medium text-left py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id} className="border-b border-border/50 hover:bg-tl/5 transition-colors">
                      <td className="pr-4 py-3 font-mono text-sm">{order.orderNumber}</td>
                      <td className="pr-4 py-3">{order.customerName}</td>
                      <td className="pr-4 py-3">{order.outletName}</td>
                      <td className="pr-4 py-3">
                        <span className={`badge ${getStatusBadge(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="pr-4 py-3 font-medium text-tl">
                        Rp {order.totalAmount?.toLocaleString() || '0'}
                      </td>
                      <td className="pr-4 py-3 text-sm">
                        {new Date(order.createdAt).toLocaleDateString('id-ID')}
                      </td>
                      <td className="pr-4 py-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleViewOrder(order.id)}
                            className="text-caption hover:text-tl transition-colors"
                          >
                            Detail
                          </button>
                          <button
                            onClick={() => handlePrintWhatsApp(order.id)}
                            className="text-caption hover:text-success transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="#25D366"><path d="M20.52 3.48A12 12 0 0 1 12 21.6c-1.75 0-3.42-.34-5-.94L2.05 22l1.58-5.36C1.39 15.43 1.05 13.76 1.05 12A12 12 0 0 1 13.05 0h.03c1.83 0 3.55.27 5.14.79 1.58.52 3.05 1.33 4.25 2.53 1.2 1.2 2 2.67 2.53 4.25.52 1.58.79 3.3.79 5.13v.03zM8 10.5l6.5 6.5-1.5 1.5L8 12l-1.5 1.5L8 10.5zm5-4l1.5 1.5L10.5 12l-1.5-1.5L13 6.5z"/></svg>
                            WA
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {total > pageSize && (
              <div className="flex items-center justify-between mt-6">
                <p className="text-caption text-ink-lighter">
                  Menampilkan {(page - 1) * pageSize + 1} - {Math.min(page * pageSize, total)} dari {total} pesanan
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => p - 1)}
                    disabled={page === 1}
                    className="btn btn-secondary"
                  >
                    Sebelumnya
                  </button>
                  <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={page * pageSize >= total}
                    className="btn btn-secondary"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  )
}

export default OrdersPage