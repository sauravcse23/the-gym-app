import React, { useState } from 'react'
import { useGym } from '../context/GymContext'

export default function MemberModal({ member, onClose }) {
  const { updateMember } = useGym()
  const [form, setForm] = useState({
    name: member.name || '',
    phone: member.phone || '',
    email: member.email || '',
    address: member.address || '',
    emergencyContact: member.emergencyContact || '',
    bloodGroup: member.bloodGroup || '',
    notes: member.notes || '',
    gender: member.gender || 'Male',
    dob: member.dob || '',
  })

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const save = () => {
    updateMember(member.id, form)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal">
        <div className="modal-header">
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', letterSpacing: '0.05em' }}>EDIT MEMBER</div>
          <button className="btn-ghost" onClick={onClose} style={{ fontSize: '18px', padding: '4px 10px' }}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            {[
              { label: 'Full Name', key: 'name', placeholder: 'Full name' },
              { label: 'Phone', key: 'phone', placeholder: '10-digit phone' },
              { label: 'Email', key: 'email', placeholder: 'Email address' },
              { label: 'Emergency Contact', key: 'emergencyContact', placeholder: 'Emergency phone' },
              { label: 'Date of Birth', key: 'dob', type: 'date' },
            ].map(f => (
              <div className="form-group" key={f.key}>
                <label className="form-label">{f.label}</label>
                <input type={f.type || 'text'} value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select value={form.gender} onChange={e => set('gender', e.target.value)}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select value={form.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}>
                <option value="">Select...</option>
                {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Address</label>
              <input value={form.address} onChange={e => set('address', e.target.value)} placeholder="Full address" />
            </div>
            <div className="form-group full">
              <label className="form-label">Notes</label>
              <textarea rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} style={{ resize: 'none' }} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={save}>Save Changes</button>
        </div>
      </div>
    </div>
  )
}
