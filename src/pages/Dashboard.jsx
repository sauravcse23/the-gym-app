import React from 'react'
import { useGym } from '../context/GymContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { format, addDays, subDays, startOfMonth } from 'date-fns'

const StatCard = ({ label, value, sub, accent, icon }) => (
  <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
    <div style={{ position: 'absolute', top: 0, left: 0, width: '3px', height: '100%', background: accent || 'var(--accent)' }} />
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ color: 'var(--text-muted)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>{label}</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '36px', color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
        {sub && <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '6px' }}>{sub}</div>}
      </div>
      <div style={{ fontSize: '28px', opacity: 0.6 }}>{icon}</div>
    </div>
  </div>
)

export default function Dashboard({ onNavigate }) {
  const { members, stats, getMemberStatus, PLANS } = useGym()

  // Revenue trend - last 6 months
  const revTrend = React.useMemo(() => {
    const months = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i)
      const m = d.getMonth(); const y = d.getFullYear()
      const rev = members.reduce((acc, mem) => {
        const h = (mem.feeHistory || []).filter(h => { const hd = new Date(h.date); return hd.getMonth() === m && hd.getFullYear() === y })
        return acc + h.reduce((s, h) => s + h.amount, 0)
      }, 0)
      months.push({ month: d.toLocaleString('default', { month: 'short' }), revenue: rev })
    }
    return months
  }, [members])

  // Plan distribution
  const planDist = React.useMemo(() => {
    return PLANS.map(p => ({
      name: p.label,
      value: members.filter(m => m.plan === p.id && m.status === 'active').length
    })).filter(p => p.value > 0)
  }, [members, PLANS])

  const COLORS = ['#ff3d00', '#f5a623', '#00e676', '#00bcd4']

  // Due today / this week
  const dueSoon = members.filter(m => {
    const s = getMemberStatus(m)
    return s.color === 'yellow' || s.color === 'red'
  }).slice(0, 5)

  // Recent enrollments
  const recent = [...members].sort((a, b) => new Date(b.enrollDate) - new Date(a.enrollDate)).slice(0, 5)

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">DASHBOARD</div>
          <div className="page-subtitle">{format(new Date(), 'EEEE, MMMM d, yyyy')} · THE GYM – Unisex</div>
        </div>
        <button className="btn-primary" onClick={() => onNavigate('register')}>+ Register Member</button>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <StatCard label="Total Members" value={stats.total} sub="All time" icon="👥" accent="var(--accent)" />
        <StatCard label="Active" value={stats.active} sub="Currently active" icon="✅" accent="var(--green)" />
        <StatCard label="Overdue" value={stats.overdue} sub="Action needed" icon="⚠️" accent="var(--red)" />
        <StatCard label="Upcoming" value={stats.upcoming} sub="Due within 7 days" icon="🔔" accent="var(--yellow)" />
        <StatCard label="This Month" value={`₹${stats.monthRevenue.toLocaleString()}`} sub="Revenue" icon="💰" accent="var(--gold)" />
        <StatCard label="Left Gym" value={stats.left} sub="Inactive members" icon="🚪" accent="var(--text-muted)" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div className="card">
          <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '16px' }}>Revenue Trend (6 Months)</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={revTrend} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-primary)' }} formatter={(v) => [`₹${v}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="var(--accent)" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '16px' }}>Active Plan Distribution</div>
          {planDist.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={120}>
                <PieChart>
                  <Pie data={planDist} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={3} dataKey="value">
                    {planDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-primary)' }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px' }}>
                {planDist.map((p, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                    <span style={{ color: 'var(--text-secondary)' }}>{p.name}</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600, marginLeft: 'auto' }}>{p.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <div className="empty-state" style={{ padding: '24px' }}>No data</div>}
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>⚠ Alerts</div>
            <button className="btn-ghost" style={{ fontSize: '12px', padding: '4px 10px' }} onClick={() => onNavigate('alerts')}>View All →</button>
          </div>
          {dueSoon.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '12px 0' }}>No urgent alerts 🎉</div>
          ) : dueSoon.map(m => {
            const s = getMemberStatus(m)
            return (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>{m.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{m.phone}</div>
                </div>
                <span className={`badge badge-${s.color === 'red' ? 'red' : 'yellow'}`}>
                  {s.color === 'red' ? `${Math.abs(s.daysLeft)}d overdue` : `${s.daysLeft}d left`}
                </span>
              </div>
            )
          })}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>🆕 Recent Enrollments</div>
            <button className="btn-ghost" style={{ fontSize: '12px', padding: '4px 10px' }} onClick={() => onNavigate('members')}>View All →</button>
          </div>
          {recent.map(m => {
            const plan = [{ id: '1m', label: '1M' }, { id: '3m', label: '3M' }, { id: '6m', label: '6M' }, { id: '1y', label: '1Y' }].find(p => p.id === m.plan)
            return (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>
                    {m.name[0]}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600 }}>{m.name}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{m.enrollDate}</div>
                  </div>
                </div>
                <span className="badge badge-orange">{plan?.label}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
