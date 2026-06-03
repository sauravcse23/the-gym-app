import React, { useState } from 'react'

const USERS = [
  { username: 'admin', password: 'gym@admin123', role: 'admin', name: 'Admin' },
  { username: 'staff', password: 'staff@123', role: 'staff', name: 'Staff' },
]

export default function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleLogin = () => {
    setError('')
    if (!form.username || !form.password) { setError('Please enter credentials'); return }
    setLoading(true)
    setTimeout(() => {
      const user = USERS.find(u => u.username === form.username && u.password === form.password)
      if (user) { onLogin(user) }
      else { setError('Invalid username or password'); setLoading(false) }
    }, 600)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#0a0a0a', position: 'relative', overflow: 'hidden' }}>
      {/* Background */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 80% at 10% 50%, rgba(255,61,0,0.08) 0%, transparent 70%)' }} />
      <div style={{ position: 'absolute', top: 0, right: 0, width: '50%', height: '100%', background: 'linear-gradient(135deg, transparent 0%, rgba(255,61,0,0.03) 100%)' }} />

      {/* Left branding */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px', position: 'relative', display: 'none' }} className="branding-side">
      </div>

      {/* Login form centered */}
      <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          {/* Logo */}
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
              <div style={{ width: '48px', height: '48px', background: 'var(--accent)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>💪</div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', letterSpacing: '0.1em', lineHeight: 1 }}>THE GYM</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>UNISEX – GORAKHPUR</div>
              </div>
            </div>
          </div>

          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-accent)', borderRadius: '12px', padding: '32px' }}>
            <div style={{ marginBottom: '24px' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', letterSpacing: '0.05em', marginBottom: '4px' }}>WELCOME BACK</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Sign in to manage your gym</div>
            </div>

            {error && (
              <div style={{ background: 'rgba(255,23,68,0.1)', border: '1px solid rgba(255,23,68,0.25)', borderRadius: '6px', padding: '10px 14px', marginBottom: '16px', color: '#ff6b6b', fontSize: '13px' }}>
                ⚠ {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input
                  type="text" placeholder="Enter username"
                  value={form.username}
                  onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPass ? 'text' : 'password'} placeholder="Enter password"
                    value={form.password}
                    onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                    onKeyDown={e => e.key === 'Enter' && handleLogin()}
                    style={{ paddingRight: '44px' }}
                  />
                  <button onClick={() => setShowPass(p => !p)} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', color: 'var(--text-muted)', fontSize: '18px' }}>
                    {showPass ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              <button className="btn-primary" onClick={handleLogin} disabled={loading}
                style={{ width: '100%', padding: '12px', fontSize: '14px', marginTop: '4px', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Signing in...' : 'SIGN IN →'}
              </button>
            </div>

            <div style={{ marginTop: '20px', padding: '14px', background: 'var(--bg-elevated)', borderRadius: '6px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <div style={{ fontWeight: 700, marginBottom: '6px', color: 'var(--text-secondary)' }}>Demo Credentials</div>
              <div>Admin: <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>admin / gym@admin123</span></div>
              <div>Staff: <span style={{ color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>staff / staff@123</span></div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '20px', color: 'var(--text-muted)', fontSize: '12px' }}>
            Near Ravi Kishan Sanshad Office, Rapti Nagar Phase-4, Gorakhpur
          </div>
        </div>
      </div>
    </div>
  )
}
