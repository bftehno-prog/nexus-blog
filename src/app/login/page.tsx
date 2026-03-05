'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, LogIn, Camera, User } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !password) {
      toast.error('Введите email и пароль')
      return
    }

    setLoading(true)

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false
      })

      if (result?.error) {
        toast.error('Неверный email или пароль')
      } else {
        toast.success('Вход выполнен успешно')
        router.push('/dashboard')
        router.refresh()
      }
    } catch {
      toast.error('Ошибка при входе')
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
              <User className="h-5 w-5" />
              Вход в аккаунт
            </CardTitle>
            <CardDescription>
              Войдите в свой личный кабинет
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm text-[var(--fg-muted)] mb-1 block">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="bg-transparent border-[var(--border)]"
                  disabled={loading}
                />
              </div>
              
              <div>
                <label className="text-sm text-[var(--fg-muted)] mb-1 block">Пароль</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-transparent border-[var(--border)]"
                  disabled={loading}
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
                  <LogIn className="h-4 w-4 mr-2" />
                )}
                Войти
              </Button>
            </form>

            <div className="mt-6 text-center text-sm text-[var(--fg-muted)]">
              Нет аккаунта?{' '}
              <Link href="/register" className="text-[var(--accent)] hover:underline">
                Зарегистрироваться
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
