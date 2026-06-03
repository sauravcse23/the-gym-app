import React, { useState } from 'react'
import { useGym } from '../context/GymContext'
import RenewModal from '../components/RenewModal'

function getGymInfo() {
  try {
    const s = localStorage.getItem('gym_info')
    return s ? JSON.parse(s) : { name: 'THE GYM – Unisex', phone: '', address: 'Rapti Nagar Phase-4, Gorakhpur' }
  } catch { return { name: 'THE GYM – Unisex', phone: '', address: 'Rapti Nagar Phase-4, Gorakhpur' } }
}

function buildMessage(member, daysLeft, gymInfo) {
  const overdue = daysLeft < 0
  const today = daysLeft === 0
  const gymContact = gymInfo.phone ? `📞 ${gymInfo.phone}` : ''
  const gymAddress = gymInfo.address || ''

  if (overdue) {
    return `Hi ${member.name}! 🏋️

Your membership at *${gymInfo.name}* has expired ${Math.abs(daysLeft)} day(s) ago.

📋 Plan: ${member.planLabel}
📅 Expired: ${member.dueDate}
💰 Renewal: ₹${member.planPrice}

Please renew to continue your fitness journey!
${gymContact}
📍 ${gymAddress}

Stay fit! 💪`
  }

  if (today) {
    return `Hi ${member.name}! 🏋️

⚠️ Your membership at *${gymInfo.name}* expires *TODAY*.

📋 Plan: ${member.planLabel}
📅 Due: ${member.dueDate}
💰 Renewal: ₹${member.planPrice}

Renew today to avoid any break!
${gymContact}
📍 ${gymAddress}

Stay fit! 💪`
  }

  return `Hi ${member.name}! 🏋️

Reminder from *${gymInfo.name}*: Your membership expires in *${daysLeft} day(s)* (${member.dueDate}).

📋 Plan: ${member.planLabel}
💰 Renewal: ₹${member.planPrice}

Renew early to keep your streak going!
${gymContact}
📍 ${gymAddress}

Stay fit! 💪`
}

export default function AlertsPage() {
  const { members, getMemberStatus, PLANS } = useGym()
  const [renewMember, setRenewMember] = useState(null)
  const [tab, setTab] = useState('overdue')
  const [sentMap, setSentMap] = useState({})

  const gymInfo = getGymInfo()

  const enrich = (m) => {
    const plan = PLANS.find(p => p.id === m.plan)
    return { ...m, planLabel: plan?.label || m.plan, planPrice: plan?.price || '—' }
  }

  const overdue = members.filter(m => { const s = getMemberStatus(m); return s.color === 'red' }).map(enrich)
  const upcoming = members.filter(m => { const s = getMemberStatus(m); return s.color === 'yellow' }).map(enrich)
  const left = members.filter(m => m.status === 'inactive').map(enrich)

  // Split upcoming into 7-day and 3-day and today buckets
  const due7 = upcoming.filter(m => { const s = getMemberStatus(m); return s.daysLeft > 3 && s.daysLeft <= 7 })
  const due3 = upcoming.filter(m => { const s = getMemberStatus(m); return s.daysLeft > 0 && s.daysLeft <= 3 })
  const dueToday = members.filter(m => { const s = getMemberStatus(m); return s.daysLeft === 0 }).map(enrich)

  const tabs = [
    { id: 'overdue', label: `Overdue (${overdue.length})`, color: 'var(--red)' },
    { id: 'due7', label: `7 Days (${due7.length})`, color: 'var(--yellow)' },
    { id: 'due3', label: `3 Days (${due3.length})`, color: '#ff9800' },
    { id: 'today', label: `Today (${dueToday.length})`, color: '#ff5722' },
    { id: 'left', label: `Left (${left.length})`, color: 'var(--text-muted)' },
  ]

  const listMap = { overdue, due7, due3, today: dueToday, left }
  const list = listMap[tab] || []

  const markSent = (id, type) => setSentMap(p => ({ ...p, [`${id}_${type}`]: true }))

  const sendWhatsApp = (member) => {
    const s = getMemberStatus(member)
    const msg = buildMessage(member, s.daysLeft, gymInfo)
    window.open(`https://wa.me/91${member.phone}?text=${encodeURIComponent(msg)}`, '_blank')
    markSent(member.id, 'wa')
  }

  const sendSMS = (member) => {
    const s = getMemberStatus(member)
    const msg = buildMessage(member, s.daysLeft, gymInfo)
    window.open(`sms:${member.phone}?body=${encodeURIComponent(msg)}`, '_blank')
    markSent(member.id, 'sms')
  }

  const sendBulkWhatsApp = () => {
    list.forEach((m, i) => {
      setTimeout(() => {
        const s = getMemberStatus(m)
        const msg = buildMessage(m, s.daysLeft, gymInfo)
        window.open(`https://wa.me/91${m.phone}?text=${encodeURIComponent(msg)}`, '_blank')
        markSent(m.id, 'wa')
      }, i * 800)
    })
  }

  const sendBulkSMS = () => {
    list.forEach((m, i) => {
      setTimeout(() => {
        const s = getMemberStatus(m)
        const msg = buildMessage(m, s.daysLeft, gymInfo)
        window.open(`sms:${m.phone}?body=${encodeURIComponent(msg)}`, '_blank')
        markSent(m.id, 'sms')
      }, i * 800)
    })
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">ALERTS</div>
          <div className="page-subtitle">Payment reminders and membership alerts</div>
        </div>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
        <div className="card" style={{ borderLeft: '3px solid var(--red)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>⚠ Overdue</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', color: 'var(--red)' }}>{overdue.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Expired members</div>
        </div>
        <div className="card" style={{ borderLeft: '3px solid var(--yellow)' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>🔔 Due in 7 Days</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', color: 'var(--yellow)' }}>{due7.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Weekly reminder</div>
        </div>
        <div className="card" style={{ borderLeft: '3px solid #ff9800' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>⏰ Due in 3 Days</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', color: '#ff9800' }}>{due3.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Urgent reminder</div>
        </div>
        <div className="card" style={{ borderLeft: '3px solid #ff5722' }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>🚨 Due Today</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', color: '#ff5722' }}>{dueToday.length}</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Last day</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '16px', background: 'var(--bg-card)', padding: '4px', borderRadius: '6px', width: 'fit-content', flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: '8px 14px', borderRadius: '4px', fontSize: '13px', fontWeight: 600,
              background: tab === t.id ? 'var(--bg-elevated)' : 'transparent',
              color: tab === t.id ? t.color : 'var(--text-muted)',
              transition: 'all 0.15s'
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Bulk actions */}
      {list.length > 0 && tab !== 'left' && (
        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', padding: '12px 16px', background: 'var(--bg-card)', borderRadius: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)', marginRight: '4px' }}>
            Bulk send to all {list.length} members:
          </span>
          <button onClick={sendBulkWhatsApp}
            style={{ background: 'rgba(37,211,102,0.15)', color: '#25D366', border: '1px solid rgba(37,211,102,0.3)', borderRadius: '6px', fontSize: '12px', padding: '7px 14px', cursor: 'pointer', fontWeight: 600 }}>
            📱 WhatsApp All
          </button>
          <button onClick={sendBulkSMS}
            style={{ background: 'rgba(33,150,243,0.12)', color: '#2196f3', border: '1px solid rgba(33,150,243,0.25)', borderRadius: '6px', fontSize: '12px', padding: '7px 14px', cursor: 'pointer', fontWeight: 600 }}>
            💬 SMS All
          </button>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
            (opens one by one with 0.8s gap)
          </span>
        </div>
      )}

      {/* List */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {list.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎉</div>
            <div className="empty-state-text">No members in this category!</div>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Phone</th>
                  <th>Plan</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map(m => {
                  const s = getMemberStatus(m)
                  const waSent = sentMap[`${m.id}_wa`]
                  const smsSent = sentMap[`${m.id}_sms`]
                  return (
                    <tr key={m.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{m.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{m.email}</div>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{m.phone}</td>
                      <td><span className="badge badge-orange">{m.planLabel}</span></td>
                      <td style={{ fontSize: '12px' }}>{m.dueDate}</td>
                      <td>
                        {tab === 'overdue' && <span className="badge badge-red">{Math.abs(s.daysLeft)}d overdue</span>}
                        {tab === 'due7' && <span className="badge badge-yellow">{s.daysLeft}d left</span>}
                        {tab === 'due3' && <span style={{ background: 'rgba(255,152,0,0.15)', color: '#ff9800', border: '1px solid rgba(255,152,0,0.3)', borderRadius: '4px', padding: '2px 8px', fontSize: '11px', fontWeight: 600 }}>{s.daysLeft}d left</span>}
                        {tab === 'today' && <span style={{ background: 'rgba(255,87,34,0.15)', color: '#ff5722', border: '1px solid rgba(255,87,34,0.3)', borderRadius: '4px', padding: '2px 8px', fontSize: '11px', fontWeight: 600 }}>Today!</span>}
                        {tab === 'left' && <span className="badge badge-gray">Left</span>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {tab !== 'left' && (
                            <button className="btn-primary" style={{ fontSize: '11px', padding: '5px 10px' }} onClick={() => setRenewMember(m)}>Renew</button>
                          )}
                          {tab === 'left' && (
                            <button className="btn-primary" style={{ fontSize: '11px', padding: '5px 10px' }} onClick={() => setRenewMember(m)}>Re-join</button>
                          )}
                          <button onClick={() => sendWhatsApp(m)}
                            style={{ background: waSent ? 'rgba(37,211,102,0.25)' : 'rgba(37,211,102,0.12)', color: '#25D366', border: `1px solid ${waSent ? 'rgba(37,211,102,0.5)' : 'rgba(37,211,102,0.25)'}`, borderRadius: '4px', fontSize: '11px', padding: '5px 10px', cursor: 'pointer', fontWeight: 600 }}>
                            {waSent ? '✓ WA Sent' : '📱 WhatsApp'}
                          </button>
                          <button onClick={() => sendSMS(m)}
                            style={{ background: smsSent ? 'rgba(33,150,243,0.25)' : 'rgba(33,150,243,0.1)', color: '#2196f3', border: `1px solid ${smsSent ? 'rgba(33,150,243,0.5)' : 'rgba(33,150,243,0.2)'}`, borderRadius: '4px', fontSize: '11px', padding: '5px 10px', cursor: 'pointer', fontWeight: 600 }}>
                            {smsSent ? '✓ SMS Sent' : '💬 SMS'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {renewMember && <RenewModal member={renewMember} onClose={() => setRenewMember(null)} />}
    </div>
  )
}