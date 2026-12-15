'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@impulse/ui'
import { ImpCharacter } from '@impulse/ui'

export default function OfflinePage() {
  const router = useRouter()
  const [isOnline, setIsOnline] = useState(false)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    setIsOnline(navigator.onLine)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const handleRetry = () => {
    if (navigator.onLine) {
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-warmwhite">
      <div className="max-w-md w-full text-center space-y-6">
        <ImpCharacter state="supporting" size="xl" />
        
        <div className="space-y-3">
          <h1 className="text-2xl font-bold text-graphite">Нет подключения</h1>
          <p className="text-graphite/70">
            Вы находитесь в автономном режиме. Некоторые функции могут быть недоступны.
          </p>
        </div>

        <div className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl ${
          isOnline ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
        }`}>
          <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          <span className="text-sm font-medium">
            {isOnline ? 'Соединение восстановлено' : 'Офлайн режим'}
          </span>
        </div>

        <div className="space-y-3 pt-2">
          <Button onClick={handleRetry} disabled={!isOnline} className="w-full" size="lg">
            {isOnline ? 'Попробовать снова' : 'Ожидание сети...'}
          </Button>

          <Link href="/predmety">
            <Button variant="outline" className="w-full" size="lg">
              К предметам
            </Button>
          </Link>

          <Link href="/">
            <Button variant="ghost" className="w-full" size="lg">
              На главную
            </Button>
          </Link>
        </div>

        <div className="text-xs text-graphite/50 pt-4 border-t border-graphite/10">
          <p>Импульс кэширует уроки для работы офлайн.</p>
          <p>Прогресс синхронизируется при восстановлении связи.</p>
        </div>
      </div>
    </div>
  )
}