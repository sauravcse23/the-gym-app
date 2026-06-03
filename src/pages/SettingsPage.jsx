import React, { useState } from 'react'
import { useGym } from '../context/GymContext'

export default function SettingsPage() {
  const { showToast } = useGym()
  const [gymInfo, setGymInfo] = useState(() => {
    try {
      const s = localStorage.getItem('gym_info')
      return s ? JSON.parse(s) : {
        name: 'THE GYM – Unisex',
        address: 'Near Ravi Kishan Sanshad Office, Rapti Nagar Phase-4, Gorakhpur',
        phone: '',
        email: '',
        upiId: '',
      }
    } catch {
      return { name: 'THE GYM – Unisex', address: 'Near Ravi Kishan Sanshad Office, Rapti Nagar Phase-4, Gorakhpur', phone: '', email: '', upiId: '' }
    }
  })
  const [passwords, setPasswords] = useState({ admin: 'gym@admin123', staff: 'staff@123' })
  const [newPass, setNewPass] = useState({ admin: '', staff: '' })

  const saveGymInfo = () => {
    localStorage.setItem('gym_info', JSON.stringify(gymInfo))
    showToast('Gym info saved!')
  }

  const savePassword = (role) => {
    if (!newPass[role] || newPass[role].length < 6) { showToast('Password must be at least 6 characters', 'error'); return }
    setPasswords(p => ({ ...p, [role]: newPass[role] }))
    setNewPass(p => ({ ...p, [role]: '' }))
    showToast(`${role} password updated!`)
  }

  const exportData = () => {
    const data = {
      members: JSON.parse(localStorage.getItem('gym_members') || '[]'),
      expenses: JSON.parse(localStorage.getItem('gym_expenses') || '[]'),
      exportDate: new Date().toISOString()
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `thegym_backup_${new Date().toISOString().split('T')[0]}.json`; a.click()
    showToast('Data exported!')
  }

  const clearData = () => {
    if (confirm('This will DELETE ALL MEMBER DATA. Are you absolutely sure?')) {
      if (confirm('FINAL WARNING: This action cannot be undone!')) {
        localStorage.removeItem('gym_members'); localStorage.removeItem('gym_expenses')
        showToast('Data cleared. Refresh the page.', 'info')
      }
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">SETTINGS</div>
          <div className="page-subtitle">Manage gym information and preferences</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', alignItems: 'start' }}>
        <div>
          {/* Gym Info */}
          <div className="card" style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>🏋️ Gym Information</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Gym Name', key: 'name' },
                { label: 'Phone', key: 'phone', placeholder: '9876543210' },
                { label: 'Email', key: 'email', placeholder: 'gym@email.com' },
                { label: 'UPI ID', key: 'upiId', placeholder: 'gym@upi' },
              ].map(f => (
                <div className="form-group" key={f.key}>
                  <label className="form-label">{f.label}</label>
                  <input value={gymInfo[f.key]} onChange={e => setGymInfo(p => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} />
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Address</label>
                <textarea rows={2} value={gymInfo.address} onChange={e => setGymInfo(p => ({ ...p, address: e.target.value }))} style={{ resize: 'none' }} />
              </div>
              <button className="btn-primary" onClick={saveGymInfo} style={{ alignSelf: 'flex-start' }}>Save Info</button>
            </div>
          </div>

          {/* Password management */}
          <div className="card">
            <div style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>🔐 Login Credentials</div>
            {['admin', 'staff'].map(role => (
              <div key={role} style={{ marginBottom: '16px', padding: '14px', background: 'var(--bg-elevated)', borderRadius: '6px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-secondary)', marginBottom: '10px' }}>{role}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Username: <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>{role}</span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="password" placeholder="New password..." value={newPass[role]} onChange={e => setNewPass(p => ({ ...p, [role]: e.target.value }))} style={{ flex: 1 }} />
                  <button className="btn-primary" style={{ padding: '10px 14px', fontSize: '12px', whiteSpace: 'nowrap' }} onClick={() => savePassword(role)}>Update</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          {/* Data Management */}
          <div className="card" style={{ marginBottom: '16px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>💾 Data Management</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ padding: '14px', background: 'var(--bg-elevated)', borderRadius: '6px' }}>
                <div style={{ fontWeight: 600, marginBottom: '4px', fontSize: '13px' }}>Export All Data</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>Download a JSON backup of all members and expenses</div>
                <button className="btn-secondary" onClick={exportData}>⬇ Export Backup</button>
              </div>
              <div style={{ padding: '14px', background: 'rgba(255,23,68,0.06)', borderRadius: '6px', border: '1px solid rgba(255,23,68,0.15)' }}>
                <div style={{ fontWeight: 600, marginBottom: '4px', fontSize: '13px', color: 'var(--red)' }}>⚠ Danger Zone</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>Clear all member and expense data. This cannot be undone.</div>
                <button className="btn-danger" onClick={clearData}>🗑 Clear All Data</button>
              </div>
            </div>
          </div>

          {/* About */}
          <div className="card">
            <div style={{ fontSize: '13px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>ℹ About</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>App Name</span>
                <span>THE GYM Management System</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Version</span>
                <span>1.0.0</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Location</span>
                <span>Gorakhpur, UP</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Storage</span>
                <span>Local Browser Storage</span>
              </div>
            </div>
            <div style={{ marginTop: '16px', padding: '12px', background: 'var(--bg-elevated)', borderRadius: '6px', fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              💡 <strong style={{ color: 'var(--text-secondary)' }}>Hosting Tip:</strong> To host this app online, build it with <code style={{ color: 'var(--accent)' }}>npm run build</code> and deploy the <code style={{ color: 'var(--accent)' }}>dist/</code> folder to Netlify, Vercel, or any static hosting.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}