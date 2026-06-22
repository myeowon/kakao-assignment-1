import { cn } from '@/lib/cn'
import { InputHTMLAttributes } from 'react'

const base = 'border-2 text-ink bg-surface outline-none transition-colors focus:border-primary'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean
}

export function Input({ error, className, ...props }: InputProps) {
  return (
    <input
      className={cn(base, error ? 'border-danger' : 'border-line', className)}
      {...props}
    />
  )
}
