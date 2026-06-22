import { cn } from '@/lib/cn'

const base = 'font-semibold cursor-pointer transition-interactive whitespace-nowrap active:scale-97'

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-light',
  ghost:   'bg-primary-bg text-primary hover:bg-primary-hover',
  neutral: 'bg-gray text-muted hover:bg-gray-hover',
}

const sizes = {
  sm: 'h-btn-sm px-3 text-meta rounded-lg',
  md: 'h-12 px-5 text-ui rounded-xl',
}

interface ButtonProps {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  onClick?: () => void
  children: React.ReactNode
  className?: string
  type?: 'button' | 'submit' | 'reset'
}

export function Button({ variant = 'primary', size = 'sm', onClick, children, className, type = 'button' }: ButtonProps) {
  return (
    <button type={type} className={cn(base, variants[variant], sizes[size], className)} onClick={onClick}>
      {children}
    </button>
  )
}
