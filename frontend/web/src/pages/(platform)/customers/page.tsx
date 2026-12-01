import { useEffect, useState } from 'react'
import { useStore } from '@/store'
import api from '@/services/api'
import { Layout } from '@/components/layout/Layout'
import { TopBar } from '@/components/layout/TopBar'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const CustomerPage = () => {
  const { user } = useStore()
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  // Fetch customers
  useEffect(() => {
    const fetchCustomers = async () => {
      setLoading(true)
      try {
        const data = await api.customers.list()
        setCustomers(data)
      } catch (err) {
        console.error('Gagal fetch customers:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchCustomers()
  }, [])

  // Create customer form schema
  const createCustomerSchema = z.object({
    name: z.string().min(2, 'Nama wajib diisi'),
    email: z.string().email('Email valid'),
    phone: z.string().min(8, 'No telepon wajib diisi'),
  })

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(createCustomerSchema),
  })
  const onSubmit = async (data: z.infer<typeof createCustomerSchema>) => {
    setLoading(true)
    try {
      await api.customers.create(data)
      reset()
      alert('Pelanggan berhasil ditambahkan!')
      const fetchCustomers = async () => {
        const data = await api.customers.list()
        setCustomers(data)
      }
      fetchCustomers()
    } catch (err) {
      alert('Gagal menambah pelanggan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout userRole="Customer">
      <TopBar userRole="Customer" />
      <div className="pt-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-tl">Daftar Pelanggan</h2>
          <button
            onClick={() => reset()}
            disabled={loading}
            className={`btn btn-primary ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h6v-2H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h14c1.1 0 2 .9 2 2v4h-2v6zM13 9l-2-2v2H8c-1.1 0-2 .9-2 2v2h2V9h2V7c0-1.1-.9-2-2-2h2V5c0-1.1.9-2 2-2h2v2h2v2h2v2h2v2zm7 6V5c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v2h2v2h2v2h2v2zm-7 4h2v2H5v-2h2v2h2v2zm7-14c1.1 0 2 .9 2 2v2h2V5c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2V5zm-2-4h-2V5h2v2zM5 13h2v2H5v-2zm0 4h2v2H5v-2zm4-12l2 .98H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2h-2zm4 16l2-.98c.4-.19.52-.45.52-.77v-4c0-.32-.12-.62-.32-.88l2.06-1.03-1.02-2.05c-.2-.39-.5-.65-.82-.65h-2c-.32 0-.52.26-.52.58v4zm-6 .98l2 .98H5c-1.1 0-2 .9-2 2v4c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2v-4c0-1.1-.9-2-2-2h-2zm8-.98l2 .98c.4-.19.52-.45.52-.77v-4c0-.32-.12-.62-.32-.88l2.06-1.03-1.02-2.05c-.2-.39-.5-.65-.82-.65h-2c-.32 0-.52.26-.52.58v4zm8-.98l2 .98c.4-.19.52-.45.52-.77v-4c0-.32-.12-.62-.32-.88l2.06-1.03-1.02-2.05c-.2-.39-.5-.65-.82-.65h-2c-.32 0-.52.26-.52.58v4zM3 3v2h2V3H3zm0 18v-2H2v2zm0-8v2H2v-2zm14-2v2H16V3zm-6 8v2H8v-2zm6 10v2h-2v-2z"/></svg>
            Tambah Pelanggan
          </button>
        </div>

        {/* Customers Table */}
        {loading ? (
          <div className="py-12 text-body">Memuat...</div>
        ) : customers.length === 0 ? (
          <div className="py-12 text-ink-lighter text-center">
            <p>Belum ada pelanggan terdaftar</p>
            <p className="mt-2">Klik tombol di atas untuk menambah</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-border">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="pr-4 text-caption font-medium">Nama</th>
                  <th className="pr-4 text-caption font-medium">Email</th>
                  <th className="pr-4 text-caption font-medium">No Telepon</th>
                  <th className="pr-4 text-caption font-medium">Total Belanja</th>
                  <th className="pr-4 text-caption font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id} className="border-b border-border/50 hover:bg-tl/5 transition-colors">
                    <td className="pr-4 py-3">{customer.name}</td>
                    <td className="pr-4 py-3">{customer.email}</td>
                    <td className="pr-4 py-3">{customer.phone}</td>
                    <td className="pr-4 py-3">
                      <span className="text-tl font-medium">Rp {customer.totalSpent.amount.toLocaleString()}</span>
                    </td>
                    <td className="pr-4 py-3">
                      <button className="text-caption hover:text-tl transition-colors">Detail</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default CustomerPage
