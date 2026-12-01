import { useState } from 'react'

export const TopBar = ({ userRole }: { userRole: 'PlatformAdmin' | 'StoreAdmin' | 'Customer' | 'Courier' }) => {
  const [notifCount, setNotifCount] = useState(0)

  const toggleNotif = () => setNotifCount(prev => prev === 0 ? 1 : 0)

  return (
    <header className="topbar">
      <div className="topbar-content container mx-auto flex items-center justify-between h-16">
        {/* Left: Page Title */}
        <div className="flex items-center gap-3">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M10 6L8.59 7.41 14.17 13H10V6zm4 8l-2.29 2.29a1 1 0 0 1-1.42 0l-1.41-1.41 1.41-1.41 1.42 0l1.41 1.41-2.29 2.29zM15.5 4.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"/></svg>
          <span className="text-body font-semibold">LaundryAPP</span>
        </div>

        {/* Right: Connection + Notif Bell */}
        <div className="flex items-center gap-3">
          {/* Connection Indicator */}
          <div className="conn-indicator conn-offline">
            <span className="conn-dot conn-dot-offline" />
            Offline
          </div>

          {/* Notification Bell */}
          <div
            className="notif-bell"
            onClick={toggleNotif}
            role="button"
            aria-label="Notifikasi"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-2c0 1.1.89 2 2 2zm6-6v-5c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v5c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2zm-4-4c1.1 0 2 .9 2 2h2c1.1 0 2-.9 2-2v-2c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v2zm-8 0c1.1 0 2 .9 2 2h2c1.1 0 2-.9 2-2v-2c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v2zm8-6V7c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v2h2c1.1 0 2-.9 2-2zm-4 8c1.1 0 2 .9 2 2h2c1.1 0 2-.9 2-2v-2c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v2zm-8 0c1.1 0 2 .9 2 2h2c1.1 0 2-.9 2-2v-2c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v2z"/></svg>
            <span className="notif-badge" id="notif-badge">
              {notifCount > 0 ? notifCount : ''}
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
