import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import api from '@/services/api'

const loginSchema = z.object({
  email: z.string().email('Email valid'),
  password: z.string().min(6, 'Minimal 6 karakter'),
})

type LoginForm = z.infer<typeof loginSchema>

export const SignInPage = () => {
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  })
  const onSubmit = async (data: LoginForm) => {
    setLoading(true)
    try {
      const response = await api.auth.login(data.email, data.password)
      localStorage.setItem('token', response.token)
      router.push('/')
    } catch (err) {
      alert('Login gagal: email/password salah')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl p-8 w-full max-w-md shadow-xl max-w-xs">
        <h2 className="text-2xl font-bold text-tl text-center mb-6">Masuk ke Akun</h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email */}
          <div>
            <label className="label">Email</label>
            <input
              {...register('email')}
              className={`input ${errors.email && 'input-error'}`}
              placeholder="example@laundry.com"
              required
            />
            {errors.email && <p className="text-danger text-xs mt-1">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="label">Password</label>
            <input
              {...register('password')}
              type="password"
              className="input"
              placeholder="Masukan password"
              required
            />
            {errors.password && <p className="text-danger text-xs mt-1">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`btn btn-primary w-full ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Mengirim...' : 'Masuk'}
          </button>
        </form>

        <p className="text-caption text-ink-lighter text-center mt-4">
          Belum punya akun? <a href="/auth/register" className="text-tl font-medium underline">Daftar</a>
        </p>
      </div>
    </div>
  )
}

export default SignInPage
