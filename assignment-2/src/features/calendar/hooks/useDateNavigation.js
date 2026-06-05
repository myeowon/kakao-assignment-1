import { useState, useEffect } from 'react'
import { toDateString, addDays, getMondayOfWeek } from '../../../utils/dateUtils'
import { loadWeekStart, saveWeekStart } from '../../../utils/storage'

export function useDateNavigation() {
  const todayStr = toDateString(new Date())
  const [selectedDate, setSelectedDate] = useState(todayStr)
  const [weekStartDate, setWeekStartDate] = useState(
    () => loadWeekStart() ?? getMondayOfWeek(todayStr)
  )

  useEffect(() => {
    saveWeekStart(weekStartDate)
  }, [weekStartDate])

  function navigateDate(delta) {
    const newDate = addDays(selectedDate, delta)
    const newMonday = getMondayOfWeek(newDate)
    setSelectedDate(newDate)
    if (newMonday !== weekStartDate) setWeekStartDate(newMonday)
  }

  function navigateWeek(delta) {
    const newMonday = addDays(weekStartDate, delta * 7)
    setWeekStartDate(newMonday)
    setSelectedDate(newMonday)
  }

  function goToToday() {
    setSelectedDate(todayStr)
  }

  return { selectedDate, weekStartDate, todayStr, navigateDate, navigateWeek, goToToday, setSelectedDate }
}
