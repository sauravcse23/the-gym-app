import React from 'react'

export default function Toast({ toast }) {
  if (!toast) return null
  const colors = { success: '#00e676', error: '#ff1744', info: '#f5a623', warning: '#ffea00' }
  const color = colors[toast.type] || colors.success
  return (
    <div style={{
      position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999,
      background: 'var(--bg-elevated)', border: `1px solid ${color}40`,
      borderLeft: `3px solid ${color}`, borderRadius: '6px',
      padding: '12px 18px', display: 'flex', alignItems: 'center', gap: '10px',
      color: 'var(--text-primary)', fontSize: '13px', fontWeight: 500,
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      animation: 'slideUp 0.25s ease',
      maxWidth: '320px',
    }}>
      <span style={{ color, fontSize: '16px' }}>
        {toast.type === 'error' ? '✗' : toast.type === 'info' ? 'ℹ' : '✓'}
      </span>
      {toast.msg}
    </div>
  )
}
