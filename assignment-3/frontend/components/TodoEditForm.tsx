'use client'

import { useState } from 'react'
import { Button } from './ui/Button'

interface Props {
  initialText: string
  initialDate: string
  onSave: (text: string, date: string) => void
  onCancel: () => void
}

export default function TodoEditForm({ initialText, initialDate, onSave, onCancel }: Props) {
  const [editText, setEditText] = useState(initialText)
  const [editDate, setEditDate] = useState(initialDate)
  const [isComposing, setIsComposing] = useState(false)

  function handleSave() {
    if (!editText.trim()) return
    onSave(editText.trim(), editDate)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (isComposing) return
    if (e.key === 'Enter') handleSave()
    if (e.key === 'Escape') onCancel()
  }

  return (
    <>
      <div className="flex-1 flex flex-col gap-2 min-w-0">
        <input
          type="text"
          className="w-full h-btn-sm px-2.5 border-2 border-primary rounded-lg text-body text-ink outline-none"
          value={editText}
          onChange={e => setEditText(e.target.value)}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() => setIsComposing(false)}
          onKeyDown={handleKeyDown}
          autoFocus
          maxLength={100}
        />
        <div className="flex items-center gap-2 text-meta font-medium text-muted">
          <span>날짜</span>
          <input
            type="date"
            className="flex-1 h-input-date px-2 border-thin border-line rounded-md text-meta text-ink outline-none cursor-pointer focus:border-primary"
            value={editDate}
            onChange={e => setEditDate(e.target.value)}
          />
        </div>
      </div>
      <div className="flex gap-1.5 shrink-0 mt-1">
        <Button variant="primary" onClick={handleSave}>저장</Button>
        <Button variant="neutral" onClick={onCancel}>취소</Button>
      </div>
    </>
  )
}
