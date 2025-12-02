// سیستم ذخیره‌سازی با localStorage
const STORAGE_KEYS = {
  USERS: 'timesheet_users',
  TIME_ENTRIES: 'timesheet_entries'
}

export const storage = {
  // کاربران
  getUsers: () => {
    const users = localStorage.getItem(STORAGE_KEYS.USERS)
    return users ? JSON.parse(users) : []
  },

  saveUsers: (users) => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users))
  },

  addUser: (user) => {
    const users = storage.getUsers()
    const newUser = {
      id: Date.now().toString(),
      ...user,
      createdAt: new Date().toISOString()
    }
    users.push(newUser)
    storage.saveUsers(users)
    return newUser
  },

  deleteUser: (userId) => {
    const users = storage.getUsers()
    const filtered = users.filter(u => u.id !== userId)
    storage.saveUsers(filtered)
  },

  // ورود ساعت کاری
  getTimeEntries: () => {
    const entries = localStorage.getItem(STORAGE_KEYS.TIME_ENTRIES)
    return entries ? JSON.parse(entries) : []
  },

  saveTimeEntries: (entries) => {
    localStorage.setItem(STORAGE_KEYS.TIME_ENTRIES, JSON.stringify(entries))
  },

  addTimeEntry: (entry) => {
    const entries = storage.getTimeEntries()
    const newEntry = {
      id: Date.now().toString(),
      ...entry,
      createdAt: new Date().toISOString()
    }
    entries.push(newEntry)
    storage.saveTimeEntries(entries)
    return newEntry
  },

  deleteTimeEntry: (entryId) => {
    const entries = storage.getTimeEntries()
    const filtered = entries.filter(e => e.id !== entryId)
    storage.saveTimeEntries(filtered)
  }
}

