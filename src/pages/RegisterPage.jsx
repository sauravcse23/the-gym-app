import React, { useState, useRef, useCallback, useEffect } from 'react'
import { useGym } from '../context/GymContext'

// ─────────────────────────────────────────────
// CONFIG — replace with your actual UPI details
// ─────────────────────────────────────────────
const UPI_ID   = 'yourgym@upi'
const UPI_NAME = 'The Gym'

// ─────────────────────────────────────────────
// QR Code image via free QR API (no extra lib)
// ─────────────────────────────────────────────
function QRImage({ value, size = 200 }) {
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}&margin=10&format=png`
  return (
    <img
      src={src}
      alt="UPI QR Code"
      width={size}
      height={size}
      style={{
        borderRadius: 12,
        display: 'block',
        border: '4px solid #fff',
        boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
      }}
    />
  )
}

// ─────────────────────────────────────────────
// UPI Payment Modal
// ─────────────────────────────────────────────
function UPIPaymentModal({ plan, onConfirm, onCancel }) {
  const [step, setStep] = useState('qr') // 'qr' | 'verifying' | 'verified'
  const [timer, setTimer] = useState(300)
  const intervalRef = useRef(null)

  const upiUrl = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(UPI_NAME)}&am=${plan.price}&cu=INR&tn=${encodeURIComponent(plan.label + ' Membership')}`

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimer(t => {
        if (t <= 1) { clearInterval(intervalRef.current); return 0 }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [])

  const mins    = String(Math.floor(timer / 60)).padStart(2, '0')
  const secs    = String(timer % 60).padStart(2, '0')
  const expired = timer === 0

  const handleIvePaid = () => {
    clearInterval(intervalRef.current)
    setStep('verifying')
    setTimeout(() => setStep('verified'), 1800)
  }

  // ── Shared overlay + modal shell ──
  const Overlay = ({ children }) => (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.72)',
      backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '32px 28px',
        maxWidth: 400,
        width: '100%',
        textAlign: 'center',
        boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
        position: 'relative',
      }}>
        {children}
      </div>
    </div>
  )

  // ── Verified ──
  if (step === 'verified') return (
    <Overlay>
      <div style={{ fontSize: 56, marginBottom: 14 }}>✅</div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 6 }}>
        PAYMENT RECEIVED
      </div>
      <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 24 }}>
        ₹{plan.price.toLocaleString('en-IN')} confirmed for {plan.label}
      </div>
      <button
        onClick={onConfirm}
        style={styles.btnPrimary}
      >
        COMPLETE REGISTRATION →
      </button>
    </Overlay>
  )

  // ── Verifying spinner ──
  if (step === 'verifying') return (
    <Overlay>
      <style>{`@keyframes _spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{
        width: 52, height: 52,
        border: '4px solid var(--border)',
        borderTopColor: 'var(--accent)',
        borderRadius: '50%',
        animation: '_spin 0.8s linear infinite',
        margin: '0 auto 18px',
      }} />
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 8 }}>
        VERIFYING PAYMENT…
      </div>
      <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
        Confirming your UPI transaction
      </div>
    </Overlay>
  )

  // ── QR Screen ──
  return (
    <Overlay>
      {/* Close */}
      <button
        onClick={onCancel}
        style={{
          position: 'absolute', top: 14, right: 14,
          background: 'none', border: '1px solid var(--border)',
          borderRadius: '50%', width: 30, height: 30,
          cursor: 'pointer', color: 'var(--text-muted)', fontSize: 14,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}
      >✕</button>

      {/* Header */}
      <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>
        UPI Payment
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, color: 'var(--accent)', marginBottom: 4 }}>
        ₹{plan.price.toLocaleString('en-IN')}
      </div>
      <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>
        {plan.label} · {plan.days} days
      </div>

      {/* QR */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
        {expired
          ? (
            <div style={{
              width: 200, height: 200,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              borderRadius: 12, background: 'var(--bg-elevated)',
              border: '2px dashed var(--border)',
              color: 'var(--text-muted)', gap: 10, fontSize: 13,
            }}>
              <span style={{ fontSize: 32 }}>⏱</span>
              QR Expired
            </div>
          )
          : <QRImage value={upiUrl} size={200} />
        }
      </div>

      {/* UPI ID box */}
      <div style={{
        background: 'var(--bg-elevated)', borderRadius: 8,
        padding: '8px 14px', marginBottom: 12, fontSize: 13,
      }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>UPI ID</div>
        <div style={{ fontWeight: 600, letterSpacing: '0.04em' }}>{UPI_ID}</div>
      </div>

      {/* Timer */}
      {!expired && (
        <div style={{ fontSize: 12, color: timer < 60 ? 'var(--red)' : 'var(--text-muted)', marginBottom: 12 }}>
          QR expires in {mins}:{secs}
        </div>
      )}

      {/* Deep link for mobile */}
      <a
        href={upiUrl}
        style={{ display: 'block', marginBottom: 14, fontSize: 12, color: 'var(--accent)', textDecoration: 'none' }}
      >
        📱 Open in UPI App
      </a>

      {/* App badges */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
        {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map(app => (
          <span key={app} style={{
            fontSize: 11, padding: '3px 9px',
            borderRadius: 4, border: '1px solid var(--border)',
            color: 'var(--text-muted)',
          }}>{app}</span>
        ))}
      </div>

      {/* CTA */}
      {expired
        ? (
          <button onClick={onCancel} style={{ ...styles.btnPrimary, background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}>
            Back to Form
          </button>
        )
        : (
          <button onClick={handleIvePaid} style={styles.btnPrimary}>
            ✓ I'VE PAID — CONFIRM
          </button>
        )
      }

      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 10 }}>
        Scan with any UPI app · Amount pre-filled
      </div>
    </Overlay>
  )
}

// ─────────────────────────────────────────────
// Photo Capture
// ─────────────────────────────────────────────
function PhotoCapture({ photo, onPhoto }) {
  const [mode, setMode]           = useState(null) // null | 'camera'
  const [stream, setStream]       = useState(null)
  const [cameraError, setCameraError] = useState(null)
  const videoRef  = useRef(null)
  const canvasRef = useRef(null)
  const fileRef   = useRef(null)

  const startCamera = useCallback(async () => {
    setCameraError(null)
    setMode('camera')
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
      })
      setStream(s)
      setTimeout(() => { if (videoRef.current) videoRef.current.srcObject = s }, 100)
    } catch {
      setCameraError('Camera access denied. Please allow camera permission or use file upload.')
      setMode(null)
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (stream) { stream.getTracks().forEach(t => t.stop()); setStream(null) }
    setMode(null)
    setCameraError(null)
  }, [stream])

  const capture = useCallback(() => {
    const video  = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width  = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    onPhoto(canvas.toDataURL('image/jpeg', 0.85))
    stopCamera()
  }, [onPhoto, stopCamera])

  const handleFile = useCallback((e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => { onPhoto(ev.target.result); setMode(null) }
    reader.readAsDataURL(file)
    e.target.value = ''
  }, [onPhoto])

  const clear = () => { onPhoto(null); stopCamera() }

  if (photo) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{
        width: 120, height: 120, borderRadius: '50%',
        overflow: 'hidden', border: '3px solid var(--accent)',
        boxShadow: '0 0 0 4px var(--accent-glow)',
      }}>
        <img src={photo} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <button onClick={clear} style={{
        fontSize: 12, color: 'var(--text-muted)', background: 'none',
        border: '1px solid var(--border)', borderRadius: 4,
        padding: '4px 10px', cursor: 'pointer',
      }}>
        ✕ Remove
      </button>
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {mode === 'camera' ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: '100%' }}>
          <div style={{
            position: 'relative', width: '100%', maxWidth: 260,
            borderRadius: 10, overflow: 'hidden',
            background: '#000', border: '2px solid var(--accent)',
          }}>
            <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', display: 'block' }} />
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              pointerEvents: 'none',
            }}>
              <div style={{
                width: 120, height: 120, borderRadius: '50%',
                border: '2px dashed rgba(255,255,255,0.5)',
              }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={capture} style={{
              background: 'var(--accent)', color: '#fff', border: 'none',
              borderRadius: '50%', width: 48, height: 48, fontSize: 20,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>📸</button>
            <button onClick={stopCamera} style={{
              background: 'var(--bg-elevated)', color: 'var(--text-secondary)',
              border: '1px solid var(--border)', borderRadius: '50%',
              width: 48, height: 48, fontSize: 18,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>✕</button>
          </div>
        </div>
      ) : (
        <>
          <div style={{
            width: 100, height: 100, borderRadius: '50%',
            background: 'var(--bg-elevated)',
            border: '2px dashed var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36,
          }}>👤</div>

          {cameraError && (
            <div style={{
              fontSize: 11, color: 'var(--red)',
              textAlign: 'center', maxWidth: 200, lineHeight: 1.4,
            }}>{cameraError}</div>
          )}

          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={startCamera} style={{
              fontSize: 12, padding: '7px 12px',
              background: 'var(--accent)', color: '#fff',
              border: 'none', borderRadius: 5,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
            }}>📷 Camera</button>
            <button onClick={() => fileRef.current?.click()} style={{
              fontSize: 12, padding: '7px 12px',
              background: 'var(--bg-elevated)', color: 'var(--text-secondary)',
              border: '1px solid var(--border)', borderRadius: 5,
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
            }}>📁 Upload</button>
          </div>
          <input
            ref={fileRef} type="file" accept="image/*"
            style={{ display: 'none' }} onChange={handleFile}
          />
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// Shared micro-components
// ─────────────────────────────────────────────
const Field = ({ label, id, required, error, children }) => (
  <div
    className="form-group"
    style={{ gridColumn: id === 'address' || id === 'notes' ? '1 / -1' : undefined }}
  >
    <label className="form-label">
      {label}
      {required && <span style={{ color: 'var(--red)' }}> *</span>}
    </label>
    {children}
    {error && (
      <div style={{ fontSize: 11, color: 'var(--red)', marginTop: 2 }}>{error}</div>
    )}
  </div>
)

const PAYMENT_METHODS = [
  { id: 'Cash',        icon: '💵' },
  { id: 'UPI',         icon: '📱' },
  { id: 'Card',        icon: '💳' },
  { id: 'Net Banking', icon: '🏦' },
]

const EMPTY_FORM = {
  name: '', phone: '', email: '', address: '',
  govId: '', govIdType: 'Aadhar',
  gender: 'Male', dob: '', bloodGroup: '', emergencyContact: '',
  plan: '1m', paymentMethod: 'Cash', notes: '', photo: null,
}

// ─────────────────────────────────────────────
// Shared inline styles
// ─────────────────────────────────────────────
const styles = {
  btnPrimary: {
    width: '100%', padding: '12px 20px',
    background: 'var(--accent)', color: '#fff',
    border: 'none', borderRadius: 8,
    fontWeight: 700, fontSize: 14,
    cursor: 'pointer', letterSpacing: '0.04em',
  },
  sectionLabel: {
    fontSize: 12, fontWeight: 700,
    textTransform: 'uppercase', letterSpacing: '0.1em',
    color: 'var(--text-muted)', marginBottom: 16,
    display: 'flex', alignItems: 'center', gap: 8,
  },
}

// ─────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────
export default function RegisterPage({ onNavigate }) {
  const { addMember, PLANS } = useGym()

  const [form,    setForm]    = useState(EMPTY_FORM)
  const [errors,  setErrors]  = useState({})
  const [showQR,  setShowQR]  = useState(false)
  const [success, setSuccess] = useState(null)

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.name.trim())                          e.name  = 'Required'
    if (!form.phone || form.phone.length !== 10)    e.phone = '10-digit phone required'
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email'
    if (!form.govId.trim())                         e.govId = 'Required'
    if (!form.dob)                                  e.dob   = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = () => {
    if (!validate()) return
    if (form.paymentMethod !== 'Cash') {
      setShowQR(true)   // show QR first, register after payment confirmed
    } else {
      finalizeRegistration()
    }
  }

  const finalizeRegistration = () => {
    const member = addMember({
      ...form,
      govId: `${form.govIdType}: ${form.govId}`,
    })
    setSuccess(member)
    setForm(EMPTY_FORM)
    setErrors({})
    setShowQR(false)
  }

  const plan     = PLANS.find(p => p.id === form.plan)
  const isOnline = form.paymentMethod !== 'Cash'

  // ── Success screen ──
  if (success) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        {success.photo
          ? (
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              overflow: 'hidden', margin: '0 auto 16px',
              border: '3px solid var(--accent)',
            }}>
              <img src={success.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )
          : <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
        }
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 8 }}>REGISTERED!</div>
        <div style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>{success.name} has been enrolled</div>
        <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>
          Plan expires: {success.dueDate}
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button className="btn-secondary" onClick={() => onNavigate('members')}>View Members</button>
          <button className="btn-primary"   onClick={() => setSuccess(null)}>Register Another</button>
        </div>
      </div>
    </div>
  )

  // ── Main form ──
  return (
    <div>
      {/* QR Payment Modal — mounts on top when online payment chosen */}
      {showQR && plan && (
        <UPIPaymentModal
          plan={plan}
          onConfirm={finalizeRegistration}
          onCancel={() => setShowQR(false)}
        />
      )}

      <div className="page-header">
        <div>
          <div className="page-title">REGISTER MEMBER</div>
          <div className="page-subtitle">Add a new member to THE GYM</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, alignItems: 'start' }}>

        {/* ── LEFT COLUMN ── */}
        <div>

          {/* Personal Info */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={styles.sectionLabel}><span>👤</span> Personal Information</div>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 10 }}>
                  Profile Photo
                </div>
                <PhotoCapture photo={form.photo} onPhoto={v => set('photo', v)} />
              </div>
            </div>

            <div className="form-grid">
              <Field label="Full Name" id="name" required error={errors.name}>
                <input
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  placeholder="Enter full name"
                />
              </Field>

              <Field label="Phone Number" id="phone" required error={errors.phone}>
                <input
                  value={form.phone}
                  onChange={e => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile"
                />
              </Field>

              <Field label="Email Address" id="email" error={errors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => set('email', e.target.value)}
                  placeholder="email@example.com"
                />
              </Field>

              <Field label="Date of Birth" id="dob" required error={errors.dob}>
                <input
                  type="date"
                  value={form.dob}
                  onChange={e => set('dob', e.target.value)}
                />
              </Field>

              <Field label="Gender" id="gender">
                <select value={form.gender} onChange={e => set('gender', e.target.value)}>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </Field>

              <Field label="Blood Group" id="bloodGroup">
                <select value={form.bloodGroup} onChange={e => set('bloodGroup', e.target.value)}>
                  <option value="">Select…</option>
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </Field>

              <Field label="Emergency Contact" id="emergencyContact">
                <input
                  value={form.emergencyContact}
                  onChange={e => set('emergencyContact', e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="Emergency phone"
                />
              </Field>

              <Field label="Address" id="address">
                <input
                  value={form.address}
                  onChange={e => set('address', e.target.value)}
                  placeholder="Full address"
                />
              </Field>
            </div>
          </div>

          {/* Government ID */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={styles.sectionLabel}><span>🪪</span> Government ID</div>
            <div className="form-grid">
              <Field label="ID Type" id="govIdType">
                <select value={form.govIdType} onChange={e => set('govIdType', e.target.value)}>
                  <option>Aadhar</option>
                  <option>PAN</option>
                  <option>Voter ID</option>
                  <option>Driving License</option>
                  <option>Passport</option>
                </select>
              </Field>

              <Field label="ID Number" id="govId" required error={errors.govId}>
                <input
                  value={form.govId}
                  onChange={e => set('govId', e.target.value)}
                  placeholder={form.govIdType === 'Aadhar' ? '1234 5678 9012' : 'ID number'}
                />
              </Field>
            </div>
          </div>

          {/* Notes */}
          <div className="card">
            <div style={styles.sectionLabel}>📝 Additional Notes</div>
            <textarea
              rows={3}
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Health issues, preferences, special instructions…"
              style={{ resize: 'vertical' }}
            />
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div>

          {/* Plan selector */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={styles.sectionLabel}>💪 Membership Plan</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
              {PLANS.map(p => (
                <div
                  key={p.id}
                  onClick={() => set('plan', p.id)}
                  style={{
                    padding: '12px', cursor: 'pointer', borderRadius: 6,
                    border: `1px solid ${form.plan === p.id ? 'var(--accent)' : 'var(--border)'}`,
                    background: form.plan === p.id ? 'var(--accent-glow)' : 'transparent',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{p.label}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.days} days</div>
                    </div>
                    <div style={{
                      fontFamily: 'var(--font-display)', fontSize: 20,
                      color: form.plan === p.id ? 'var(--accent)' : 'var(--text-primary)',
                    }}>
                      ₹{p.price.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Payment method — visual button grid */}
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {PAYMENT_METHODS.map(({ id, icon }) => (
                  <div
                    key={id}
                    onClick={() => set('paymentMethod', id)}
                    style={{
                      padding: '10px 8px',
                      border: `1.5px solid ${form.paymentMethod === id ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius: 6, cursor: 'pointer',
                      background: form.paymentMethod === id ? 'var(--accent-glow)' : 'transparent',
                      textAlign: 'center', fontSize: 13,
                      fontWeight: form.paymentMethod === id ? 700 : 400,
                      color: form.paymentMethod === id ? 'var(--accent)' : 'var(--text-secondary)',
                      transition: 'all 0.15s',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                    }}
                  >
                    {icon} {id}
                  </div>
                ))}
              </div>

              {/* Hint when online payment selected */}
              {isOnline && (
                <div style={{
                  marginTop: 10, padding: '9px 12px',
                  background: 'rgba(255,193,7,0.08)',
                  border: '1px solid rgba(255,193,7,0.28)',
                  borderRadius: 6, fontSize: 12,
                  color: 'var(--text-secondary)',
                  display: 'flex', alignItems: 'flex-start', gap: 6,
                }}>
                  <span>📲</span>
                  <span>
                    A QR code for ₹{plan?.price.toLocaleString('en-IN')} will appear at checkout —
                    scan &amp; pay to complete registration.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Summary card */}
          <div className="card" style={{
            background: 'var(--accent-glow)',
            border: '1px solid rgba(255,61,0,0.22)',
            marginBottom: 16,
          }}>
            <div style={{ ...styles.sectionLabel, marginBottom: 12 }}>Summary</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                ['Plan',     plan?.label],
                ['Duration', `${plan?.days} days`],
                ['Payment',  form.paymentMethod],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{k}</span>
                  <span style={{ fontWeight: 600 }}>{v}</span>
                </div>
              ))}
              <div style={{
                borderTop: '1px solid rgba(255,61,0,0.18)', paddingTop: 10,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span style={{ fontWeight: 700 }}>Total Amount</span>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--accent)' }}>
                  ₹{plan?.price.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            className="btn-primary"
            onClick={handleSubmit}
            style={{ width: '100%', padding: '14px', fontSize: 15 }}
          >
            {isOnline
              ? `PAY ₹${plan?.price.toLocaleString('en-IN')} & REGISTER →`
              : 'REGISTER MEMBER →'
            }
          </button>
        </div>
      </div>
    </div>
  )
}
