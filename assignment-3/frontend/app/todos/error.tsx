'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/Button'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="w-full max-w-app h-dvh flex flex-col items-center justify-center px-4 gap-4">
      <p className="text-body text-danger font-medium">오류가 발생했습니다.</p>
      <p className="text-meta text-muted text-center">{error.message}</p>
      <Button variant="primary" onClick={reset}>다시 시도</Button>
    </div>
  )
}
