import { useEffect, useState } from 'react'
import api from '@/services/api'
import { useStore } from '@/store'
import { useRouter } from 'next/navigation'
import { Layout } from '@/components/layout/Layout'

const DashboardPage = () => {
  const { user, setNotifications } = useStore()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [dashboard, setDashboard] = useState<any>(null)
  const [notifications, setNotificationsState] = useState<any[]>([])
  const [lowStockItems, setLowStockItems] = useState<any[]>([])
  const [revenueData, setRevenueData] = useState<any[]>([])
  const [ordersData, setOrdersData] = useState<any[]>([])

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true)
      try {
        const [dashResp, notifResp, revResp, ordersResp] = await Promise.all([
          api.platform.dashboard(),
          api.platform.customers().then((c: any) => c.slice(0, 5)),
          api.reports.revenue(
            new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            new Date().toISOString().split('T')[0]
          ),
          api.reports.orders(
            new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            new Date().toISOString().split('T')[0]
          )
        ])
        setDashboard(dashResp)
        setNotificationsState(notifResp)
        setRevenueData(revResp)
        setOrdersData(ordersResp)
      } catch (err) {
        console.error('Gagal fetch dashboard:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  const handleCreateStore = () => {
    router.push('/stores/new')
  }

  const handleCreateCustomer = () => {
    router.push('/customers/new')
  }

  const getStatusBadge = (status: string) => {
    const badges: Record<string, string> = {
      'Active': 'badge-success',
      'Inactive': 'badge-danger',
      'Pending': 'badge-warning'
    }
    return badges[status] || 'badge-secondary'
  }

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      'PlatformAdmin': 'text-tl',
      'StoreAdmin': 'text-primary',
      'Customer': 'text-success'
    }
    return colors[role] || 'text-ink'
  }

  return (
    <Layout userRole={user?.role || 'PlatformAdmin'}>
      <div className="pt-4">
        <div className="max-w-7xl mx-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {dashboard && (
              <>
                <div className="card p-6">
                  <p className="text-caption text-ink-lighter">Total Toko</p>
                  <p className="text-3xl font-bold text-tl mt-1">
                    {dashboard.totalStores || 0}
                  </p>
                </div>
                <div className="card p-6">
                  <p className="text-caption text-ink-lighter">Total Pelanggan</p>
                  <p className="text-3xl font-bold text-tl mt-1">
                    {dashboard.totalCustomers || 0}
                  </p>
                </div>
                <div className="card p-6">
                  <p className="text-caption text-ink-lighter">Total Pendapatan (30 hari)</p>
                  <p className="text-3xl font-bold text-tl mt-1">
                    Rp {(dashboard.totalRevenue || 0).toLocaleString()}
                  </p>
                </div>
                <div className="card p-6">
                  <p className="text-caption text-ink-lighter">Pesanan Menunggu</p>
                  <p className="text-3xl font-bold text-warning mt-1">
                    {dashboard.pendingOrders || 0}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Recent Notifications */}
          {user?.role === 'PlatformAdmin' && loading === false && (
            <div className="card p-6 mb-8">
              <h3 className="text-body font-medium mb-4">Notifikasi Terbaru</h3>
              {notifications.length === 0 ? (
                <p className="text-ink-lighter">Tidak ada notifikasi baru</p>
              ) : (
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div key={notif.id} className="flex items-start gap-3 p-3 rounded-xl bg-ink/5">
                      <div className={`w-3 h-3 rounded-full ${getStatusBadge(notif.category)}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{notif.title}</p>
                        <p className="text-caption text-ink-lighter text-sm">
                          {notif.message}
                        </p>
                        <p className="text-xs text-ink-lighter">
                          {new Date(notif.timestamp).toLocaleDateString('id-ID')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Revenue Chart */}
          {loading === false && (
            <div className="card p-6 mb-8">
              <h3 className="text-body font-medium mb-4">Pendapatan Harian (30 Hari)</h3>
              <svg width="100%" height={200} viewBox="0 0 800 200" className="w-full">
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00BFA6" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#00BFA6" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {revenueData.length > 0 && (
                  <>
                    <path
                      d={revenueData
                        .map((d, i) => {
                          const x = (i / (revenueData.length - 1)) * 760 + 20
                          const y = 180 - ((d.value - 0) / 5000000) * 140
                          return i === 0 ? `M${x} ${y}` : `L${x} ${y}`
                        })
                        .join(' ')}
                      fill="url(#revenueGradient)"
                    />
                    {revenueData.map((d, i) => {
                      const x = (i / (revenueData.length - 1)) * 760 + 20
                      const y = 180 - ((d.value - 0) / 5000000) * 140
                      return (
                        <g key={i}>
                          <circle cx={x} cy={y} r={4} fill="#00BFA6" />
                          <text x={x} y={y - 10} textAnchor="middle" fontSize="10" fill="#333">
                            {d.label}
                          </text>
                          <text x={x} y={y + 20} textAnchor="middle" fontSize="10" fill="#666">
                            {d.value.toLocaleString()}
                          </text>
                        </g>
                      )
                    })}
                  </>
                )}
              </svg>
            </div>
          )}

          {/* Recent Orders */}
          <div className="card p-6">
            <h3 className="text-body font-medium mb-4">Pesanan Terbaru</h3>
            {loading ? (
              <p className="text-body">Memuat...</p>
            ) : ordersData.length === 0 ? (
              <p className="text-ink-lighter">Tidak ada pesanan</p>
            ) : (
              <div className="space-y-3 max-h-120 overflow-y-auto">
                {ordersData.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-3 rounded-xl bg-ink/5 hover:bg-tl/5 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="font-medium text-sm">
                        {order.orderNumber}
                      </span>
                      <span className="text-caption text-ink-lighter text-sm">
                        {new Date(order.createdAt).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-tl">
                        Rp {order.totalAmount?.toLocaleString() || '0'}
                      </p>
                      <span className={`badge ${getStatusBadge(order.status)} text-xs`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons for PlatformAdmin */}
          {user?.role === 'PlatformAdmin' && (
            <div className="mt-8 pt-6 border-t border-border">
              <h3 className="text-body font-medium mb-4">Tindakan Cepat</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleCreateStore}
                  className="btn btn-secondary w-full"
                >
                  Buat Toko Baru
                </button>
                <button
                  onClick={handleCreateCustomer}
                  className="btn btn-primary w-full"
                >
                  Tambah Pelanggan
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  )
}

export default DashboardPage