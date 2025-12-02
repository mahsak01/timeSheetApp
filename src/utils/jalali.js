import moment from 'moment-jalaali'

// تبدیل تاریخ میلادی به شمسی
export const toJalali = (date) => {
  if (!date) return ''
  return moment(date).format('jYYYY/jMM/jDD')
}

// تبدیل تاریخ شمسی به میلادی
export const fromJalali = (jalaliDate) => {
  if (!jalaliDate) return null
  const parts = jalaliDate.split('/')
  if (parts.length !== 3) return null
  const jDate = moment(`${parts[0]}/${parts[1]}/${parts[2]}`, 'jYYYY/jMM/jDD')
  return jDate.isValid() ? jDate.toDate() : null
}

// تاریخ امروز به شمسی
export const todayJalali = () => {
  return moment().format('jYYYY/jMM/jDD')
}

// محاسبه تفاوت ساعت (فقط ساعت و دقیقه - بدون ثانیه)
export const calculateHours = (startTime, endTime) => {
  if (!startTime || !endTime) return 0
  
  // فقط ساعت و دقیقه را بگیر (ثانیه را نادیده بگیر)
  const startParts = startTime.split(':')
  const endParts = endTime.split(':')
  
  const startHour = parseInt(startParts[0]) || 0
  const startMin = parseInt(startParts[1]) || 0
  const endHour = parseInt(endParts[0]) || 0
  const endMin = parseInt(endParts[1]) || 0
  
  const startMinutes = startHour * 60 + startMin
  let endMinutes = endHour * 60 + endMin
  
  // اگر ساعت پایان از شروع کمتر باشد، یعنی روز بعد است
  if (endMinutes < startMinutes) {
    endMinutes += 24 * 60
  }
  
  const diffMinutes = endMinutes - startMinutes
  const hours = diffMinutes / 60
  return Math.max(0, hours)
}

// فرمت ساعت
export const formatTime = (hours) => {
  const h = Math.floor(hours)
  const m = Math.floor((hours - h) * 60)
  return `${h} ساعت و ${m} دقیقه`
}

