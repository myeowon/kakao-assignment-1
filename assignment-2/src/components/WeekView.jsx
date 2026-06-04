const DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일']

function WeekView({ weekDates, selectedDate, todayStr, todos, weekRangeLabel, onSelectDate, onPrevWeek, onNextWeek }) {
  return (
    <div className="shrink-0 mb-3 px-3 pt-[14px] pb-[10px] bg-surface rounded-xl shadow-card">
      <div className="flex items-center justify-between mb-3">
        <button
          className="size-7 rounded-lg bg-primary-bg text-primary text-[1.3rem] leading-none cursor-pointer flex items-center justify-center transition-colors shrink-0 hover:bg-[#e0d0fa]"
          onClick={onPrevWeek}
        >&#8249;</button>
        <span className="text-[0.82rem] font-semibold text-muted">{weekRangeLabel}</span>
        <button
          className="size-7 rounded-lg bg-primary-bg text-primary text-[1.3rem] leading-none cursor-pointer flex items-center justify-center transition-colors shrink-0 hover:bg-[#e0d0fa]"
          onClick={onNextWeek}
        >&#8250;</button>
      </div>
      <div className="flex gap-1">
        {weekDates.map((dateStr, i) => {
          const dayNum = Number(dateStr.split('-')[2])
          const count = todos.filter(t => t.date === dateStr && !t.completed).length
          const isToday = dateStr === todayStr
          const isSelected = dateStr === selectedDate

          return (
            <button
              key={dateStr}
              className="flex-1 flex flex-col items-center gap-1 py-1.5 px-0.5 border-0 rounded-[10px] bg-transparent cursor-pointer transition-colors hover:bg-primary-bg"
              onClick={() => onSelectDate(dateStr)}
            >
              <span className={[
                'text-[0.7rem]',
                isSelected ? 'font-bold text-primary'
                : isToday   ? 'font-bold text-today'
                :              'font-medium text-muted',
              ].join(' ')}>{DAY_NAMES[i]}</span>

              <span className={[
                'size-[30px] flex items-center justify-center rounded-full text-[0.9rem] font-semibold transition-[background-color,color]',
                isSelected ? 'bg-primary text-white'
                : isToday   ? 'bg-today-bg text-today'
                :              'text-ink',
              ].join(' ')}>{dayNum}</span>

              <span className={[
                'h-4 min-w-4 px-1 rounded-lg text-[0.65rem] font-bold flex items-center justify-center',
                count > 0 ? 'visible' : 'invisible',
                isSelected ? 'bg-primary text-white' : 'bg-primary-bg text-primary',
              ].join(' ')}>
                {count > 0 ? count : ''}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default WeekView
