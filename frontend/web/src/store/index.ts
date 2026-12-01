import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface User {
  id: string
  email: string
  name: string
  role: 'PlatformAdmin' | 'StoreAdmin' | 'Customer' | 'Courier'
  storeId?: string
  avatar?: string
}

export interface Notification {
  id: string
  title: string
  message: string
  category: 'info' | 'success' | 'warning' | 'error'
  timestamp: string
  read?: boolean
}

interface AppState {
  user: User | null
  token: string | null
  notifications: Notification[]
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  setNotifications: (notifications: Notification[]) => void
  addNotification: (notification: Notification) => void
  markNotificationRead: (id: string) => void
  logout: () => void
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      notifications: [],
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setNotifications: (notifications) => set({ notifications }),
      addNotification: (notification) =>
        set((state) => ({ notifications: [notification, ...state.notifications] })),
      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),
      logout: () => set({ user: null, token: null, notifications: [] }),
    }),
    {
      name: 'laundry-app-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    }
  )
)