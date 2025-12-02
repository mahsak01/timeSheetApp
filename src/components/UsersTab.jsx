import { useState, useEffect } from 'react'
import { storage } from '../utils/storage'
import './UsersTab.css'

function UsersTab() {
  const [users, setUsers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: ''
  })

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = () => {
    setUsers(storage.getUsers())
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      alert('لطفاً نام کاربر را وارد کنید')
      return
    }

    storage.addUser(formData)
    setFormData({ name: '' })
    setShowForm(false)
    loadUsers()
  }

  const handleDelete = (userId) => {
    if (window.confirm('آیا از حذف این کاربر اطمینان دارید؟')) {
      storage.deleteUser(userId)
      loadUsers()
    }
  }

  return (
    <div className="users-tab">
      <div className="tab-header">
        <h1>مدیریت کاربران</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
          {showForm ? 'انصراف' : 'افزودن کاربر جدید'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="user-form">
          <div className="form-group">
            <label>نام و نام خانوادگی *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn btn-success">
            ذخیره
          </button>
        </form>
      )}

      <div className="users-list">
        {users.length === 0 ? (
          <div className="empty-state">
            <p>هیچ کاربری ثبت نشده است</p>
          </div>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>نام و نام خانوادگی</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td data-label="نام">{user.name}</td>
                  <td data-label="">
                    <button
                      onClick={() => handleDelete(user.id)}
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

export default UsersTab

