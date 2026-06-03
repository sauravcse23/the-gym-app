import React, { useState } from 'react'
import { useGym } from '../context/GymContext'

export default function RenewModal({ member, onClose }) {
  const { renewMembership, PLANS } = useGym()
  const [plan, setPlan] = useState(member.plan || '1m')
  const [method, setMethod] = useState('Cash')
  const selectedPlan = PLANS.find(p => p.id === plan)

  const handleRenew = () => {
    renewMembership(member.id, plan, method)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ maxWidth: '480px' }}>
        <div className="modal-header">
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', letterSpacing: '0.05em' }}>RENEW MEMBERSHIP</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{member.name}</div>
          </div>
          <button className="btn-ghost" onClick={onClose} style={{ fontSize: '18px', padding: '4px 10px' }}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{ marginBottom: '16px' }}>
            <div className="form-label" style={{ marginBottom: '10px' }}>Select Plan</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {PLANS.map(p => (
                <div key={p.id} onClick={() => setPlan(p.id)}
                  style={{ padding: '12px 16px', border: `1px solid ${plan === p.id ? 'var(--accent)' : 'var(--border)'}`, borderRadius: '6px', cursor: 'pointer', background: plan === p.id ? 'var(--accent-glow)' : 'transparent', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.15s' }}>
                  <div>
                    <span style={{ fontWeight: 600 }}>{p.label}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '12px', marginLeft: '8px' }}>{p.days} days</span>
                  </div>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: '20px', color: plan === p.id ? 'var(--accent)' : 'var(--text-primary)' }}>₹{p.price}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Payment Method</label>
            <select value={method} onChange={e => setMethod(e.target.value)}>
              <option>Cash</option><option>UPI</option><option>Card</option><option>Net Banking</option>
            </select>
          </div>
          <div style={{ marginTop: '16px', padding: '14px', background: 'var(--accent-glow)', border: '1px solid rgba(255,61,0,0.2)', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Amount to Collect</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '26px', color: 'var(--accent)' }}>₹{selectedPlan?.price}</span>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleRenew}>Confirm Renewal</button>
        </div>
      </div>
    </div>
  )
}
