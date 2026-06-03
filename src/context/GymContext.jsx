import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { addDays, isBefore, isAfter, differenceInDays, format } from 'date-fns'

const GymContext = createContext(null)

const PLANS = [
  { id: '1m', label: '1 Month', days: 30, price: 800 },
  { id: '3m', label: '3 Months', days: 90, price: 2100 },
  { id: '6m', label: '6 Months', days: 180, price: 3600 },
  { id: '1y', label: '1 Year', days: 365, price: 6000 },
]

const DEMO_MEMBERS = [
  {
    id: 'm001', name: 'Rahul Sharma', phone: '9876543210', email: 'rahul@gmail.com',
    address: 'Rapti Nagar Phase 3, Gorakhpur', govId: 'AADHAR: 1234 5678 9012',
    gender: 'Male', dob: '1995-06-15', bloodGroup: 'B+',
    plan: '1m', enrollDate: format(addDays(new Date(), -20), 'yyyy-MM-dd'),
    dueDate: format(addDays(new Date(), 10), 'yyyy-MM-dd'),
    status: 'active', paidStatus: 'paid', totalPaid: 800, feeHistory: [],
    emergencyContact: '9876543211', notes: '', photo: null,
  },
  {
    id: 'm002', name: 'Priya Singh', phone: '9845678901', email: 'priya@gmail.com',
    address: 'Awas Vikas Colony, Gorakhpur', govId: 'PAN: ABCDE1234F',
    gender: 'Female', dob: '1998-03-22', bloodGroup: 'A+',
    plan: '3m', enrollDate: format(addDays(new Date(), -85), 'yyyy-MM-dd'),
    dueDate: format(addDays(new Date(), 5), 'yyyy-MM-dd'),
    status: 'active', paidStatus: 'upcoming', totalPaid: 2100, feeHistory: [],
    emergencyContact: '9845678902', notes: 'Prefers morning slots', photo: null,
  },
  {
    id: 'm003', name: 'Amit Kumar', phone: '9765432101', email: 'amit@gmail.com',
    address: 'Singhariya, Gorakhpur', govId: 'AADHAR: 9876 5432 1012',
    gender: 'Male', dob: '1990-11-30', bloodGroup: 'O+',
    plan: '1m', enrollDate: format(addDays(new Date(), -35), 'yyyy-MM-dd'),
    dueDate: format(addDays(new Date(), -5), 'yyyy-MM-dd'),
    status: 'active', paidStatus: 'overdue', totalPaid: 800, feeHistory: [],
    emergencyContact: '9765432102', notes: '', photo: null,
  },
  {
    id: 'm004', name: 'Neha Gupta', phone: '9654321012', email: 'neha@gmail.com',
    address: 'Civil Lines, Gorakhpur', govId: 'VOTER: GKP12345',
    gender: 'Female', dob: '2000-07-18', bloodGroup: 'AB+',
    plan: '6m', enrollDate: format(addDays(new Date(), -200), 'yyyy-MM-dd'),
    dueDate: format(addDays(new Date(), -20), 'yyyy-MM-dd'),
    status: 'inactive', paidStatus: 'left', totalPaid: 3600, feeHistory: [],
    emergencyContact: '9654321013', notes: 'Left due to relocation', photo: null,
  },
  {
    id: 'm005', name: 'Vikram Yadav', phone: '9543210123', email: 'vikram@gmail.com',
    address: 'Betiahata, Gorakhpur', govId: 'AADHAR: 5678 1234 9012',
    gender: 'Male', dob: '1993-04-05', bloodGroup: 'B-',
    plan: '1y', enrollDate: format(addDays(new Date(), -10), 'yyyy-MM-dd'),
    dueDate: format(addDays(new Date(), 355), 'yyyy-MM-dd'),
    status: 'active', paidStatus: 'paid', totalPaid: 6000, feeHistory: [],
    emergencyContact: '9543210124', notes: 'VIP member', photo: null,
  },
  {
    id: 'm006', name: 'Sunita Patel', phone: '9432101234', email: 'sunita@gmail.com',
    address: 'Mohaddipur, Gorakhpur', govId: 'PAN: FGHIJ5678K',
    gender: 'Female', dob: '1987-12-10', bloodGroup: 'A-',
    plan: '3m', enrollDate: format(addDays(new Date(), -92), 'yyyy-MM-dd'),
    dueDate: format(addDays(new Date(), -2), 'yyyy-MM-dd'),
    status: 'active', paidStatus: 'overdue', totalPaid: 2100, feeHistory: [],
    emergencyContact: '9432101235', notes: '', photo: null,
  },
]

export function GymProvider({ children }) {
  const [members, setMembers] = useState(() => {
    try { const s = localStorage.getItem('gym_members'); return s ? JSON.parse(s) : DEMO_MEMBERS } catch { return DEMO_MEMBERS }
  })
  const [notifications, setNotifications] = useState(() => {
    try { const s = localStorage.getItem('gym_notifications'); return s ? JSON.parse(s) : [] } catch { return [] }
  })
  const [expenses, setExpenses] = useState(() => {
    try { const s = localStorage.getItem('gym_expenses'); return s ? JSON.parse(s) : [] } catch { return [] }
  })
  const [toast, setToast] = useState(null)

  useEffect(() => { localStorage.setItem('gym_members', JSON.stringify(members)) }, [members])
  useEffect(() => { localStorage.setItem('gym_notifications', JSON.stringify(notifications)) }, [notifications])
  useEffect(() => { localStorage.setItem('gym_expenses', JSON.stringify(expenses)) }, [expenses])

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type, id: Date.now() })
    setTimeout(() => setToast(null), 3500)
  }, [])

  const getMemberStatus = useCallback((member) => {
    const today = new Date()
    const due = new Date(member.dueDate)
    const daysLeft = differenceInDays(due, today)
    if (member.status === 'inactive') return { label: 'Left', color: 'gray', daysLeft }
    if (daysLeft < 0) return { label: 'Overdue', color: 'red', daysLeft }
    if (daysLeft <= 7) return { label: 'Upcoming', color: 'yellow', daysLeft }
    return { label: 'Active', color: 'green', daysLeft }
  }, [])

  const addMember = useCallback((data) => {
    const plan = PLANS.find(p => p.id === data.plan)
    const newMember = {
      ...data,
      id: 'm' + Date.now(),
      enrollDate: format(new Date(), 'yyyy-MM-dd'),
      dueDate: format(addDays(new Date(), plan.days), 'yyyy-MM-dd'),
      status: 'active',
      paidStatus: 'paid',
      totalPaid: plan.price,
      feeHistory: [{ date: format(new Date(), 'yyyy-MM-dd'), amount: plan.price, plan: plan.label, method: data.paymentMethod || 'Cash' }],
    }
    setMembers(prev => [newMember, ...prev])
    showToast(`${data.name} registered successfully!`)
    return newMember
  }, [showToast])

  const updateMember = useCallback((id, updates) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m))
    showToast('Member updated successfully!')
  }, [showToast])

  const deleteMember = useCallback((id) => {
    setMembers(prev => prev.filter(m => m.id !== id))
    showToast('Member removed.', 'info')
  }, [showToast])

  const renewMembership = useCallback((id, planId, method = 'Cash') => {
    const plan = PLANS.find(p => p.id === planId)
    setMembers(prev => prev.map(m => {
      if (m.id !== id) return m
      const newDue = format(addDays(new Date(), plan.days), 'yyyy-MM-dd')
      return {
        ...m,
        plan: planId,
        dueDate: newDue,
        status: 'active',
        paidStatus: 'paid',
        totalPaid: (m.totalPaid || 0) + plan.price,
        feeHistory: [...(m.feeHistory || []), { date: format(new Date(), 'yyyy-MM-dd'), amount: plan.price, plan: plan.label, method }]
      }
    }))
    showToast(`Membership renewed for ${plan.label}!`)
  }, [showToast])

  const markLeft = useCallback((id) => {
    setMembers(prev => prev.map(m => m.id === id ? { ...m, status: 'inactive', paidStatus: 'left' } : m))
    showToast('Member marked as left.', 'info')
  }, [showToast])

  const addExpense = useCallback((data) => {
    setExpenses(prev => [{ ...data, id: 'e' + Date.now(), date: format(new Date(), 'yyyy-MM-dd') }, ...prev])
    showToast('Expense recorded!')
  }, [showToast])

  // Computed stats
  const stats = React.useMemo(() => {
    const today = new Date()
    const active = members.filter(m => m.status === 'active')
    const overdue = members.filter(m => {
      const s = getMemberStatus(m)
      return s.color === 'red'
    })
    const upcoming = members.filter(m => {
      const s = getMemberStatus(m)
      return s.color === 'yellow'
    })
    const left = members.filter(m => m.status === 'inactive')
    const monthRevenue = members.reduce((acc, m) => {
      const recent = (m.feeHistory || []).filter(h => {
        const d = new Date(h.date)
        return d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear()
      })
      return acc + recent.reduce((s, h) => s + h.amount, 0)
    }, 0)
    const totalRevenue = members.reduce((acc, m) => acc + (m.totalPaid || 0), 0)
    const totalExpenses = expenses.reduce((acc, e) => acc + Number(e.amount || 0), 0)
    return { total: members.length, active: active.length, overdue: overdue.length, upcoming: upcoming.length, left: left.length, monthRevenue, totalRevenue, totalExpenses }
  }, [members, expenses, getMemberStatus])

  return (
    <GymContext.Provider value={{
      members, notifications, expenses, toast, stats, PLANS,
      addMember, updateMember, deleteMember, renewMembership, markLeft,
      addExpense, getMemberStatus, showToast
    }}>
      {children}
    </GymContext.Provider>
  )
}

export const useGym = () => useContext(GymContext)
