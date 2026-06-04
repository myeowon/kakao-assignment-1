const DAY_NAMES = ['월', '화', '수', '목', '금', '토', '일']

function WeekView({ weekDates, selectedDate, todayStr, todos, weekRangeLabel, onSelectDate, onPrevWeek, onNextWeek }) {
  return (
    <div className="week-view">
      <div className="week-nav">
        <button className="week-nav__btn" onClick={onPrevWeek}>&#8249;</button>
        <span className="week-nav__label">{weekRangeLabel}</span>
        <button className="week-nav__btn" onClick={onNextWeek}>&#8250;</button>
      </div>
      <div className="week-days">
        {weekDates.map((dateStr, i) => {
          const dayNum = Number(dateStr.split('-')[2])
          const count = todos.filter(t => t.date === dateStr && !t.completed).length
          const isToday = dateStr === todayStr
          const isSelected = dateStr === selectedDate

          return (
            <button
              key={dateStr}
              className={`week-day${isToday ? ' week-day--today' : ''}${isSelected ? ' week-day--selected' : ''}`}
              onClick={() => onSelectDate(dateStr)}
            >
              <span className="week-day__name">{DAY_NAMES[i]}</span>
              <span className="week-day__num">{dayNum}</span>
              <span className={`week-day__count${count > 0 ? ' has-count' : ''}`}>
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
