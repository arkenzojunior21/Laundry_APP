'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MapPin, Truck, Clock, CreditCard, Star, Shield, Sparkles } from 'lucide-react'

export default function HomePage() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation tidak didukung browser ini')
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => setLocationError(err.message),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }, [])

  const features = [
    { icon: MapPin, title: 'Terdekat Otomatis', desc: 'Deteksi lokasi & urutkan laundry terdekat dari Anda' },
    { icon: Truck, title: 'Pickup 30 Menit', desc: 'Kurir datang ke depan rumah dalam 30 menit setelah order' },
    { icon: Clock, title: 'Express 3 Jam', desc: 'Cuci kiloan selesai dalam 3 jam, siap diantar kembali' },
    { icon: CreditCard, title: 'Bayar QRIS & Tunai', desc: 'Pembayaran fleksibel: QRIS, tunai, atau transfer' },
    { icon: Star, title: 'Harga Transparan', desc: 'Lihat harga per kg/pcs sebelum order, tidak ada biaya tersembunyi' },
    { icon: Shield, title: 'Garansi Kepuasan', desc: 'Tidak puas? Kami cuci ulang gratis, no questions asked' },
  ]

  const stats = [
    { value: '500+', label: 'Outlet Terdaftar' },
    { value: '50K+', label: 'Order Bulanan' },
    { value: '4.9', label: 'Rating Rata-rata' },
    { value: '24/7', label: 'Layanan Customer Service' },
  ]

  return (
    <div className="min-h-screen">
      {/* Top Bar */}
      <header className="topbar">
        <div className="topbar-content">
          <Link href="/" className="flex items-center gap-2" aria-label="LaundryAPP Home">
            <div className="w-10 h-10 rounded-xl bg-tl flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-h4 font-bold text-ink hidden sm:block">LaundryAPP</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/stores" className="text-body font-medium text-ink-light hover:text-tl transition-colors">
              Cari Laundry
            </Link>
            <Link href="/login" className="btn-primary text-sm px-4 py-2">
              Masuk / Daftar
            </Link>
          </nav>

          <div className="md:hidden flex items-center gap-2">
            <Link href="/stores" className="btn-primary text-sm px-4 py-2">
              Cari Laundry
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="pt-16">
        <section className="relative overflow-hidden bg-gradient-to-b from-tl/5 via-white to-white">
          <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-5" aria-hidden="true" />
          
          <div className="container mx-auto px-4 py-20 md:py-32 relative">
            <div className="max-w-3xl mx-auto text-center">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-tl/10 text-tl text-caption font-semibold mb-6 animate-fade-in">
                <Sparkles className="w-4 h-4" /> Baru: Express 3 Jam & Pickup 30 Menit
              </span>
              
              <h1 className="text-display md:text-[5rem] text-ink font-bold leading-tight mb-6 animate-slide-up">
                Laundry Terdekat,{' '}
                <span className="text-tl">Di Antar Ke Pintu</span>
              </h1>
              
              <p className="text-body-lg text-ink-light mb-8 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
                Platform marketplace laundry multi-store pertama di Indonesia. 
                Bandingkan harga, pilih outlet terdekat, order via WhatsApp — selesai dalam 3 langkah.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
                <Link 
                  href="/stores" 
                  className="btn-primary text-lg px-8 py-4 w-full sm:w-auto"
                >
                  <MapPin className="w-5 h-5" /> Cari Laundry Terdekat
                </Link>
                <Link 
                  href="/stores" 
                  className="btn-outline text-lg px-8 py-4 w-full sm:w-auto"
                >
                  Cara Kerja
                </Link>
              </div>

              {/* Location Status */}
              <div className="mt-8 flex items-center justify-center gap-2 text-body-sm text-ink-light animate-fade-in" style={{ animationDelay: '300ms' }}>
                {location ? (
                  <>
                    <MapPin className="w-4 h-4 text-success" />
                    <span>Lokasi terdeteksi — menampilkan laundry terdekat dari Anda</span>
                  </>
                ) : locationError ? (
                  <>
                    <MapPin className="w-4 h-4 text-warning" />
                    <span>Izinkan akses lokasi untuk melihat laundry terdekat</span>
                  </>
                ) : (
                  <>
                    <MapPin className="w-4 h-4 animate-pulse text-ink-lighter" />
                    <span>Mendeteksi lokasi...</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-white border-y border-border">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, i) => (
                <div key={stat.label} className="text-center animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="text-display md:text-4xl font-bold text-tl mb-2">{stat.value}</div>
                  <div className="text-body text-ink-light">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-bg">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-h2 text-ink mb-4">Kenapa Pilih LaundryAPP?</h2>
              <p className="text-body-lg text-ink-light max-w-2xl mx-auto">
                Kami menghadirkan pengalaman laundry modern dengan teknologi marketplace
                yang memudahkan Anda menemukan laundry terbaik di sekitar Anda.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, i) => (
                <article 
                  key={feature.title} 
                  className="card-hover p-6 group"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className="w-12 h-12 rounded-xl bg-tl/10 flex items-center justify-center mb-4 group-hover:bg-tl group-hover:text-white transition-colors">
                    <feature.icon className="w-6 h-6 text-tl group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-h4 text-ink mb-2">{feature.title}</h3>
                  <p className="text-body text-ink-light">{feature.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-h2 text-ink mb-4">Cara Kerja: 3 Langkah Mudah</h2>
              <p className="text-body-lg text-ink-light max-w-2xl mx-auto">
                Dari cari laundry hingga pakaian bersih di tangan Anda — semuanya via smartphone.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="relative">
                <div className="absolute left-1/2 top-10 -translate-x-1/2 w-1 h-[calc(100%-20px)] bg-tl/20 hidden md:block" />
                
                <div className="relative z-10 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-tl flex items-center justify-center shadow-chingu">
                    <span className="text-3xl font-bold text-white">1</span>
                  </div>
                  <h3 className="text-h4 text-ink mb-2">Cari & Pilih</h3>
                  <p className="text-body text-ink-light">
                    Izinkan lokasi atau pilih kota. Lihat daftar laundry terdekat dengan harga, rating, dan jam buka.
                  </p>
                </div>
              </div>

              <div className="relative">
                <div className="absolute left-1/2 top-10 -translate-x-1/2 w-1 h-[calc(100%-20px)] bg-tl/20 hidden md:block" />
                
                <div className="relative z-10 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-tl flex items-center justify-center shadow-chingu">
                    <span className="text-3xl font-bold text-white">2</span>
                  </div>
                  <h3 className="text-h4 text-ink mb-2">Order via WhatsApp</h3>
                  <p className="text-body text-ink-light">
                    Isi form 3 langkah: data diri → pilih layanan & berat → kirim ke WhatsApp laundry. Otomatis terisi!
                  </p>
                </div>
              </div>

              <div className="relative">
                <div className="relative z-10 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-tl flex items-center justify-center shadow-chingu">
                    <span className="text-3xl font-bold text-white">3</span>
                  </div>
                  <h3 className="text-h4 text-ink mb-2">Pickup & Selesai</h3>
                  <p className="text-body text-ink-light">
                    Kurir ambil 30 menit. Express 3 jam atau reguler besok. Bayar QRIS/tunai saat diantar kembali.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-tl relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10" aria-hidden="true" />
          
          <div className="container mx-auto px-4 relative">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-h1 text-white mb-4">Siap Laundry Hari Ini?</h2>
              <p className="text-body-lg text-tl-light mb-8">
                Temukan laundry terdekat, bandingkan harga, dan order dalam hitungan menit.
              </p>
              <Link 
                href="/stores" 
                className="btn-yl text-lg px-8 py-4 inline-flex items-center gap-2"
              >
                <MapPin className="w-5 h-5" /> Mulai Cari Laundry
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-ink text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl bg-tl flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <span className="text-h4 font-bold">LaundryAPP</span>
              </Link>
              <p className="text-body text-slate-300 max-w-xs">
                Platform marketplace laundry multi-store pertama di Indonesia. 
                Menghubungkan Anda dengan laundry terbaik di sekitar Anda.
              </p>
            </div>

            <div>
              <h4 className="text-h4 font-semibold mb-4">Layanan</h4>
              <ul className="space-y-2 text-slate-300">
                <li><Link href="/stores" className="hover:text-tl-light transition-colors">Cari Laundry</Link></li>
                <li><Link href="#" className="hover:text-tl-light transition-colors">Cara Kerja</Link></li>
                <li><Link href="#" className="hover:text-tl-light transition-colors">Harga & Layanan</Link></li>
                <li><Link href="#" className="hover:text-tl-light transition-colors">Area Layanan</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-h4 font-semibold mb-4">Bantuan</h4>
              <ul className="space-y-2 text-slate-300">
                <li><Link href="#" className="hover:text-tl-light transition-colors">FAQ</Link></li>
                <li><Link href="#" className="hover:text-tl-light transition-colors">Kontak Kami</Link></li>
                <li><Link href="#" className="hover:text-tl-light transition-colors">Syarat & Ketentuan</Link></li>
                <li><Link href="#" className="hover:text-tl-light transition-colors">Kebijakan Privasi</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-body-sm text-slate-400">
              © 2024 LaundryAPP. Hak cipta dilindungi.
            </p>
            <div className="flex items-center gap-6">
              <a href="#" className="text-slate-400 hover:text-tl-light transition-colors" aria-label="Instagram">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.441s.645 1.441 1.441 1.441c.795 0 1.439-.645 1.439-1.441s-.644-1.441-1.439-1.441z"/></svg>
              </a>
              <a href="#" className="text-slate-400 hover:text-tl-light transition-colors" aria-label="Twitter">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="#" className="text-slate-400 hover:text-tl-light transition-colors" aria-label="LinkedIn">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}