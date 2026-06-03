import React, { useMemo } from 'react'
import { useGym } from '../context/GymContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'

export default function ReportsPage() {
  const { members, expenses, PLANS } = useGym()

  const monthlyData = useMemo(() => {
    const months = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i)
      const m = d.getMonth(); const y = d.getFullYear()
      const key = `${y}-${String(m + 1).padStart(2, '0')}`
      const revenue = members.reduce((acc, mem) => {
        const h = (mem.feeHistory || []).filter(h => h.date.startsWith(key))
        return acc + h.reduce((s, h) => s + h.amount, 0)
      }, 0)
      const exp = expenses.filter(e => e.date?.startsWith(key)).reduce((acc, e) => acc + Number(e.amount || 0), 0)
      const newMembers = members.filter(mem => mem.enrollDate?.startsWith(key)).length
      months.push({ month: d.toLocaleString('default', { month: 'short' }), revenue, expenses: exp, profit: revenue - exp, newMembers })
    }
    return months
  }, [members, expenses])

  const planStats = useMemo(() => PLANS.map(p => ({
    name: p.label,
    total: members.filter(m => m.plan === p.id).length,
    active: members.filter(m => m.plan === p.id && m.status === 'active').length,
    revenue: members.reduce((acc, m) => acc + (m.feeHistory || []).filter(h => h.plan === p.label).reduce((s, h) => s + h.amount, 0), 0)
  })), [members, PLANS])

  const totalRevenue = members.reduce((acc, m) => acc + (m.totalPaid || 0), 0)
  const totalExpenses = expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0)
  const netProfit = totalRevenue - totalExpenses

  const tooltipStyle = { background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-primary)' }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">REPORTS</div>
          <div className="page-subtitle">Business analytics for THE GYM</div>
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '24px' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Total Revenue</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '36px', color: 'var(--green)' }}>₹{totalRevenue.toLocaleString()}</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Total Expenses</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '36px', color: 'var(--red)' }}>₹{totalExpenses.toLocaleString()}</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Net Profit</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '36px', color: netProfit >= 0 ? 'var(--green)' : 'var(--red)' }}>₹{netProfit.toLocaleString()}</div>
        </div>
      </div>

      {/* Revenue vs Expenses chart */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '16px' }}>Revenue vs Expenses (Last 6 Months)</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`₹${v}`]} />
            <Bar dataKey="revenue" fill="var(--green)" radius={[3, 3, 0, 0]} name="Revenue" />
            <Bar dataKey="expenses" fill="var(--red)" radius={[3, 3, 0, 0]} name="Expenses" opacity={0.7} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* New members trend */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '16px' }}>New Enrollments Trend</div>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={monthlyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="newMembers" stroke="var(--accent)" strokeWidth={2} dot={{ fill: 'var(--accent)', r: 4 }} name="New Members" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Plan stats */}
      <div className="card">
        <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '16px' }}>Plan Performance</div>
        <table>
          <thead>
            <tr>
              <th>Plan</th>
              <th style={{ textAlign: 'right' }}>Total Members</th>
              <th style={{ textAlign: 'right' }}>Active</th>
              <th style={{ textAlign: 'right' }}>Revenue Generated</th>
            </tr>
          </thead>
          <tbody>
            {planStats.map(p => (
              <tr key={p.name}>
                <td><span className="badge badge-orange">{p.name}</span></td>
                <td style={{ textAlign: 'right', fontWeight: 600 }}>{p.total}</td>
                <td style={{ textAlign: 'right' }}><span style={{ color: 'var(--green)' }}>{p.active}</span></td>
                <td style={{ textAlign: 'right', fontFamily: 'var(--font-display)', fontSize: '16px', color: 'var(--green)' }}>₹{p.revenue.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
