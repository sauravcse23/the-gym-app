import React, { useState } from 'react'
import { GymProvider } from './context/GymContext'
import { useGym } from './context/GymContext'
import LoginPage from './pages/LoginPage'
import Sidebar from './components/Sidebar'
import Toast from './components/Toast'
import Dashboard from './pages/Dashboard'
import MembersPage from './pages/MembersPage'
import RegisterPage from './pages/RegisterPage'
import PaymentsPage from './pages/PaymentsPage'
import AlertsPage from './pages/AlertsPage'
import ReportsPage from './pages/ReportsPage'
import ExpensesPage from './pages/ExpensesPage'
import SettingsPage from './pages/SettingsPage'

function AppInner() {
  const [user, setUser] = useState(() => {
    try { const s = sessionStorage.getItem('gym_user'); return s ? JSON.parse(s) : null } catch { return null }
  })
  const [page, setPage] = useState('dashboard')
  const { toast } = useGym()

  const handleLogin = (u) => {
    sessionStorage.setItem('gym_user', JSON.stringify(u))
    setUser(u)
  }
  const handleLogout = () => {
    sessionStorage.removeItem('gym_user')
    setUser(null)
  }

  if (!user) return <LoginPage onLogin={handleLogin} />

  const pages = {
    dashboard: <Dashboard onNavigate={setPage} />,
    members: <MembersPage />,
    register: <RegisterPage onNavigate={setPage} />,
    payments: <PaymentsPage />,
    alerts: <AlertsPage />,
    reports: <ReportsPage />,
    expenses: <ExpensesPage />,
    settings: <SettingsPage />,
  }

return (
  <div style={{ display: 'flex', minHeight: '100vh' }}>
    <Sidebar active={page} onNavigate={setPage} user={user} onLogout={handleLogout} />
    <main style={{ flex: 1, padding: '28px', overflowY: 'auto', minWidth: 0, maxWidth: '100%' }}>
      {page === 'dashboard' && <Dashboard onNavigate={setPage} />}
      {page === 'members' && <MembersPage />}
      {page === 'register' && <RegisterPage onNavigate={setPage} />}
      {page === 'payments' && <PaymentsPage />}
      {page === 'alerts' && <AlertsPage />}
      {page === 'reports' && <ReportsPage />}
      {page === 'expenses' && <ExpensesPage />}
      {page === 'settings' && <SettingsPage />}
    </main>
    <Toast toast={toast} />
  </div>
)
}

export default function App() {
  return (
    <GymProvider>
      <AppInner />
    </GymProvider>
  )
}
