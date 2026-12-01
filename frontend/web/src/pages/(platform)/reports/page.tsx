import { useEffect, useState } from 'react'
import api from '@/services/api'
import { useStore } from '@/store'
import { Layout } from '@/components/layout/Layout'
import { TopBar } from '@/components/layout/TopBar'

// Simple chart components using SVG (will replace with LiveCharts2 later)
const LineChart = ({ data, color = '#00BFA6' }: { data?: { label: string; value: number }[]; color?: string }) => {
  if (!data || data.length === 0) return null
  const width = 600
  const height = 200
  const padding = 40
  const maxValue = Math.max(...data.map(d => d.value), 1)
  const minValue = Math.min(...data.map(d => d.value), 0)
  
  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1)) * (width - 2 * padding)
    const y = height - padding - ((d.value - minValue) / (maxValue - minValue || 1)) * (height - 2 * padding)
    return { x, y }
  })

  const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="w-full">
      {/* Area gradient */}
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Area */}
      <path
        d={`${pathData} L${points[points.length - 1].x} ${height - padding} L${points[0].x} ${height - padding} Z`}
        fill="url(#areaGradient)"
      />
      {/* Line */}
      <path d={pathData} stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* Points */}
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill={color} stroke="white" strokeWidth="2" />
      ))}
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
        <line
          key={ratio}
          x1={padding}
          y1={height - padding - ratio * (height - 2 * padding)}
          x2={width - padding}
          y2={height - padding - ratio * (height - 2 * padding)}
          stroke="#e0e0e0"
          strokeDasharray="4,4"
        />
      ))}
    </svg>
  )
}

const BarChart = ({ data, color = '#00BFA6' }: { data: { label: string; value: number }[]; color?: string }) => {
  const width = 600
  const height = 200
  const padding = 40
  const maxValue = Math.max(...data.map(d => d.value), 1)
  const barWidth = (width - 2 * padding) / data.length * 0.6
  const gap = (width - 2 * padding) / data.length * 0.4

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="w-full">
      {data.map((d, i) => {
        const barHeight = (d.value / maxValue) * (height - 2 * padding)
        const x = padding + i * (barWidth + gap)
        const y = height - padding - barHeight
        return (
          <g key={i}>
            <rect x={x} y={y} width={barWidth} height={barHeight} fill={color} rx={2} />
            <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" fontSize="10" fill="#333">
              {d.value.toLocaleString()}
            </text>
            <text x={x + barWidth / 2} y={height - padding + 15} textAnchor="middle" fontSize="10" fill="#666">
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

const ReportsPage = () => {
  const { user } = useStore()
  const [loading, setLoading] = useState(false)
  const [reports, setReports] = useState<any>({
    revenue: [],
    orders: [],
    services: [],
    customers: []
  })
  const [dateRange, setDateRange] = useState({
    from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true)
      try {
        const [revenue, orders, services, customers] = await Promise.all([
          api.reports.revenue(dateRange.from, dateRange.to),
          api.reports.orders(dateRange.from, dateRange.to),
          api.reports.services(dateRange.from, dateRange.to),
          api.reports.customers(dateRange.from, dateRange.to),
        ])
        setReports({ revenue, orders, services, customers })
      } catch (err) {
        console.error('Gagal fetch laporan:', err)
        // Mock data for demo
        setReports({
          revenue: Array.from({ length: 7 }, (_, i) => ({
            label: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('id-ID', { weekday: 'short' }),
            value: Math.floor(Math.random() * 5000000) + 1000000
          })),
          orders: Array.from({ length: 7 }, (_, i) => ({
            label: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toLocaleDateString('id-ID', { weekday: 'short' }),
            value: Math.floor(Math.random() * 50) + 10
          })),
          services: [
            { label: 'Cuci Kering', value: 120 },
            { label: 'Cuci Setrika', value: 95 },
            { label: 'Dry Clean', value: 45 },
            { label: 'Lainnya', value: 30 }
          ],
          customers: [
            { label: 'Pelanggan Baru', value: 25 },
            { label: 'Pelanggan Lama', value: 180 }
          ]
        })
      } finally {
        setLoading(false)
      }
    }
    fetchReports()
  }, [dateRange])

  return (
    <Layout userRole={user?.role || 'StoreAdmin'}>
      <TopBar userRole={user?.role || 'StoreAdmin'} />
      <div className="pt-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-tl">Laporan & Analitik</h2>
          <div className="flex gap-3">
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
              className="input w-40"
            />
            <span className="text-body">s/d</span>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
              className="input w-40"
            />
            <button className="btn btn-primary">Terapkan</button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="card p-6">
            <p className="text-caption text-ink-lighter">Total Pendapatan</p>
            <p className="text-3xl font-bold text-tl mt-1">
              Rp {reports.revenue.reduce((sum: number, d: any) => sum + d.value, 0).toLocaleString()}
            </p>
          </div>
          <div className="card p-6">
            <p className="text-caption text-ink-lighter">Total Pesanan</p>
            <p className="text-3xl font-bold text-tl mt-1">
              {reports.orders.reduce((sum: number, d: any) => sum + d.value, 0).toLocaleString()}
            </p>
          </div>
          <div className="card p-6">
            <p className="text-caption text-ink-lighter">Rata-rata/Hari</p>
            <p className="text-3xl font-bold text-tl mt-1">
              Rp {Math.floor(reports.revenue.reduce((sum: number, d: any) => sum + d.value, 0) / (reports.revenue.length || 1)).toLocaleString()}
            </p>
          </div>
          <div className="card p-6">
            <p className="text-caption text-ink-lighter">Pelanggan Baru</p>
            <p className="text-3xl font-bold text-tl mt-1">
              {reports.customers.find((c: any) => c.label === 'Pelanggan Baru')?.value || 0}
            </p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Revenue Chart */}
          <div className="card p-6">
            <h3 className="text-body font-medium mb-4">Pendapatan Harian</h3>
            <LineChart data={reports.revenue} color="#00BFA6" />
          </div>
          {/* Orders Chart */}
          <div className="card p-6">
            <h3 className="text-body font-medium mb-4">Jumlah Pesanan Harian</h3>
            <LineChart data={reports.orders} color="#FFB800" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Services Distribution */}
          <div className="card p-6">
            <h3 className="text-body font-medium mb-4">Distribusi Layanan</h3>
            <BarChart data={reports.services} color="#00BFA6" />
          </div>
          {/* Customer Types */}
          <div className="card p-6">
            <h3 className="text-body font-medium mb-4">Tipe Pelanggan</h3>
            <BarChart data={reports.customers} color="#FF6B6B" />
          </div>
        </div>

        {/* Export Buttons */}
        <div className="card p-6">
          <h3 className="text-body font-medium mb-4">Ekspor Laporan</h3>
          <div className="flex gap-3">
            <button className="btn btn-secondary">Ekspor PDF</button>
            <button className="btn btn-secondary">Ekspor Excel</button>
            <button className="btn btn-secondary">Ekspor CSV</button>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default ReportsPage