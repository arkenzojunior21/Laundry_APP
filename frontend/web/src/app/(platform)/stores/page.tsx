'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MapPin, Star, Truck, Clock, CreditCard, Navigation, Loader2 } from 'lucide-react'

interface Store {
  id: string
  slug: string
  name: string
  logoUrl: string | null
  phone: string
  address: string
  city: string
  lat: number
  lng: number
  openTime: string
  closeTime: string
  isActive: boolean
  distance?: number
}

const CITIES = [
  { name: 'Semua', value: '' },
  { name: 'Bandung', value: 'Bandung' },
  { name: 'Jakarta', value: 'Jakarta' },
  { name: 'Bekasi', value: 'Bekasi' },
  { name: 'Cimahi', value: 'Cimahi' },
  { name: 'Semarang', value: 'Semarang' },
]

const mockStores: Store[] = [
  {
    id: '1',
    slug: 'laundry-express-bandung',
    name: 'Laundry Express Bandung',
    logoUrl: null,
    phone: '6281234567890',
    address: 'Jl. Cihampelas No. 45, Bandung',
    city: 'Bandung',
    lat: -6.9012,
    lng: 107.6189,
    openTime: '07:00',
    closeTime: '20:00',
    isActive: true,
  },
  {
    id: '2',
    slug: 'clean-wash-jakarta',
    name: 'Clean Wash Jakarta',
    logoUrl: null,
    phone: '6289876543210',
    address: 'Jl. Sudirman No. 123, Jakarta Pusat',
    city: 'Jakarta',
    lat: -6.2088,
    lng: 106.8456,
    openTime: '07:00',
    closeTime: '21:00',
    isActive: true,
  },
  {
    id: '3',
    slug: 'quick-laundry-bekasi',
    name: 'Quick Laundry Bekasi',
    logoUrl: null,
    phone: '6281122334455',
    address: 'Jl. Ahmad Yani No. 12, Bekasi',
    city: 'Bekasi',
    lat: -6.2383,
    lng: 106.9756,
    openTime: '07:00',
    closeTime: '20:00',
    isActive: true,
  },
  {
    id: '4',
    slug: 'fresh-laundry-cimahi',
    name: 'Fresh Laundry Cimahi',
    logoUrl: null,
    phone: '6285566778899',
    address: 'Jl. Raya Cimahi No. 88, Cimahi',
    city: 'Cimahi',
    lat: -6.8721,
    lng: 107.5432,
    openTime: '08:00',
    closeTime: '19:00',
    isActive: true,
  },
  {
    id: '5',
    slug: 'royal-laundry-semarang',
    name: 'Royal Laundry Semarang',
    logoUrl: null,
    phone: '6287788990011',
    address: 'Jl. Pemuda No. 30, Semarang',
    city: 'Semarang',
    lat: -6.9934,
    lng: 110.4201,
    openTime: '07:00',
    closeTime: '20:00',
    isActive: true,
  },
]

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([])
  const [filteredStores, setFilteredStores] = useState<Store[]>([])
  const [selectedCity, setSelectedCity] = useState('')
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [locationError, setLocationError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setTimeout(() => {
      const storesWithDistance = mockStores.map(store => {
        let distance: number | undefined
        if (userLocation) {
          distance = haversine(userLocation.lat, userLocation.lng, store.lat, store.lng)
        }
        return { ...store, distance }
      })
      setStores(storesWithDistance)
      setFilteredStores(storesWithDistance)
      setLoading(false)
    }, 500)
  }, [userLocation])

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation tidak didukung')
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => setLocationError(err.message),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }, [])

  useEffect(() => {
    let filtered = stores
    if (selectedCity) {
      filtered = filtered.filter(s => s.city === selectedCity)
    }
    if (userLocation) {
      filtered = [...filtered].sort((a, b) => (a.distance || 999) - (b.distance || 999))
    }
    setFilteredStores(filtered)
  }, [selectedCity, userLocation, stores])

  const formatDistance = (km?: number) => {
    if (!km) return 'Jauh'
    if (km < 1) return `${Math.round(km * 1000)} m`
    return `${km.toFixed(1)} km`
  }

  const isOpen = (open: string, close: string) => {
    const now = new Date()
    const current = now.getHours() * 60 + now.getMinutes()
    const [openH, openM] = open.split(':').map(Number)
    const [closeH, closeM] = close.split(':').map(Number)
    const openMin = openH * 60 + openM
    const closeMin = closeH * 60 + closeM
    return current >= openMin && current <= closeMin
  }

  return (
    <div className="min-h-screen">
      {/* Top Bar */}
      <header className="topbar">
        <div className="topbar-content">
          <Link href="/" className="flex items-center gap-2" aria-label="LaundryAPP Home">
            <div className="w-10 h-10 rounded-xl bg-tl flex items-center justify-center">
              <Navigation className="w-6 h-6 text-white" />
            </div>
            <span className="text-h4 font-bold text-ink hidden sm:block">LaundryAPP</span>
          </Link>

          <div className="flex-1 max-w-md mx-8 hidden md:block">
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-lighter" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="select w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50 border-slate-200 focus:bg-white"
                aria-label="Pilih kota"
              >
                {CITIES.map(city => (
                  <option key={city.value} value={city.value}>{city.name}</option>
                ))}
              </select>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-4">
            <Link href="/login" className="btn-primary text-sm px-4 py-2">
              Masuk / Daftar
            </Link>
          </nav>
        </div>
      </header>

      <main className="pt-16 pb-16">
        <div className="container mx-auto px-4">
          {/* Header Section */}
          <div className="mb-8 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h1 className="text-h1 text-ink">Cari Laundry Terdekat</h1>
                <p className="text-body text-ink-light mt-1">
                  {filteredStores.length} laundry ditemukan
                  {userLocation && <span className="text-tl font-medium ml-2">(diurutkan dari terdekat)</span>}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm text-ink-light">
                {userLocation ? (
                  <>
                    <MapPin className="w-4 h-4 text-success" />
                    <span>Lokasi aktif</span>
                  </>
                ) : locationError ? (
                  <>
                    <MapPin className="w-4 h-4 text-warning" />
                    <span>Lokasi tidak tersedia - urutan default</span>
                  </>
                ) : (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-ink-lighter" />
                    <span>Mendeteksi lokasi...</span>
                  </>
                )}
              </div>
            </div>

            {/* Mobile City Filter */}
            <div className="md:hidden">
              <label htmlFor="city-filter" className="label">Filter Kota</label>
              <select
                id="city-filter"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="select"
              >
                {CITIES.map(city => (
                  <option key={city.value} value={city.value}>{city.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Store Grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="card p-6 animate-pulse">
                  <div className="h-12 w-full rounded-lg bg-slate-200 mb-4" />
                  <div className="h-6 w-3/4 rounded bg-slate-200 mb-2" />
                  <div className="h-4 w-1/2 rounded bg-slate-200 mb-4" />
                  <div className="h-4 w-full rounded bg-slate-200" />
                </div>
              ))}
            </div>
          ) : filteredStores.length === 0 ? (
            <div className="text-center py-16">
              <MapPin className="w-16 h-16 mx-auto text-slate-300 mb-4" />
              <h3 className="text-h3 text-ink mb-2">Tidak Ada Laundry Ditemukan</h3>
              <p className="text-body text-ink-light mb-6">
                Coba ubah filter kota atau perluas area pencarian
              </p>
              <button
                onClick={() => setSelectedCity('')}
                className="btn-outline px-6 py-2"
              >
                Tampilkan Semua Kota
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStores.map((store, index) => (
                <article
                  key={store.id}
                  className="card-hover p-5 group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl bg-tl/10 flex items-center justify-center flex-shrink-0 group-hover:bg-tl group-hover:text-white transition-colors">
                      {store.logoUrl ? (
                        <img src={store.logoUrl} alt={store.name} className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <Truck className="w-7 h-7 text-tl group-hover:text-white transition-colors" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="text-h4 text-ink truncate">{store.name}</h3>
                        {userLocation && store.distance !== undefined && store.distance < 5 && (
                          <span className="badge-success flex-shrink-0">Terdekat</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-body-sm text-ink-light mb-2 flex-wrap">
                        <MapPin className="w-4 h-4 flex-shrink-0" />
                        <span className="truncate">{store.address}</span>
                        <span className="text-border">•</span>
                        <span>{store.city}</span>
                      </div>
                      <div className="flex items-center gap-3 text-body-sm mb-3">
                        {userLocation && store.distance !== undefined && (
                          <span className="flex items-center gap-1 text-tl font-medium">
                            <MapPin className="w-3.5 h-3.5" />
                            {formatDistance(store.distance)}
                          </span>
                        )}
                        <span className={`flex items-center gap-1 ${isOpen(store.openTime, store.closeTime) ? 'text-success' : 'text-danger'}`}>
                          <span className={`w-2 h-2 rounded-full ${isOpen(store.openTime, store.closeTime) ? 'bg-success' : 'bg-danger'}`} />
                          {isOpen(store.openTime, store.closeTime) ? 'Buka' : 'Tutup'}
                        </span>
                        <span className="text-ink-light">{store.openTime} - {store.closeTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                    <div className="flex items-center gap-3 text-body-sm text-ink-light">
                      <span className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yl" />
                        <span>4.9</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Truck className="w-4 h-4" />
                        <span>Pickup 30 min</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>Express 3 jam</span>
                      </span>
                    </div>
                    <Link
                      href={`/store/${store.slug}`}
                      className="btn-primary text-sm px-4 py-2 group-hover:scale-105 transition-transform"
                    >
                      Lihat Detail
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-ink text-white py-8">
        <div className="container mx-auto px-4 text-center text-body-sm text-slate-400">
          © 2024 LaundryAPP. Hak cipta dilindungi.
        </div>
      </footer>
    </div>
  )
}