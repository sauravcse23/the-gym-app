import React, { useState, useMemo } from 'react'
import { useGym } from '../context/GymContext'

export default function PaymentsPage() {
  const { members, PLANS } = useGym()
  const [search, setSearch] = useState('')
  const [monthFilter, setMonthFilter] = useState('')

  const allPayments = useMemo(() => {
    const pays = []
    members.forEach(m => {
      (m.feeHistory || []).forEach(h => {
        pays.push({ ...h, memberId: m.id, memberName: m.name, phone: m.phone, gender: m.gender })
      })
    })
    pays.sort((a, b) => new Date(b.date) - new Date(a.date))
    return pays
  }, [members])

  const filtered = useMemo(() => {
    let list = allPayments
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(p => p.memberName.toLowerCase().includes(q) || p.phone.includes(q))
    }
    if (monthFilter) {
      list = list.filter(p => p.date.startsWith(monthFilter))
    }
    return list
  }, [allPayments, search, monthFilter])

  const totalFiltered = filtered.reduce((acc, p) => acc + p.amount, 0)

  // Get last 6 months for filter options
  const months = []
  for (let i = 0; i < 6; i++) {
    const d = new Date(); d.setMonth(d.getMonth() - i)
    months.push({ value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleString('default', { month: 'long', year: 'numeric' }) })
  }

  const methodColor = { Cash: '#00e676', UPI: '#2196f3', Card: '#9c27b0', 'Net Banking': '#ff9800' }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">PAYMENTS</div>
          <div className="page-subtitle">{filtered.length} transactions · ₹{totalFiltered.toLocaleString()} total</div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
        {['Cash', 'UPI', 'Card', 'Net Banking'].map(method => {
          const total = allPayments.filter(p => p.method === method).reduce((acc, p) => acc + p.amount, 0)
          const count = allPayments.filter(p => p.method === method).length
          return (
            <div key={method} className="card" style={{ borderTop: `2px solid ${methodColor[method]}` }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>{method}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', color: methodColor[method] }}>₹{total.toLocaleString()}</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{count} payments</div>
            </div>
          )
        })}
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
        <input placeholder="🔍 Search member..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: '240px', fontSize: '13px' }} />
        <select value={monthFilter} onChange={e => setMonthFilter(e.target.value)} style={{ width: 'auto', fontSize: '13px' }}>
          <option value="">All Time</option>
          {months.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">💰</div><div className="empty-state-text">No payments found</div></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Member</th>
                <th>Date</th>
                <th>Plan</th>
                <th>Method</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={i}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{i + 1}</td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '13px' }}>{p.memberName}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{p.phone}</div>
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{p.date}</td>
                  <td><span className="badge badge-orange">{p.plan}</span></td>
                  <td>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: methodColor[p.method] || 'var(--text-secondary)' }}>
                      {p.method}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right', fontFamily: 'var(--font-display)', fontSize: '16px', color: 'var(--green)' }}>₹{p.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
