import { useState } from 'react'
import api from '@/services/api'
import { useStore } from '@/store'
import { useRouter } from 'next/navigation'
import { Layout } from '@/components/layout/Layout'
import { TopBar } from '@/components/layout/TopBar'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

const StoreForm = ({ mode: modeMode = 'create', initialData }: { mode: 'create' | 'edit'; initialData?: any }) => {
  const { user } = useStore()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Schema
  const schema = yup.object().shape({
    name: yup.string().required('Nama toko wajib diisi').min(2, 'Minimal 2 karakter'),
    slug: yup.string().required('Slug wajib diisi').min(2, 'Minimal 2 karakter').matches(/^[a-z0-9-]+$/, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung'),
    description: yup.string().max(200, 'Maksimal 200 karakter'),
    phone: yup.string().matches(/^[0-9+]+$/, 'Hanya angka dan tanda +'),
    email: yup.string().email('Email tidak valid').max(100, 'Maksimal 100 karakter'),
    isActive: yup.boolean(),
    operatingHours: yup.string().max(50, 'Maksimal 50 karakter'),
    latitude: yup.number().optional(),
    longitude: yup.number().optional(),
    pricePerKg: yup.number().optional().moreThan(0, 'Harga per kg harus > 0'),
    pricePerPiece: yup.number().optional().moreThan(0, 'Harga per pc harus > 0'),
  })

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<{
    name: string
    slug: string
    description?: string
    phone?: string
    email?: string
    isActive?: boolean
    operatingHours?: string
    latitude?: number
    longitude?: number
    pricePerKg?: number
    pricePerPiece?: number
  }>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: initialData?.name || '',
      slug: initialData?.slug || '',
      description: initialData?.description || '',
      phone: initialData?.phone || '',
      email: initialData?.email || '',
      isActive: initialData?.isActive !== false,
      operatingHours: initialData?.operatingHours || '',
      latitude: initialData?.latitude,
      longitude: initialData?.longitude,
      pricePerKg: initialData?.pricePerKg,
      pricePerPiece: initialData?.pricePerPiece,
    },
  })

  const onSubmit = async (data: any) => {
    setSaving(true)
    setError(null)
    try {
      if (modeMode === 'create') {
        await api.stores.create(data)
      } else if (modeMode === 'edit' && initialData) {
        await api.stores.update(initialData.id, data)
      }
      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        router.push(modeMode === 'create' ? '/stores' : '/stores')
      }, 1500)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menyimpan toko')
      setSaving(false)
    }
  }

  return (
    <Layout userRole={user?.role || 'PlatformAdmin'}>
      <TopBar userRole={user?.role || 'PlatformAdmin'} />
      <div className="pt-4 max-w-2xl mx-auto px-4">
        <h2 className="text-2xl font-bold text-tl mb-6">
          {modeMode === 'create' ? 'Buat Toko Baru' : 'Edit Toko'}
        </h2>

        {error && (
          <div className="bg-danger/10 text-danger rounded-xl p-4 mb-6">
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-success/10 text-success rounded-xl p-4 mb-6">
            <p>Toko berhasil disimpan</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="label">Nama Toko</label>
            <input
              {...register('name')}
              className={`input ${errors.name && 'border-danger'}`}
              placeholder="Mis: Laundry Kita"
            />
            {errors.name && (
              <p className="text-danger text-caption mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="label">Slug</label>
            <input
              {...register('slug')}
              className={`input ${errors.slug && 'border-danger'}`}
              placeholder="laundry-kita"
            />
            {errors.slug && (
              <p className="text-danger text-caption mt-1">{errors.slug.message}</p>
            )}
          </div>

          <div>
            <label className="label">Deskripsi</label>
            <input
              {...register('description')}
              className="input"
              placeholder="Deskripsi toko..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">No. Telepon</label>
              <input
                {...register('phone')}
                className="input"
                placeholder="081234567890"
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                {...register('email')}
                className="input"
                placeholder="contact@laundry.com"
              />
            </div>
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

          <div>
            <label className="label">Jam Operasional</label>
            <input
              {...register('operatingHours')}
              className="input"
              placeholder="Mis: 08:00 - 22:00"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Harga per kg</label>
              <input
                {...register('pricePerKg')}
                type="number"
                className="input"
                placeholder="0"
              />
            </div>
            <div>
              <label className="label">Harga per pcs</label>
              <input
                {...register('pricePerPiece')}
                type="number"
                className="input"
                placeholder="0"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className={`btn ${saving ? 'btn-secondary' : 'btn-primary'} w-full`}
          >
            {saving ? 'Menyimpan...' : modeMode === 'create' ? 'Buat Toko' : 'Update Toko'}
          </button>
        </form>
      </div>
    </Layout>
  )
}

export default StoreForm