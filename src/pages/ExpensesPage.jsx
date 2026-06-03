import React, { useState } from 'react'
import { useGym } from '../context/GymContext'

const CATEGORIES = ['Rent', 'Electricity', 'Equipment', 'Maintenance', 'Staff Salary', 'Cleaning', 'Marketing', 'Misc']

export default function ExpensesPage() {
  const { expenses, addExpense } = useGym()
  const [form, setForm] = useState({ category: 'Rent', description: '', amount: '', method: 'Cash' })
  const [showForm, setShowForm] = useState(false)

  const total = expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0)
  const thisMonth = expenses.filter(e => {
    const d = new Date(e.date); const n = new Date()
    return d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear()
  }).reduce((acc, e) => acc + Number(e.amount || 0), 0)

  const handleAdd = () => {
    if (!form.amount || !form.description) return
    addExpense(form)
    setForm({ category: 'Rent', description: '', amount: '', method: 'Cash' })
    setShowForm(false)
  }

  const catColors = { Rent: '#ff3d00', Electricity: '#ffea00', Equipment: '#2196f3', Maintenance: '#9c27b0', 'Staff Salary': '#00e676', Cleaning: '#00bcd4', Marketing: '#ff9800', Misc: '#888' }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">EXPENSES</div>
          <div className="page-subtitle">Track gym operating costs</div>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(p => !p)}>+ Add Expense</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
        <div className="card" style={{ borderLeft: '3px solid var(--red)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>This Month</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', color: 'var(--red)' }}>₹{thisMonth.toLocaleString()}</div>
        </div>
        <div className="card" style={{ borderLeft: '3px solid var(--accent)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>All Time</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', color: 'var(--accent)' }}>₹{total.toLocaleString()}</div>
        </div>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '16px', border: '1px solid rgba(255,61,0,0.3)' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', letterSpacing: '0.05em', marginBottom: '16px' }}>ADD EXPENSE</div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input type="number" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} placeholder="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Brief description" />
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select value={form.method} onChange={e => setForm(p => ({ ...p, method: e.target.value }))}>
                <option>Cash</option><option>UPI</option><option>Card</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button className="btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button className="btn-primary" onClick={handleAdd}>Add Expense</button>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {expenses.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">🧾</div><div className="empty-state-text">No expenses recorded yet</div></div>
        ) : (
          <table>
            <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Method</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
            <tbody>
              {expenses.map(e => (
                <tr key={e.id}>
                  <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{e.date}</td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600 }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: catColors[e.category] || '#888', flexShrink: 0 }} />
                      {e.category}
                    </span>
                  </td>
                  <td style={{ fontSize: '13px' }}>{e.description}</td>
                  <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{e.method}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-display)', fontSize: '16px', color: 'var(--red)' }}>₹{Number(e.amount).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
