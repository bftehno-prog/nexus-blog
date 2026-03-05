'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, UserPlus, Camera, User } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.email || !formData.password) {
      toast.error('Заполните все обязательные поля')
      return
    }

    if (formData.password.length < 6) {
      toast.error('Пароль должен быть не менее 6 символов')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Пароли не совпадают')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          role: 'CLIENT'
        })
      })

      const data = await res.json()

      if (res.ok) {
        toast.success('Регистрация успешна! Войдите в аккаунт')
        router.push('/login')
      } else {
        toast.error(data.error || 'Ошибка регистрации')
      }
    } catch {
      toast.error('Ошибка при регистрации')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] pt-20 pb-8 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <Camera className="h-8 w-8 text-[var(--accent)]" />
            <span className="font-display text-2xl font-bold">ArtNext</span>
          </Link>
        </div>

        <Card className="card-cyber">
          <CardHeader className="text-center">
            <CardTitle className="text-xl flex items-center justify-center gap-2">
              <UserPlus className="h-5 w-5" />
              Регистрация
            </CardTitle>
            <CardDescription>
              Создайте аккаунт для доступа к сервисам
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-[var(--fg-muted)] mb-1 block">
                  Имя <span className="text-[var(--fg-muted)]">(необязательно)</span>
                </label>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ваше имя"
                  className="bg-transparent border-[var(--border)]"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="text-sm text-[var(--fg-muted)] mb-1 block">
                  Email <span className="text-red-500">*</span>
                </label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your@email.com"
                  className="bg-transparent border-[var(--border)]"
                  disabled={loading}
                  required
                />
              </div>
              
              <div>
                <label className="text-sm text-[var(--fg-muted)] mb-1 block">
                  Пароль <span className="text-red-500">*</span>
                </label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Минимум 6 символов"
                  className="bg-transparent border-[var(--border)]"
                  disabled={loading}
                  required
                />
              </div>

              <div>
                <label className="text-sm text-[var(--fg-muted)] mb-1 block">
                  Подтвердите пароль <span className="text-red-500">*</span>
                </label>
                <Input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Повторите пароль"
                  className="bg-transparent border-[var(--border)]"
                  disabled={loading}
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full btn-cyber"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <User className="h-4 w-4 mr-2" />
                )}
                Зарегистрироваться
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-[var(--fg-muted)]">
              Уже есть аккаунт?{' '}
              <Link href="/login" className="text-[var(--accent)] hover:underline">
                Войти
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
