import { cn } from '../../lib/cn'

const base = 'border-2 text-ink bg-surface outline-none transition-colors focus:border-primary'

export function Input({ error, className, ...props }) {
  return (
    <input
      className={cn(base, error ? 'border-danger' : 'border-line', className)}
      {...props}
    />
  )
}
