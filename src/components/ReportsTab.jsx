import { useState, useEffect } from 'react'
import { storage } from '../utils/storage'
import { todayJalali, fromJalali, formatTime } from '../utils/jalali'
import './ReportsTab.css'

function ReportsTab() {
  const [users, setUsers] = useState([])
  const [entries, setEntries] = useState([])
  const [startDate, setStartDate] = useState(todayJalali())
  const [endDate, setEndDate] = useState(todayJalali())
  const [selectedUserId, setSelectedUserId] = useState('all')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setUsers(storage.getUsers())
    setEntries(storage.getTimeEntries())
  }

  const getFilteredEntries = () => {
    let filtered = [...entries]

    // فیلتر بر اساس کاربر
    if (selectedUserId !== 'all') {
      filtered = filtered.filter(e => e.userId === selectedUserId)
    }

    // فیلتر بر اساس بازه تاریخ
    const startDateObj = fromJalali(startDate)
    const endDateObj = fromJalali(endDate)
    
    if (!startDateObj || !endDateObj) return []

    // بررسی اینکه تاریخ پایان بعد از تاریخ شروع باشد
    if (endDateObj < startDateObj) return []

    // تنظیم ساعت برای مقایسه (شروع روز و پایان روز)
    const start = new Date(startDateObj)
    start.setHours(0, 0, 0, 0)
    
    const end = new Date(endDateObj)
    end.setHours(23, 59, 59, 999)

    filtered = filtered.filter(e => {
      const entryDate = fromJalali(e.date)
      if (!entryDate) return false
      return entryDate >= start && entryDate <= end
    })

    return filtered
  }

  const calculateReport = () => {
    const filtered = getFilteredEntries()
    const report = {}

    filtered.forEach(entry => {
      const userId = entry.userId
      if (!report[userId]) {
        report[userId] = {
          name: getUserName(userId),
          totalHours: 0,
          dailyHours: {} // برای ذخیره ساعت کارکرد هر روز
        }
      }
      const hours = entry.hours || 0
      report[userId].totalHours += hours
      
      // جمع ساعت کارکرد برای هر تاریخ
      if (!report[userId].dailyHours[entry.date]) {
        report[userId].dailyHours[entry.date] = 0
      }
      report[userId].dailyHours[entry.date] += hours
    })

    // تبدیل dailyHours به آرایه برای نمایش
    return Object.values(report).map(userReport => ({
      ...userReport,
      dailyEntries: Object.entries(userReport.dailyHours)
        .map(([date, hours]) => ({ date, hours }))
        .sort((a, b) => {
          const dateA = fromJalali(a.date) || new Date(0)
          const dateB = fromJalali(b.date) || new Date(0)
          return dateB - dateA
        })
    }))
  }

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId)
    return user ? user.name : 'نامشخص'
  }

  // نرمال‌سازی زمان به فرمت ساعت:دقیقه (بدون ثانیه)
  const normalizeTime = (time) => {
    if (!time) return ''
    const parts = time.split(':')
    if (parts.length >= 2) {
      return `${parts[0]}:${parts[1]}`
    }
    return time
  }

  const reportData = calculateReport()
  const totalHours = reportData.reduce((sum, user) => sum + user.totalHours, 0)

  return (
    <div className="reports-tab">
      <div className="tab-header">
        <h1>گزارش‌گیری</h1>
      </div>

      <div className="report-filters">
        <div className="form-group">
          <label>تاریخ شروع *</label>
          <input
            type="text"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            placeholder="1403/01/01"
            pattern="\d{4}/\d{2}/\d{2}"
            required
          />
          <small>فرمت: 1403/01/01</small>
        </div>

        <div className="form-group">
          <label>تاریخ پایان *</label>
          <input
            type="text"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            placeholder="1403/01/01"
            pattern="\d{4}/\d{2}/\d{2}"
            required
          />
          <small>فرمت: 1403/01/01</small>
        </div>

        <div className="form-group">
          <label>کاربر</label>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
          >
            <option value="all">همه کاربران</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {(() => {
        const startDateObj = fromJalali(startDate)
        const endDateObj = fromJalali(endDate)
        const isValidRange = startDateObj && endDateObj && endDateObj >= startDateObj
        
        if (!isValidRange && startDate && endDate) {
          return (
            <div className="report-summary">
              <div className="summary-card" style={{ background: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)' }}>
                <h3>خطا در بازه تاریخ</h3>
                <p className="summary-text">تاریخ پایان باید بعد از تاریخ شروع باشد</p>
              </div>
            </div>
          )
        }
        
        return (
          <div className="report-summary">
            <div className="summary-card">
              <h3>جمع کل ساعت کارکرد</h3>
              <p className="summary-value">{totalHours.toFixed(2)} ساعت</p>
              <p className="summary-text">{formatTime(totalHours)}</p>
              {isValidRange && (
                <p className="summary-text" style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
                  از {startDate} تا {endDate}
                </p>
              )}
            </div>
          </div>
        )
      })()}

      <div className="report-results">
        {reportData.length === 0 ? (
          <div className="empty-state">
            <p>هیچ داده‌ای برای نمایش وجود ندارد</p>
          </div>
        ) : (
          <div className="report-cards">
            {reportData.map((userReport) => (
              <div key={userReport.name} className="report-card">
                <h3>{userReport.name}</h3>
                <div className="card-content">
                  <div className="stat-item">
                    <span className="stat-label">تعداد روزها:</span>
                    <span className="stat-value">{userReport.dailyEntries.length}</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">جمع کل ساعت کارکرد:</span>
                    <span className="stat-value">{userReport.totalHours.toFixed(2)} ساعت</span>
                  </div>
                </div>
                <div className="daily-hours-list">
                  <h4 style={{ marginBottom: '1rem', color: '#2c3e50', fontSize: '1.1rem' }}>ساعت کارکرد به تفکیک تاریخ:</h4>
                  <table className="details-table">
                    <thead>
                      <tr>
                        <th>تاریخ</th>
                        <th>ساعت کارکرد</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userReport.dailyEntries.map((daily, idx) => (
                        <tr key={idx}>
                          <td>{daily.date}</td>
                          <td><strong>{daily.hours.toFixed(2)} ساعت</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ReportsTab

