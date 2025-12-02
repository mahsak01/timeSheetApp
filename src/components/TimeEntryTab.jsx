import { useState, useEffect } from 'react'
import { storage } from '../utils/storage'
import { todayJalali, fromJalali, calculateHours } from '../utils/jalali'
import './TimeEntryTab.css'

function TimeEntryTab() {
  const [users, setUsers] = useState([])
  const [entries, setEntries] = useState([])
  const [formData, setFormData] = useState({
    userId: '',
    date: todayJalali(),
    startTime: '',
    endTime: ''
  })

  useEffect(() => {
    loadUsers()
    loadEntries()
  }, [])

  const loadUsers = () => {
    setUsers(storage.getUsers())
  }

  const loadEntries = () => {
    setEntries(storage.getTimeEntries())
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.userId) {
      alert('لطفاً کاربر را انتخاب کنید')
      return
    }
    
    if (!formData.startTime || !formData.endTime) {
      alert('لطفاً ساعت شروع و پایان را وارد کنید')
      return
    }

    const hours = calculateHours(formData.startTime, formData.endTime)
    if (hours <= 0) {
      alert('ساعت پایان باید بعد از ساعت شروع باشد')
      return
    }

    const dateObj = fromJalali(formData.date)
    if (!dateObj) {
      alert('تاریخ نامعتبر است')
      return
    }

    const entry = {
      ...formData,
      date: formData.date,
      startTime: normalizeTime(formData.startTime),
      endTime: normalizeTime(formData.endTime),
      hours: hours
    }

    storage.addTimeEntry(entry)
    setFormData({
      userId: '',
      date: todayJalali(),
      startTime: '',
      endTime: ''
    })
    loadEntries()
  }

  const handleDelete = (entryId) => {
    if (window.confirm('آیا از حذف این رکورد اطمینان دارید؟')) {
      storage.deleteTimeEntry(entryId)
      loadEntries()
    }
  }

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId)
    return user ? user.name : 'نامشخص'
  }

  // نرمال‌سازی زمان به فرمت ساعت:دقیقه (بدون ثانیه و AM/PM)
  const normalizeTime = (time) => {
    if (!time) return ''
    // حذف فاصله‌ها و تبدیل به حروف کوچک
    let cleaned = time.trim().toLowerCase()
    
    // حذف AM/PM اگر وجود دارد
    cleaned = cleaned.replace(/\s*(am|pm)\s*/gi, '')
    
    // جدا کردن قسمت‌ها
    const parts = cleaned.split(':')
    if (parts.length >= 2) {
      let hour = parseInt(parts[0]) || 0
      const minute = parseInt(parts[1]) || 0
      
      // اطمینان از اینکه ساعت بین 0 تا 23 است
      hour = Math.max(0, Math.min(23, hour))
      
      // فرمت به HH:MM
      return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
    }
    return time
  }

  const handleTimeChange = (field, value) => {
    const normalized = normalizeTime(value)
    setFormData({ ...formData, [field]: normalized })
  }

  return (
    <div className="time-entry-tab">
      <div className="tab-header">
        <h1>ورود ساعت کاری</h1>
      </div>

      <form onSubmit={handleSubmit} className="time-entry-form">
        <div className="form-row">
          <div className="form-group">
            <label>انتخاب کاربر *</label>
            <select
              value={formData.userId}
              onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
              required
            >
              <option value="">-- انتخاب کنید --</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>تاریخ شمسی *</label>
            <input
              type="text"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              placeholder="1403/01/01"
              pattern="\d{4}/\d{2}/\d{2}"
              required
            />
            <small>فرمت: 1403/01/01</small>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>ساعت شروع *</label>
            <input
              type="time"
              step="60"
              value={formData.startTime}
              onChange={(e) => handleTimeChange('startTime', e.target.value)}
              required
              lang="en"
            />
            <small>فقط ساعت و دقیقه به صورت 24 ساعته (مثال: 09:30 یا 17:45)</small>
          </div>

          <div className="form-group">
            <label>ساعت پایان *</label>
            <input
              type="time"
              step="60"
              value={formData.endTime}
              onChange={(e) => handleTimeChange('endTime', e.target.value)}
              required
              lang="en"
            />
            <small>فقط ساعت و دقیقه به صورت 24 ساعته (مثال: 09:30 یا 17:45)</small>
          </div>
        </div>

        {formData.startTime && formData.endTime && (
          <div className="hours-preview">
            <strong>ساعت کارکرد: {calculateHours(formData.startTime, formData.endTime).toFixed(2)} ساعت</strong>
          </div>
        )}

        <button type="submit" className="btn btn-success">
          ثبت ساعت کاری
        </button>
      </form>

      <div className="entries-list">
        <h2>رکوردهای ثبت شده</h2>
        {entries.length === 0 ? (
          <div className="empty-state">
            <p>هیچ رکوردی ثبت نشده است</p>
          </div>
        ) : (
          <table className="entries-table">
            <thead>
              <tr>
                <th>کاربر</th>
                <th>تاریخ</th>
                <th>ساعت شروع</th>
                <th>ساعت پایان</th>
                <th>ساعت کارکرد</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {entries
                .sort((a, b) => {
                  const dateA = fromJalali(a.date) || new Date(0)
                  const dateB = fromJalali(b.date) || new Date(0)
                  return dateB - dateA
                })
                .map((entry) => (
                  <tr key={entry.id}>
                    <td data-label="کاربر">{getUserName(entry.userId)}</td>
                    <td data-label="تاریخ">{entry.date}</td>
                    <td data-label="ساعت شروع">{normalizeTime(entry.startTime)}</td>
                    <td data-label="ساعت پایان">{normalizeTime(entry.endTime)}</td>
                    <td data-label="ساعت کارکرد">{entry.hours ? entry.hours.toFixed(2) : '-'} ساعت</td>
                    <td data-label="">
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="btn btn-danger btn-sm"
                      >
                        حذف
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default TimeEntryTab

