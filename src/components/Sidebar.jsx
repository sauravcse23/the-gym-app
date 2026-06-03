import React, { useState } from 'react'
import { useGym } from '../context/GymContext'

const NAV = [
  { id: 'dashboard', icon: '⚡', label: 'Dashboard' },
  { id: 'members', icon: '👥', label: 'Members' },
  { id: 'register', icon: '✚', label: 'Register' },
  { id: 'payments', icon: '💰', label: 'Payments' },
  { id: 'alerts', icon: '🔔', label: 'Alerts' },
  { id: 'reports', icon: '📊', label: 'Reports' },
  { id: 'expenses', icon: '🧾', label: 'Expenses' },
  { id: 'settings', icon: '⚙', label: 'Settings' },
]

export default function Sidebar({ active, onNavigate, user, onLogout }) {
  const { stats } = useGym()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div style={{
      width: collapsed ? '64px' : '220px',
      minHeight: '100vh',
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      transition: 'width 0.2s',
      position: 'relative',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{ padding: collapsed ? '20px 12px' : '20px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
        <div style={{ width: '32px', height: '32px', background: 'var(--accent)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 }}>💪</div>
        {!collapsed && (
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '16px', letterSpacing: '0.1em', lineHeight: 1 }}>THE GYM</div>
            <div style={{ fontSize: '9px', color: 'var(--text-muted)', letterSpacing: '0.15em' }}>UNISEX</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '8px 0', overflowY: 'auto' }}>
        {NAV.map(item => {
          const isActive = active === item.id
          const badge = item.id === 'alerts' ? (stats.overdue + stats.upcoming) : 0
          return (
            <button key={item.id} onClick={() => onNavigate(item.id)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                padding: collapsed ? '11px 16px' : '10px 16px',
                background: isActive ? 'rgba(255,61,0,0.12)' : 'transparent',
                borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                fontSize: '13px', fontWeight: isActive ? 600 : 400,
                transition: 'all 0.15s',
                position: 'relative',
                textAlign: 'left',
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'var(--text-primary)' } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)' } }}
            >
              <span style={{ fontSize: '16px', lineHeight: 1 }}>{item.icon}</span>
              {!collapsed && <span style={{ flex: 1 }}>{item.label}</span>}
              {!collapsed && badge > 0 && (
                <span style={{ background: 'var(--red)', color: '#fff', fontSize: '10px', fontWeight: 700, borderRadius: '10px', padding: '1px 6px', minWidth: '18px', textAlign: 'center' }}>{badge}</span>
              )}
            </button>
          )
        })}
      </nav>

      {/* User + collapse */}
      <div style={{ borderTop: '1px solid var(--border)', padding: '12px' }}>
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px', background: 'var(--bg-elevated)', borderRadius: '6px', marginBottom: '8px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', flexShrink: 0 }}>
              {user?.name?.[0] || '?'}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{user?.role}</div>
            </div>
          </div>
        )}
        <div style={{ display: 'flex', gap: '6px' }}>
          <button onClick={() => setCollapsed(p => !p)} className="btn-ghost"
            style={{ flex: 1, fontSize: '16px', padding: '6px', textAlign: 'center' }} title={collapsed ? 'Expand' : 'Collapse'}>
            {collapsed ? '→' : '←'}
          </button>
          {!collapsed && (
            <button onClick={onLogout} className="btn-ghost" style={{ flex: 1, fontSize: '12px', padding: '6px' }} title="Logout">
              🚪 Logout
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
