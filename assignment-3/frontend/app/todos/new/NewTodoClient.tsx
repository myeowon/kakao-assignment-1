'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '/api'

interface Props {
  defaultDate: string
}

export default function NewTodoClient({ defaultDate }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [text, setText] = useState('')
  const [date, setDate] = useState(defaultDate)
  const [showError, setShowError] = useState(false)
  const [isComposing, setIsComposing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit() {
    if (!text.trim()) {
      setShowError(true)
      return
    }
    setIsSubmitting(true)
    const res = await fetch(`${API_URL}/todos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text.trim(), date }),
    })
    setIsSubmitting(false)
    if (res.ok) {
      const params = new URLSearchParams(searchParams.toString())
      params.set('date', date)
      router.push(`/todos?${params}`)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (isComposing) return
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div className="w-full max-w-app h-dvh flex flex-col px-4 pt-7">
      <header className="mb-6 shrink-0">
        <h1 className="text-title font-bold text-primary tracking-title">새 할 일</h1>
      </header>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-meta font-semibold text-muted">내용</label>
          <Input
            type="text"
            className="w-full h-12 px-4 rounded-xl text-body"
            error={showError}
            placeholder="할 일을 입력하세요..."
            maxLength={100}
            value={text}
            onChange={e => {
              setText(e.target.value)
              if (e.target.value.trim()) setShowError(false)
            }}
            onCompositionStart={() => setIsComposing(true)}
            onCompositionEnd={() => setIsComposing(false)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
          {showError && (
            <p className="px-3 py-2 bg-danger-light text-danger rounded-lg text-label font-medium">
              할 일을 입력해주세요.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-meta font-semibold text-muted">날짜</label>
          <input
            type="date"
            className="w-full h-input-date px-2 border-thin border-line rounded-md text-meta text-ink outline-none cursor-pointer focus:border-primary"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>

        <div className="flex gap-2 mt-2">
          <Button variant="primary" size="md" onClick={handleSubmit} className="flex-1" type="button">
            {isSubmitting ? '저장 중...' : '저장'}
          </Button>
          <Button variant="neutral" size="md" onClick={() => router.back()} className="flex-1" type="button">
            취소
          </Button>
        </div>
      </div>
    </div>
  )
}
