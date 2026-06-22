import { cn } from '@/lib/cn'

const base = 'rounded-lg bg-primary-bg text-primary leading-none cursor-pointer flex items-center justify-center transition-colors shrink-0 hover:bg-primary-hover'

const sizes = {
  sm: 'size-7 text-nav',
  md: 'size-9 text-2xl',
}

interface IconButtonProps {
  size?: keyof typeof sizes
  onClick?: () => void
  children: React.ReactNode
}

export function IconButton({ size = 'md', onClick, children }: IconButtonProps) {
  return (
    <button type="button" className={cn(base, sizes[size])} onClick={onClick}>
      {children}
    </button>
  )
}
