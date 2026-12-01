import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

interface LayoutProps {
  children: React.ReactNode
  userRole: 'PlatformAdmin' | 'StoreAdmin' | 'Customer' | 'Courier'
}

export const Layout = ({ children, userRole }: LayoutProps) => {
  return (
    <div className="min-h-screen bg-bg font-sans">
      <TopBar userRole={userRole} />
      <div className="container mx-auto py-8">
        <Sidebar role={userRole} />
        <main className="ml-64 min-h-screen">
          {children}
        </main>
      </div>
    </div>
  )
}
