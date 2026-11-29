import { useEffect, useState } from 'react'
import { useStore } from '@/store'
import api from '@/services/api'
import { Layout } from '@/components/layout/Layout'
import { Sidebar } from '@/components/layout/Sidebar'
import { TopBar } from '@/components/layout/TopBar'

const PlatformAdminPage = () => {
  const { user, setUser } = useStore()
  const [dashboardData, setDashboardData] = useState<any>(null)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await api.get('/api/platform/dashboard')
        setDashboardData(data)
      } catch (err) {
        console.error('Gagal fetch dashboard:', err)
      }
    }
    fetchDashboard()
  }, [user])

  return (
    <Layout userRole="PlatformAdmin">
      <TopBar userRole="PlatformAdmin" />
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Stats Cards */}
        <div className="lg:col-span-3 space-y-4">
          {/* Stores Management */}
          <div>
            <h3 className="text-body font-medium mb-4">Manajemen Toko</h3>
            <div className="grid grid-cols-2 gap-4">
              {/* Add Store Card */}
              <div className="card p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h6v-2H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v4h-2v6zM13 9l-2-2v2H8c-1.1 0-2 .9-2 2v2h2V9h2V7c0-1.1-.9-2-2-2h2V5c0-1.1.9-2 2-2h2v2h2v2h2v2h2v2zm7 6V5c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v2h2v2h2v2h2v2zm-7 4h2v2H5v-2h2v2h2v2zm7-14c1.1 0 2 .9 2 2v2h2V5c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2V5zm-2-4h-2V5h2v2zM5 13h2v2H5v-2zm0 4h2v2H5v-2zm4-12l2 .98H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2h-2zm4 16l2-.98c.4-.19.52-.45.52-.77v-4c0-.32-.12-.62-.32-.88l2.06-1.03-1.02-2.05c-.2-.39-.5-.65-.82-.65h-2c-.32 0-.52.26-.52.58v4zm-6 .98l2 .98H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2h-2zm8-.98l2 .98c.4-.19.52-.45.52-.77v-4c0-.32-.12-.62-.32-.88l2.06-1.03-1.02-2.05c-.2-.39-.5-.65-.82-.65h-2c-.32 0-.52.26-.52.58v4zM3 3v2h2V3H3zm0 18v-2H2v2zm0-8v2H2v-2zm14-2v2H16V3zm-6 8v2H8v-2zm6 10v2h-2v-2z"/></svg>
                  <span>Tambah Toko Baru</span>
                </div>
              </div>
              {/* Store List Card */}
              <div className="card p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <span>Daftar Toko</span>
                  <span className="text-caption">14 toko</span>
                </div>
              </div>
            </div>
            {/* Services Management */}
            <div className="card p-4 hover:shadow-md transition-shadow mt-4">
              <h4 className="text-body font-medium mb-3">Manajemen Layanan</h4>
              <div className="grid grid-cols-2 gap-3">
                <button className="btn btn-secondary w-full text-sm">Tambah Layanan</button>
                <button className="btn btn-secondary w-full text-sm">Edit Layanan</button>
              </div>
            </div>
            {/* Reports */}
            <div className="card p-4 hover:shadow-md transition-shadow mt-4">
              <h4 className="text-body font-medium mb-3">Laporan</h4>
              <div className="grid grid-cols-2 gap-3">
                <button className="btn btn-secondary w-full text-sm">Laporan Keuangan</button>
                <button className="btn btn-secondary w-full text-sm">Laporan Aktivitas</button>
              </div>
            </div>
          </div>
          {/* Quick Actions */}
          <aside className="lg:col-span-1">
            <div className="card p-4">
              <h4 className="text-body font-medium mb-3">Aktivitas Terbaru</h4>
              <ul className="space-y-2 text-caption">
                <li>✓ Pesanan baru dari Toko A</li>
                <li>✓ Pembayaran sukses #1234</li>
                <li>✓ New customer register</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </Layout>
  )
}

export default PlatformAdminPage
