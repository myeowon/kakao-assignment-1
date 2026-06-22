'use client'

import { cn } from '@/lib/cn'
import { IconButton } from './ui/IconButton'

const DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일']

interface Props {
  weekDates: string[]
  selectedDate: string
  todayStr: string
  activeCounts: Record<string, number>
  weekRangeLabel: string
  onSelectDate: (date: string) => void
  onPrevWeek: () => void
  onNextWeek: () => void
}

export default function WeekView({ weekDates, selectedDate, todayStr, activeCounts, weekRangeLabel, onSelectDate, onPrevWeek, onNextWeek }: Props) {
  return (
    <div className="shrink-0 mb-3 px-3 pt-3.5 pb-2.5 bg-surface rounded-xl shadow-card">
      <div className="flex items-center justify-between mb-3">
        <IconButton size="sm" onClick={onPrevWeek}>&#8249;</IconButton>
        <span className="text-meta font-semibold text-muted">{weekRangeLabel}</span>
        <IconButton size="sm" onClick={onNextWeek}>&#8250;</IconButton>
      </div>
      <div className="flex gap-1">
        {weekDates.map((dateStr, i) => {
          const dayNum = Number(dateStr.split('-')[2])
          const count = activeCounts[dateStr] ?? 0
          const isToday = dateStr === todayStr
          const isSelected = dateStr === selectedDate

          return (
            <button
              key={dateStr}
              type="button"
              className="flex-1 flex flex-col items-center gap-1 py-1.5 px-0.5 border-0 rounded-day bg-transparent cursor-pointer transition-colors hover:bg-primary-bg"
              onClick={() => onSelectDate(dateStr)}
            >
              <span className={cn(
                'text-day',
                isSelected ? 'font-bold text-primary'
                : isToday   ? 'font-bold text-today'
                :              'font-medium text-muted',
              )}>{DAY_NAMES[i]}</span>

              <span className={cn(
                'size-day-circle flex items-center justify-center rounded-full text-ui font-semibold transition-colors',
                isSelected ? 'bg-primary text-white'
                : isToday   ? 'bg-today-bg text-today'
                :              'text-ink',
              )}>{dayNum}</span>

              <span className={cn(
                'h-4 min-w-4 px-1 rounded-lg text-count font-bold flex items-center justify-center',
                count > 0 ? 'visible' : 'invisible',
                isSelected ? 'bg-primary text-white' : 'bg-primary-bg text-primary',
              )}>
                {count > 0 ? count : ''}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
