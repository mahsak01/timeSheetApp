import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import UsersTab from './components/UsersTab'
import TimeEntryTab from './components/TimeEntryTab'
import ReportsTab from './components/ReportsTab'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <nav className="nav-tabs">
          <NavLink to="/users" className={({ isActive }) => isActive ? 'active' : ''}>
            کاربران
          </NavLink>
          <NavLink to="/time-entry" className={({ isActive }) => isActive ? 'active' : ''}>
            ورود ساعت کاری
          </NavLink>
          <NavLink to="/reports" className={({ isActive }) => isActive ? 'active' : ''}>
            گزارش‌گیری
          </NavLink>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<UsersTab />} />
            <Route path="/users" element={<UsersTab />} />
            <Route path="/time-entry" element={<TimeEntryTab />} />
            <Route path="/reports" element={<ReportsTab />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App

