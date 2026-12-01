import { useState } from 'react'
import api from '@/services/api'
import { useStore } from '@/store'
import { useRouter } from 'next/navigation'
import { Layout } from '@/components/layout/Layout'
import { TopBar } from '@/components/layout/TopBar'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

const CustomerForm = ({ mode: modeMode = 'create', initialData }: { mode: 'create' | 'edit'; initialData?: any }) => {
  const { user } = useStore()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Schema
  const schema = yup.object().shape({
    name: yup.string().required('Nama pelanggan wajib diisi').min(2, 'Minimal 2 karakter'),
    email: yup.string().required('Email wajib diisi').email('Email tidak valid').max(100, 'Maksimal 100 karakter'),
    phone: yup.string().matches(/^[0-9+]+$/, 'Hanya angka dan tanda +').max(20, 'Maksimal 20 karakter'),
    address: yup.string().max(200, 'Maksimal 200 karakter'),
    points: yup.number().integer().min(0, 'Poin harus >= 0').optional(),
    isActive: yup.boolean(),
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<{
    name: string
    email: string
    phone?: string
    address?: string
    points?: number
    isActive?: boolean
  }>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: initialData?.name || '',
      email: initialData?.email || '',
      phone: initialData?.phone || '',
      address: initialData?.address || '',
      points: initialData?.points || 0,
      isActive: initialData?.isActive !== false,
    },
  })

  const onSubmit = async (data: any) => {
    setSaving(true)
    setError(null)
    try {
      if (modeMode === 'create') {
        await api.customers.create(data)
      } else if (modeMode === 'edit' && initialData) {
        await api.customers.update(initialData.id, data)
      }
      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        router.push(modeMode === 'create' ? '/customers' : '/customers')
      }, 1500)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menyimpan pelanggan')
      setSaving(false)
    }
  }

  return (
    <Layout userRole={user?.role || 'PlatformAdmin'}>
      <TopBar userRole={user?.role || 'PlatformAdmin'} />
      <div className="pt-4 max-w-2xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-tl mb-6">
          {modeMode === 'create' ? 'Tambah Pelanggan Baru' : 'Edit Pelanggan'}
        </h2>

        {error && (
          <div className="bg-danger/10 text-danger rounded-xl p-4 mb-6">
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-success/10 text-success rounded-xl p-4 mb-6">
            <p>Pelanggan berhasil disimpan</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="label">Nama Lengkap</label>
            <input
              {...register('name')}
              className={`input ${errors.name && 'border-danger'}`}
              placeholder="Budi Santoso"
            />
            {errors.name && (
              <p className="text-danger text-caption mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="label">Email</label>
            <input
              {...register('email')}
              className={`input ${errors.email && 'border-danger'}`}
              placeholder="budi@email.com"
            />
            {errors.email && (
              <p className="text-danger text-caption mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="label">No. Telepon</label>
            <input
              {...register('phone')}
              className="input"
              placeholder="081234567890"
            />
          </div>

          <div>
            <label className="label">Alamat</label>
            <input
              {...register('address')}
              className="input"
              placeholder="Jl. Contoh No. 123"
            />
          </div>

          <div>
            <label className="label">Titik Loyalitas</label>
            <input
              {...register('points')}
              type="number"
              className="input"
              placeholder="0"
            />
            <p className="text-caption text-ink-lighter">Total poin loyalitas pelanggan</p>
          </div>

          <div>
            <label className="label">Status</label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  {...register('isActive', { value: true })}
                  checked={initialData?.isActive !== false}
                  className="rounded border-primary"
                />
                Aktif
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  {...register('isActive', { value: false })}
                  checked={initialData?.isActive === false}
                  className="rounded border-danger"
                />
                Tidak Aktif
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className={`btn ${saving ? 'btn-secondary' : 'btn-primary'} w-full`}
          >
            {saving ? 'Menyimpan...' : modeMode === 'create' ? 'Tambah Pelanggan' : 'Update Pelanggan'}
          </button>
        </form>
      </div>
    </Layout>
  )
}

export default CustomerForm