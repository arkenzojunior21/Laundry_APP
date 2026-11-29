import Link from 'next/link'

interface SidebarItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  badge?: number
  role?: 'PlatformAdmin' | 'StoreAdmin' | 'Customer'
}

const sidebarItems: Record<string, SidebarItem> = {
  dashboard: {
    label: 'Beranda',
    href: '/',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 13h2l7 7v9l-2-2h2l-7 7v-9H3zM14 3h5v2h-5V3zm0 5h5v2h-5V8zm0 5h5v2h-5v-5zm-11 4h2l7 7v9l-2-2h-2l-7 7v-9H6z"/></svg>,
    role: 'PlatformAdmin',
  },
  stores: {
    label: 'Toko',
    href: '/stores',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6v14c0 1.1.9 2 2 2h14v-2H5c-1.1 0-2-.9-2-2V6zm4 10H5v2h6v-2zm4 0h2v2h-2v-2zm4-4H9v2h12V7z"/></svg>,
    role: 'StoreAdmin',
  },
  customers: {
    label: 'Pelanggan',
    href: '/customers',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M1 2h2v2H1V2zm0 5h2v2H1V7zm0 5h2v2H1v-2zm5-3h2v2h-2V7zm0 5h2v2H6v-2zm5 0h2v2h-2v-2zm0-3h2v2h-2V7zm5-3h2v2h-2V7zM6 10h4v2H6V10zm4 4h2v6h-2v-6zm-4-4H5v2h6v-2zm4 4v2h2V12h-2v-2zm0-8v2h2V7h-2zm4 8v2h2h-2v-2zm4-8v2h2V7h-2zm4 4h2v2h-2v-2zm-4-4H9v2h12V7zm4 8h2v2h-2V7zm0 8h2v2h-2V7z"/></svg>,
    role: 'Customer',
  },
  orders: {
    label: 'Pesanan',
    href: '/orders',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6a2 2 0 0 0-2 2v2h16V4zm0 4h-2v2h2V6zm0 9h-2v2h2v-2zm0 5h-2v2h2v-2zm-7-6v2h2V6h-2zm7 15v-2h2v2h-2zm0-15v2h2V6h-2zM5 13h2v2H5v-2zm0 4h2v2h-5v-2zm0 4h2v2h-5v-2zm7-8h2v2h-2V6h-2zm7 9h-2v2h2V6zm0 5h-2v2h2v-2z"/></svg>,
    role: 'StoreAdmin',
  },
  reports: {
    label: 'Laporan',
    href: '/reports',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3v18h18v-2H5v-2H3V3zm0 13h18v-2H3v2zm0 13h18v-2H3v2zm0-13h18v-2H3v2zm16-15H7c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2v-2H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2v2h-2V3zm-4 18H5v-2h14v2zm2-16c1.1 0 2 .9 2 2v14c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2zM5 13h14v-2H5v2zm0 4h14v-2H5v2zm0-12h6v-2H5v2zm0 8h6v-2H5v2z"/></svg>,
    role: 'PlatformAdmin',
  },
}

export const Sidebar = ({ role }: { role: 'PlatformAdmin' | 'StoreAdmin' | 'Customer' }) => {
  const menuItems = Object.entries(sidebarItems)
    .filter(([key, item]) => item.role === role || item.role === undefined)
    .map(([key, item]) => item)

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white/95 backdrop-blur-sm border-r border-border shadow-sm min-h-screen">
      <div className="p-4 pt-6">
        <Link href="/" className="flex items-center gap-3 mb-8">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M3 13h2l7 7v9l-2-2h2l-7 7v-9H3zM14 3h5v2h-5V3zm0 5h5v2h-5V8zm0 5h5v2h-5v-5zm-11 4h2l7 7v9l-2-2h-2l-7 7v-9H6z"/></svg>
          <span className="text-xl font-bold text-tl">LaundryAPP</span>
        </Link>

        <nav>
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item.label}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-3 py-2 rounded-full text-caption hover:bg-tl/10 transition-colors duration-fast"
                  style={{ color: item.role === role || item.role === undefined ? 'currentColor' : 'inherit' }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-8 pt-8 border-t border-border">
          <div className="flex items-center gap-2 text-caption font-small">
            <span>Versi 1.0.0</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
