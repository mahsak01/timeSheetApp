import { useState, useRef, useEffect } from 'react'
import moment from 'moment-jalaali'
import './JalaliDatePicker.css'

function JalaliDatePicker({ value, onChange, placeholder = "1403/01/01" }) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState(value || '')
  const [currentMonth, setCurrentMonth] = useState(() => {
    if (value) {
      const parts = value.split('/')
      if (parts.length === 3) {
        return moment(`${parts[0]}/${parts[1]}/01`, 'jYYYY/jMM/jDD')
      }
    }
    return moment()
  })
  const pickerRef = useRef(null)

  useEffect(() => {
    setSelectedDate(value || '')
  }, [value])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => {
        document.removeEventListener('mousedown', handleClickOutside)
      }
    }
  }, [isOpen])

  const getDaysInMonth = () => {
    const days = []
    // استفاده از endOf برای دریافت آخرین روز ماه
    const daysInMonth = currentMonth.clone().endOf('jMonth').jDate()
    const firstDay = currentMonth.clone().startOf('jMonth')
    const startDay = firstDay.day() // 0 = شنبه, 6 = جمعه

    // روزهای خالی قبل از شروع ماه
    for (let i = 0; i < startDay; i++) {
      days.push(null)
    }

    // روزهای ماه
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day)
    }

    return days
  }

  const handleDateSelect = (day) => {
    if (!day) return
    
    const selected = currentMonth.clone().jDate(day)
    const formatted = selected.format('jYYYY/jMM/jDD')
    setSelectedDate(formatted)
    onChange(formatted)
    setIsOpen(false)
  }

  const goToPrevMonth = () => {
    setCurrentMonth(currentMonth.clone().subtract(1, 'jMonth'))
  }

  const goToNextMonth = () => {
    setCurrentMonth(currentMonth.clone().add(1, 'jMonth'))
  }

  const goToToday = () => {
    const today = moment()
    setCurrentMonth(today)
    const formatted = today.format('jYYYY/jMM/jDD')
    setSelectedDate(formatted)
    onChange(formatted)
    setIsOpen(false)
  }

  const monthNames = [
    'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
  ]

  const weekDays = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']

  const days = getDaysInMonth()
  const selectedDay = selectedDate ? moment(selectedDate, 'jYYYY/jMM/jDD').jDate() : null
  const selectedMonth = selectedDate ? moment(selectedDate, 'jYYYY/jMM/jDD').jMonth() : null
  const selectedYear = selectedDate ? moment(selectedDate, 'jYYYY/jMM/jDD').jYear() : null

  return (
    <div className="jalali-date-picker-wrapper" ref={pickerRef}>
      <div className="date-input-container">
        <input
          type="text"
          value={selectedDate}
          onChange={(e) => {
            setSelectedDate(e.target.value)
            onChange(e.target.value)
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className="date-input"
          readOnly
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="calendar-icon-btn"
          aria-label="باز کردن تقویم"
        >
          📅
        </button>
      </div>

      {isOpen && (
        <div className="calendar-popup">
          <div className="calendar-header">
            <button
              type="button"
              onClick={goToPrevMonth}
              className="calendar-nav-btn"
              aria-label="ماه قبل"
            >
              ‹
            </button>
            <div className="calendar-month-year">
              <span className="calendar-month">{monthNames[currentMonth.jMonth()]}</span>
              <span className="calendar-year">{currentMonth.jYear()}</span>
            </div>
            <button
              type="button"
              onClick={goToNextMonth}
              className="calendar-nav-btn"
              aria-label="ماه بعد"
            >
              ›
            </button>
          </div>

          <div className="calendar-weekdays">
            {weekDays.map((day, index) => (
              <div key={index} className="calendar-weekday">
                {day}
              </div>
            ))}
          </div>

          <div className="calendar-days">
            {days.map((day, index) => {
              const isSelected =
                day &&
                selectedDay === day &&
                currentMonth.jMonth() === selectedMonth &&
                currentMonth.jYear() === selectedYear

              return (
                <button
                  key={index}
                  type="button"
                  className={`calendar-day ${!day ? 'empty' : ''} ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleDateSelect(day)}
                  disabled={!day}
                >
                  {day || ''}
                </button>
              )
            })}
          </div>

          <div className="calendar-footer">
            <button
              type="button"
              onClick={goToToday}
              className="today-btn"
            >
              امروز
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default JalaliDatePicker

