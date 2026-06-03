import React, { useState, useMemo } from 'react'
import { useGym } from '../context/GymContext'
import MemberModal from '../components/MemberModal'
import RenewModal from '../components/RenewModal'

// Reusable avatar — shows photo if available, else initials
function Avatar({ member, size = 32, onClick }) {
  const isFemale = member.gender === 'Female'
  const style = {
    width: size, height: size, borderRadius: '50%', flexShrink: 0,
    border: `1px solid ${isFemale ? '#e91e8c' : 'var(--accent)'}`,
    overflow: 'hidden', cursor: onClick ? 'pointer' : 'default',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: isFemale ? '#e91e8c40' : 'var(--accent-glow)',
  }
  return (
    <div style={style} onClick={onClick} title={onClick ? 'Click to enlarge' : ''}>
      {member.photo
        ? <img src={member.photo} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <span style={{ fontSize: size * 0.4, fontWeight: 700, color: isFemale ? '#e91e8c' : 'var(--accent)' }}>{member.name[0]}</span>
      }
    </div>
  )
}

// Full-screen photo lightbox
function PhotoLightbox({ member, onClose }) {
  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.92)', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', cursor: 'zoom-out'
    }}>
      <img
        src={member.photo}
        alt={member.name}
        onClick={e => e.stopPropagation()}
        style={{ maxWidth: '90vw', maxHeight: '80vh', borderRadius: '12px', objectFit: 'contain', boxShadow: '0 8px 48px rgba(0,0,0,0.8)', cursor: 'default' }}
      />
      <div style={{ marginTop: '16px', color: '#fff', fontSize: '16px', fontWeight: 600 }}>{member.name}</div>
      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '4px' }}>{member.phone}</div>
      <button onClick={onClose} style={{
        marginTop: '20px', background: 'rgba(255,255,255,0.1)', color: '#fff',
        border: '1px solid rgba(255,255,255,0.2)', borderRadius: '6px',
        padding: '8px 20px', cursor: 'pointer', fontSize: '13px'
      }}>✕ Close</button>
    </div>
  )
}

export default function MembersPage() {
  const { members, getMemberStatus, deleteMember, markLeft, PLANS } = useGym()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [selectedMember, setSelectedMember] = useState(null)
  const [renewMember, setRenewMember] = useState(null)
  const [viewMember, setViewMember] = useState(null)
  const [lightbox, setLightbox] = useState(null)

  const filtered = useMemo(() => {
    let list = [...members]
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(m => m.name.toLowerCase().includes(q) || m.phone.includes(q) || m.email?.toLowerCase().includes(q))
    }
    if (filter !== 'all') {
      if (filter === 'active') list = list.filter(m => { const s = getMemberStatus(m); return s.color === 'green' })
      if (filter === 'overdue') list = list.filter(m => { const s = getMemberStatus(m); return s.color === 'red' })
      if (filter === 'upcoming') list = list.filter(m => { const s = getMemberStatus(m); return s.color === 'yellow' })
      if (filter === 'left') list = list.filter(m => m.status === 'inactive')
      if (filter === 'male') list = list.filter(m => m.gender === 'Male')
      if (filter === 'female') list = list.filter(m => m.gender === 'Female')
    }
    list.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      if (sortBy === 'due') return new Date(a.dueDate) - new Date(b.dueDate)
      if (sortBy === 'enroll') return new Date(b.enrollDate) - new Date(a.enrollDate)
      return 0
    })
    return list
  }, [members, search, filter, sortBy, getMemberStatus])

  const StatusBadge = ({ member }) => {
    const s = getMemberStatus(member)
    const cls = s.color === 'green' ? 'badge-green' : s.color === 'red' ? 'badge-red' : s.color === 'yellow' ? 'badge-yellow' : 'badge-gray'
    return <span className={`badge ${cls}`}>{s.label}</span>
  }

  return (
    <div>
      {lightbox && <PhotoLightbox member={lightbox} onClose={() => setLightbox(null)} />}

      <div className="page-header">
        <div>
          <div className="page-title">MEMBERS</div>
          <div className="page-subtitle">{filtered.length} of {members.length} members</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <input placeholder="🔍 Search name, phone, email..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ width: '260px', fontSize: '13px' }} />
        <select value={filter} onChange={e => setFilter(e.target.value)} style={{ width: 'auto', fontSize: '13px' }}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="overdue">Overdue</option>
          <option value="upcoming">Upcoming</option>
          <option value="left">Left Gym</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ width: 'auto', fontSize: '13px' }}>
          <option value="name">Sort: Name</option>
          <option value="due">Sort: Due Date</option>
          <option value="enroll">Sort: Enrolled</option>
        </select>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">👥</div><div className="empty-state-text">No members found</div></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Phone</th>
                  <th>Plan</th>
                  <th>Enrolled</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(m => {
                  const plan = PLANS.find(p => p.id === m.plan)
                  const s = getMemberStatus(m)
                  return (
                    <tr key={m.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <Avatar
                            member={m}
                            size={36}
                            onClick={m.photo ? () => setLightbox(m) : undefined}
                          />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '13px' }}>{m.name}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{m.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{m.phone}</td>
                      <td><span className="badge badge-orange">{plan?.label || m.plan}</span></td>
                      <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{m.enrollDate}</td>
                      <td style={{ fontSize: '12px', color: s.color === 'red' ? 'var(--red)' : s.color === 'yellow' ? 'var(--yellow)' : 'var(--text-secondary)' }}>
                        {m.dueDate}
                        {s.color === 'red' && <div style={{ fontSize: '10px', color: 'var(--red)' }}>{Math.abs(s.daysLeft)}d overdue</div>}
                        {s.color === 'yellow' && <div style={{ fontSize: '10px', color: 'var(--yellow)' }}>{s.daysLeft}d left</div>}
                      </td>
                      <td><StatusBadge member={m} /></td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn-ghost" style={{ fontSize: '12px', padding: '5px 10px' }} onClick={() => setViewMember(m)} title="View">👁</button>
                          <button className="btn-ghost" style={{ fontSize: '12px', padding: '5px 10px' }} onClick={() => setSelectedMember(m)} title="Edit">✏</button>
                          <button className="btn-primary" style={{ fontSize: '11px', padding: '5px 10px' }} onClick={() => setRenewMember(m)}>Renew</button>
                          {m.status === 'active' && (
                            <button className="btn-danger" style={{ fontSize: '11px', padding: '5px 8px' }} onClick={() => { if (confirm('Mark as left?')) markLeft(m.id) }} title="Mark Left">🚪</button>
                          )}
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

      {selectedMember && <MemberModal member={selectedMember} onClose={() => setSelectedMember(null)} />}
      {renewMember && <RenewModal member={renewMember} onClose={() => setRenewMember(null)} />}
      {viewMember && (
        <ViewMemberModal
          member={viewMember}
          onClose={() => setViewMember(null)}
          onEdit={() => { setSelectedMember(viewMember); setViewMember(null) }}
          onRenew={() => { setRenewMember(viewMember); setViewMember(null) }}
          onLightbox={() => setLightbox(viewMember)}
        />
      )}
    </div>
  )
}

function ViewMemberModal({ member, onClose, onEdit, onRenew, onLightbox }) {
  const { PLANS, getMemberStatus, deleteMember } = useGym()
  const plan = PLANS.find(p => p.id === member.plan)
  const s = getMemberStatus(member)

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className="modal" style={{ maxWidth: '560px' }}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <Avatar
              member={member}
              size={56}
              onClick={member.photo ? onLightbox : undefined}
            />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px' }}>{member.name}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>ID: {member.id}</div>
              {member.photo && (
                <div style={{ fontSize: '11px', color: 'var(--accent)', cursor: 'pointer', marginTop: '2px' }} onClick={onLightbox}>
                  🔍 Tap photo to enlarge
                </div>
              )}
            </div>
          </div>
          <button className="btn-ghost" onClick={onClose} style={{ fontSize: '18px', padding: '4px 10px' }}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            {[
              ['Phone', member.phone], ['Email', member.email],
              ['Gender', member.gender], ['Blood Group', member.bloodGroup],
              ['Date of Birth', member.dob], ['Gov ID', member.govId],
              ['Plan', plan?.label], ['Enrolled', member.enrollDate],
              ['Due Date', member.dueDate], ['Status', s.label],
              ['Total Paid', `₹${member.totalPaid?.toLocaleString()}`], ['Emergency', member.emergencyContact],
            ].map(([l, v]) => (
              <div key={l}>
                <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '2px' }}>{l}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{v || '—'}</div>
              </div>
            ))}
          </div>
          {member.address && <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '2px' }}>Address</div>
            <div style={{ fontSize: '13px' }}>{member.address}</div>
          </div>}
          {member.feeHistory?.length > 0 && (
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', marginBottom: '8px' }}>Payment History</div>
              <div style={{ background: 'var(--bg-elevated)', borderRadius: '6px', overflow: 'hidden' }}>
                {member.feeHistory.map((h, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', borderBottom: i < member.feeHistory.length - 1 ? '1px solid var(--border)' : 'none', fontSize: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{h.date} · {h.plan}</span>
                    <span style={{ color: 'var(--green)', fontWeight: 600 }}>₹{h.amount}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn-danger" onClick={() => { if (confirm('Delete member?')) { deleteMember(member.id); onClose() } }}>Delete</button>
          <button className="btn-secondary" onClick={onEdit}>Edit</button>
          <button className="btn-primary" onClick={onRenew}>Renew</button>
        </div>
      </div>
    </div>
  )
}