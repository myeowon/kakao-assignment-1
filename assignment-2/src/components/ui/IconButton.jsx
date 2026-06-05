import { cn } from '../../lib/cn'

const base = 'rounded-lg bg-primary-bg text-primary leading-none cursor-pointer flex items-center justify-center transition-colors shrink-0 hover:bg-primary-hover'

const sizes = {
  sm: 'size-7 text-nav',
  md: 'size-9 text-2xl',
}

export function IconButton({ size = 'md', onClick, children }) {
  return (
    <button className={cn(base, sizes[size])} onClick={onClick}>
      {children}
    </button>
  )
}
