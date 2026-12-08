
import { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard,
  Wallet,
  Users,
  ArrowLeftRight,
  FileText,
  LogOut,
  RefreshCw,
  Search,
  AlertCircle,
  CheckCircle2,
  Building2,
  CircleDollarSign,
  ReceiptText,
  Landmark,
  ShieldCheck,
  Menu,
  X,
  ChevronLeft,
  Plus,
  TrendingUp,
  TrendingDown,
  Save,
  CalendarDays,
  Pencil,
  Trash2,
  UserPlus,
  HandCoins,
  UserRound,
  BadgeDollarSign,
  CalendarRange
} from 'lucide-react'

import { supabase, connectionProblem } from './supabase'

const money = value =>
  new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency: 'EGP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(Number(value || 0))

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

async function fetchAllTransactions(client) {
  const all = []
  let start = 0
  const pageSize = 1000
  while (true) {
    const { data, error } = await client
      .from('transactions')
      .select('*')
      .order('transaction_date', { ascending: false })
      .range(start, start + pageSize - 1)
    if (error) throw error
    all.push(...(data || []))
    if (!data || data.length < pageSize) break
    start += pageSize
  }
  return { data: all, error: null }
}

const nav = [
  { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
  { id: 'accounts', label: 'الحسابات المالية', icon: Wallet },
  { id: 'parties', label: 'الأطراف', icon: Users },
  { id: 'employees', label: 'الموظفون والرواتب', icon: UserRound },
  { id: 'monthly', label: 'التقرير الشهري', icon: CalendarRange },
  { id: 'transactions', label: 'الحركات المالية', icon: ReceiptText },
  { id: 'expenses', label: 'المصروفات', icon: TrendingDown },
  { id: 'advances', label: 'سلف الموظفين', icon: HandCoins },
  { id: 'obligations', label: 'المستحقات', icon: FileText },
  { id: 'deposits', label: 'العربون', icon: CircleDollarSign },
  { id: 'transfers', label: 'التحويلات', icon: ArrowLeftRight }
]

const incomeTypes = [
  'عمولة بيع',
  'عمولة تسويق',
  'تحصيل من عميل',
  'استرداد مبلغ',
  'إيراد آخر'
]

const expenseTypes = [
  'رواتب وعمولات موظفين',
  'إيجار ومرافق',
  'إعلانات وتسويق',
  'مصروفات تشغيل',
  'ضيافة وانتقالات',
  'مصروفات إدارية',
  'مصروفات أخرى'
]

const FIXED_MONTHLY_COSTS = [
  { name: 'الإيجار', amount: 14500 },
  { name: 'الإنترنت', amount: 1080 },
  { name: 'الخطوط', amount: 4000 },
  { name: 'قسط مايلو', amount: 3900 }
]

const DEFAULT_SALARIES = {
  'باسل': 6000, 'عوض': 6000, 'منه': 5000, 'أحمد عيسى': 5000,
  'سارة': 5000, 'سيف': 5000, 'حسام': 4000
}

// =====================================
// LOGIN
// =====================================

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    if (!supabase) return

    setBusy(true)
    setError('')

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      })

      if (error) throw error
      onLogin(data.session)
    } catch (e) {
      setError(e.message || 'تعذر تسجيل الدخول')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="brand-mark">HQ</div>
        <p className="eyebrow">HOMIQ • INTERNAL SYSTEM</p>
        <h1>HomiQ <span>Finance</span></h1>
        <p className="muted">النظام المالي الداخلي للشركة</p>

        <form onSubmit={submit} className="login-form">
          <label>البريد الإلكتروني</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="name@example.com"
            required
            autoComplete="username"
          />

          <label>كلمة المرور</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            autoComplete="current-password"
          />

          {error && (
            <div className="alert error">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <button className="primary full" disabled={busy}>
            {busy ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
          </button>
        </form>

        <div className="login-foot">
          <ShieldCheck size={15} />
          دخول مخصص للمستخدمين المعتمدين فقط
        </div>
      </section>
    </main>
  )
}

// =====================================
// TRANSACTION MODAL
// =====================================

function TransactionModal({
  accounts,
  parties,
  onClose,
  onSave,
  saving,
  initialTransaction = null
}) {
  const initialParts = (initialTransaction?.description || '').split(' - ')
  const [kind, setKind] = useState(initialTransaction?.kind || 'income')
  const [category, setCategory] = useState(initialTransaction ? (initialParts.length > 1 ? initialParts.shift() : (initialTransaction.kind === 'income' ? incomeTypes[0] : expenseTypes[0])) : '')
  const [amount, setAmount] = useState(initialTransaction?.amount != null ? String(initialTransaction.amount) : '')
  const [accountId, setAccountId] = useState(initialTransaction?.account_id || '')
  const [splitMode, setSplitMode] = useState(false)
  const [accountSplits, setAccountSplits] = useState([
    { accountId: initialTransaction?.account_id || '', amount: '' },
    { accountId: '', amount: '' }
  ])
  const [partyId, setPartyId] = useState(initialTransaction?.party_id || '')
  const [date, setDate] = useState(initialTransaction?.transaction_date || today())
  const [description, setDescription] = useState(initialTransaction ? (initialParts.length ? initialParts.join(' - ') : initialTransaction.description || '') : '')
  const [notes, setNotes] = useState(initialTransaction?.notes || '')
  const [error, setError] = useState('')

  const activeAccounts = accounts.filter(a => a.is_active !== false)
  const categories = kind === 'income' ? incomeTypes : expenseTypes
  const splitTotal = accountSplits.reduce((sum, item) => sum + (Number(item.amount) || 0), 0)
  const remainingAmount = Number(amount || 0) - splitTotal

  function updateSplit(index, changes) {
    setAccountSplits(current => current.map((item, i) => i === index ? { ...item, ...changes } : item))
  }

  function addSplitRow() {
    const used = accountSplits.map(item => item.accountId).filter(Boolean)
    const nextAccount = activeAccounts.find(account => !used.includes(account.id))
    setAccountSplits(current => [...current, { accountId: nextAccount?.id || '', amount: '' }])
  }

  function removeSplitRow(index) {
    setAccountSplits(current => current.filter((_, i) => i !== index))
  }

  function enableSplitMode() {
    const first = accountId || activeAccounts[0]?.id || ''
    const second = activeAccounts.find(account => account.id !== first)?.id || ''
    setAccountSplits([
      { accountId: first, amount: '' },
      { accountId: second, amount: '' }
    ])
    setSplitMode(true)
  }

  useEffect(() => {
    setCategory('')
    if (kind !== 'expense') setSplitMode(false)
  }, [kind])

  useEffect(() => {
    if (!accountId && activeAccounts.length) {
      setAccountId(activeAccounts[0].id)
    }
  }, [accounts])

  async function submit(e) {
    e.preventDefault()
    setError('')

    if (!category) {
      setError('اختر تصنيف الحركة')
      return
    }

    if (!splitMode && !accountId) {
      setError('اختر الحساب المالي')
      return
    }

    if (!amount || Number(amount) <= 0) {
      setError('أدخل مبلغًا صحيحًا أكبر من صفر')
      return
    }

    if (!date) {
      setError('حدد تاريخ الحركة')
      return
    }

    if (!description.trim()) {
      setError('اكتب بيان الحركة')
      return
    }

    let allocations = null

    if (splitMode) {
      if (kind !== 'expense' || initialTransaction) {
        setError('توزيع المصروف على أكثر من حساب متاح عند تسجيل مصروف جديد فقط')
        return
      }

      if (accountSplits.length < 2) {
        setError('أضف حسابين على الأقل لتوزيع المصروف')
        return
      }

      if (accountSplits.some(item => !item.accountId || !item.amount || Number(item.amount) <= 0)) {
        setError('اختر حسابًا وأدخل مبلغًا صحيحًا لكل جزء')
        return
      }

      const selectedIds = accountSplits.map(item => item.accountId)
      if (new Set(selectedIds).size !== selectedIds.length) {
        setError('لا يمكن اختيار نفس الحساب أكثر من مرة')
        return
      }

      if (Math.abs(splitTotal - Number(amount)) > 0.005) {
        setError('مجموع المبالغ الموزعة يجب أن يساوي إجمالي المصروف')
        return
      }

      for (const item of accountSplits) {
        const selected = activeAccounts.find(account => account.id === item.accountId)
        if (!selected) {
          setError('أحد الحسابات المختارة غير متاح')
          return
        }
        if (Number(selected.current_balance || 0) < Number(item.amount)) {
          setError(`رصيد حساب ${selected.name} غير كافٍ`)
          return
        }
      }

      allocations = accountSplits.map(item => ({
        accountId: item.accountId,
        amount: Number(item.amount)
      }))
    } else {
      const selectedAccount = activeAccounts.find(a => a.id === accountId)

      if (!selectedAccount) {
        setError('الحساب المختار غير متاح')
        return
      }

      if (
        kind === 'expense' &&
        Number(selectedAccount.current_balance || 0) < Number(amount)
      ) {
        setError('رصيد الحساب الحالي غير كافٍ لهذا المصروف')
        return
      }
    }

    // التصنيف يُحفظ مع البيان؛ لا يوجد عمود تصنيف مستقل حاليًا
    const fullDescription = `${category} - ${description.trim()}`

    try {
      await onSave({
        kind,
        amount: Number(amount),
        accountId: splitMode ? allocations[0].accountId : accountId,
        allocations,
        partyId: partyId || null,
        date,
        description: fullDescription,
        notes: notes.trim() || null
      })
    } catch (e) {
      setError(e.message || 'تعذر حفظ الحركة')
    }
  }

  return (
    <div className="transaction-modal-backdrop" onMouseDown={e => {
      if (e.target === e.currentTarget && !saving) onClose()
    }}>
      <section className="transaction-modal" dir="rtl">

        <div className="transaction-modal-head">
          <div>
            <span className="eyebrow">HOMIQ FINANCE</span>
            <h2>{initialTransaction ? 'تعديل الحركة المالية' : 'تسجيل حركة مالية'}</h2>
            <p>{initialTransaction ? 'راجع البيانات وعدّل المطلوب ثم احفظ' : 'أدخل بيانات الحركة لمراجعتها وحفظها'}</p>
          </div>

          <button
            type="button"
            className="transaction-close"
            onClick={onClose}
            disabled={saving}
            aria-label="إغلاق"
          >
            <X size={21} />
          </button>
        </div>

        <div className="transaction-kind-options">
          <button
            type="button"
            className={`transaction-kind income ${kind === 'income' ? 'selected' : ''}`}
            onClick={() => setKind('income')}
            disabled={saving}
          >
            <span className="kind-icon">
              <TrendingUp size={25} />
            </span>
            <span>
              <b>فلوس داخلة</b>
              <small>إيراد أو تحصيل</small>
            </span>
            {kind === 'income' && <CheckCircle2 size={19} />}
          </button>

          <button
            type="button"
            className={`transaction-kind expense ${kind === 'expense' ? 'selected' : ''}`}
            onClick={() => setKind('expense')}
            disabled={saving}
          >
            <span className="kind-icon">
              <TrendingDown size={25} />
            </span>
            <span>
              <b>فلوس خارجة</b>
              <small>مصروف أو سداد</small>
            </span>
            {kind === 'expense' && <CheckCircle2 size={19} />}
          </button>
        </div>

        <form className="transaction-form" onSubmit={submit}>

          <div className="form-field">
            <label>تصنيف الحركة *</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              required
              disabled={saving}
            >
              <option value="">اختر التصنيف</option>
              {categories.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>المبلغ بالجنيه *</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="مثال: 15000"
              required
              disabled={saving}
            />
          </div>

          <div className={`form-field ${splitMode ? 'full-field' : ''}`}>
            <div className="account-field-heading">
              <label>{splitMode ? 'توزيع المصروف على الحسابات *' : 'الحساب المالي *'}</label>
              {kind === 'expense' && !initialTransaction && (
                <button
                  type="button"
                  className="split-mode-toggle"
                  onClick={() => splitMode ? setSplitMode(false) : enableSplitMode()}
                  disabled={saving || activeAccounts.length < 2}
                >
                  {splitMode ? 'الرجوع لحساب واحد' : 'تقسيم على أكثر من حساب'}
                </button>
              )}
            </div>

            {!splitMode ? (
              <select
                value={accountId}
                onChange={e => setAccountId(e.target.value)}
                required
                disabled={saving}
              >
                <option value="">اختر الحساب</option>
                {activeAccounts.map(account => (
                  <option key={account.id} value={account.id}>
                    {account.name} — الرصيد: {money(account.current_balance)}
                  </option>
                ))}
              </select>
            ) : (
              <div className="account-splits">
                <div className="split-intro">
                  <span>وزّع إجمالي المصروف على الحسابات، وكل حساب هيتخصم منه المبلغ المحدد.</span>
                  <strong>إجمالي المصروف: {money(amount)}</strong>
                </div>
                {accountSplits.map((item, index) => {
                  const selected = activeAccounts.find(account => account.id === item.accountId)
                  const usedByOthers = accountSplits
                    .filter((_, i) => i !== index)
                    .map(part => part.accountId)
                  return (
                    <div className="account-split-row" key={index}>
                      <div className="form-field">
                        <label>الحساب {index + 1}</label>
                        <select
                          value={item.accountId}
                          onChange={e => updateSplit(index, { accountId: e.target.value })}
                          disabled={saving}
                          required
                        >
                          <option value="">اختر الحساب</option>
                          {activeAccounts.map(account => (
                            <option
                              key={account.id}
                              value={account.id}
                              disabled={usedByOthers.includes(account.id)}
                            >
                              {account.name} — الرصيد: {money(account.current_balance)}
                            </option>
                          ))}
                        </select>
                        {selected && <small className="field-hint">الرصيد المتاح: {money(selected.current_balance)}</small>}
                      </div>
                      <div className="form-field split-amount-field">
                        <label>المبلغ من الحساب</label>
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={item.amount}
                          onChange={e => updateSplit(index, { amount: e.target.value })}
                          placeholder="0.00"
                          disabled={saving}
                          required
                        />
                      </div>
                      {accountSplits.length > 2 && (
                        <button
                          type="button"
                          className="remove-split-btn"
                          onClick={() => removeSplitRow(index)}
                          disabled={saving}
                          aria-label="حذف الحساب من التوزيع"
                          title="حذف الحساب"
                        >
                          <X size={17} />
                        </button>
                      )}
                    </div>
                  )
                })}
                <div className="split-footer">
                  <button
                    type="button"
                    className="add-split-btn"
                    onClick={addSplitRow}
                    disabled={saving || accountSplits.length >= activeAccounts.length || activeAccounts.every(account => accountSplits.some(item => item.accountId === account.id))}
                  >
                    <Plus size={16} /> إضافة حساب
                  </button>
                  <div className={`split-remaining ${Math.abs(remainingAmount) < 0.005 ? 'complete' : ''}`}>
                    <span>المتبقي للتوزيع</span>
                    <strong>{money(remainingAmount)}</strong>
                  </div>
                </div>
              </div>
            )}

            {!activeAccounts.length && (
              <small className="field-hint error-text">
                لا توجد حسابات مالية نشطة
              </small>
            )}
          </div>

          <div className="form-field">
            <label>التاريخ *</label>
            <div className="input-with-icon">
              <CalendarDays size={17} />
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                required
                disabled={saving}
              />
            </div>
          </div>

          <div className="form-field">
            <label>الطرف المرتبط (اختياري)</label>
            <select
              value={partyId}
              onChange={e => setPartyId(e.target.value)}
              disabled={saving}
            >
              <option value="">بدون طرف مرتبط</option>
              {parties.map(party => (
                <option key={party.id} value={party.id}>
                  {party.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>البيان *</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="اكتب تفاصيل الحركة..."
              required
              disabled={saving}
            />
          </div>

          <div className="form-field full-field">
            <label>ملاحظات إضافية</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="أي تفاصيل إضافية (اختياري)"
              rows={3}
              disabled={saving}
            />
          </div>

          {error && (
            <div className="alert error transaction-error">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          <div className="transaction-form-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={onClose}
              disabled={saving}
            >
              إلغاء
            </button>

            <button
              type="submit"
              className={`save-transaction-btn ${kind}`}
              disabled={saving || !activeAccounts.length}
            >
              {saving ? (
                <>
                  <RefreshCw size={17} className="spinning" />
                  جاري الحفظ...
                </>
              ) : (
                <>
                  <Save size={17} />
                  {initialTransaction ? 'حفظ التعديلات' : 'حفظ الحركة'}
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

// =====================================
// MAIN APP
// =====================================

function App() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)

  const [active, setActive] = useState('dashboard')
  const [mobileMenu, setMobileMenu] = useState(false)

  const [accounts, setAccounts] = useState([])
  const [parties, setParties] = useState([])
  const [transactions, setTransactions] = useState([])
  const [obligations, setObligations] = useState([])
  const [deposits, setDeposits] = useState([])
  const [transfers, setTransfers] = useState([])

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [savingTransaction, setSavingTransaction] = useState(false)
  const [transactionModal, setTransactionModal] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [partyModal, setPartyModal] = useState(false)
  const [advanceModal, setAdvanceModal] = useState(null)
  const [advances, setAdvances] = useState([])
  const [employees, setEmployees] = useState([])
  const [penalties, setPenalties] = useState([])
  const [salaryPayments, setSalaryPayments] = useState([])
  const [salaryModal, setSalaryModal] = useState(null)
  const [advanceMonth, setAdvanceMonth] = useState(today().slice(0, 7))
  const [accountModal, setAccountModal] = useState(null)
  const [transferModal, setTransferModal] = useState(false)
  const [employeeModal, setEmployeeModal] = useState(false)
  const [penaltyModal, setPenaltyModal] = useState(null)
  const [reportMonth, setReportMonth] = useState(today().slice(0, 7))
  const isAwad = session?.user?.id === 'b184574a-52ee-49f4-8426-2de536c75c48'
  const [notice, setNotice] = useState('')
  const [noticeType, setNoticeType] = useState('error')
  const [search, setSearch] = useState('')

  // ===================================
  // AUTH SESSION
  // ===================================

  useEffect(() => {
    if (!supabase) {
      setChecking(false)
      return
    }

    let mounted = true
    let finished = false

    const finish = () => {
      if (finished) return
      finished = true
      clearTimeout(timeout)
    }

    const timeout = setTimeout(() => {
      if (!mounted || finished) return
      finished = true
      setChecking(false)
      setNotice('انتهت مهلة التحقق من الجلسة. حاول تحديث الصفحة.')
    }, 12000)

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        if (!mounted) return
        finish()
        setSession(newSession)
        setChecking(false)
        setNotice('')
      }
    )

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!mounted || finished) return
        if (error) throw error

        finish()
        setSession(data.session)
        setChecking(false)
        setNotice('')
      })
      .catch(error => {
        if (!mounted || finished) return
        finish()
        setChecking(false)
        setNotice(error.message || 'تعذر الاتصال بخدمة تسجيل الدخول')
      })

    return () => {
      mounted = false
      clearTimeout(timeout)
      listener.subscription.unsubscribe()
    }
  }, [])

  // ===================================
  // LOAD DATA
  // ===================================

  useEffect(() => {
    if (session) loadAll()
  }, [session])

  async function loadAll() {
    if (!supabase || !session) return

    setLoading(true)
    setNotice('')

    try {
      const results = await Promise.all([
        supabase
          .from('profiles')
          .select('full_name, role, is_active')
          .eq('id', session.user.id)
          .maybeSingle(),

        supabase
          .from('financial_accounts')
          .select('*')
          .order('created_at'),

        supabase
          .from('parties')
          .select('*')
          .order('created_at', { ascending: false }),

        fetchAllTransactions(supabase),

        supabase
          .from('obligations')
          .select('*')
          .order('due_date', { ascending: true }),

        supabase
          .from('deposits')
          .select('*')
          .order('deposit_date', { ascending: false }),

        supabase
          .from('account_transfers')
          .select('*')
          .order('transfer_date', { ascending: false }),

        supabase
          .from('employee_advances')
          .select('*')
          .order('advance_date', { ascending: false }),

        supabase
          .from('employees')
          .select('*')
          .order('full_name'),

        supabase
          .from('employee_penalties')
          .select('*')
          .order('penalty_date', { ascending: false }),

        supabase
          .from('employee_salary_payments')
          .select('*')
          .order('payment_date', { ascending: false })
      ])

      const names = [
        'الملف الشخصي',
        'الحسابات المالية',
        'الأطراف',
        'الحركات المالية',
        'المستحقات',
        'العربون',
        'التحويلات',
        'سلف الموظفين',
        'الموظفون',
        'جزاءات الموظفين',
        'تسديدات الرواتب'
      ]

      results.forEach((result, index) => {
        if (result.error) {
          throw new Error(`${names[index]}: ${result.error.message}`)
        }
      })

      const [p, a, pa, t, o, d, tr, adv, emp, pen, salaryPay] = results

      if (!p.data?.is_active) {
        throw new Error('هذا المستخدم غير مفعل على النظام. راجع مسؤول النظام.')
      }

      setProfile(p.data)
      setAccounts(a.data || [])
      setParties(pa.data || [])
      setTransactions(t.data || [])
      setObligations(o.data || [])
      setDeposits(d.data || [])
      setTransfers(tr.data || [])
      setAdvances(adv.data || [])
      setEmployees(emp.data || [])
      setPenalties(pen.data || [])
      setSalaryPayments(salaryPay.data || [])
      return true

    } catch (e) {
      setNotice(e.message || 'حدث خطأ أثناء تحميل البيانات')
      setNoticeType('error')
      return false
    } finally {
      setLoading(false)
      setChecking(false)
    }
  }

  // ===================================
  // SAVE FINANCIAL TRANSACTION
  // ===================================

  async function saveTransaction(formData) {
    if (!supabase || !session) {
      throw new Error('الجلسة غير متاحة. سجل الدخول مرة أخرى.')
    }

    if (savingTransaction) return

    setSavingTransaction(true)
    setNotice('')

    try {
      const rpcName = formData.kind === 'expense' && formData.allocations?.length > 1
        ? 'record_split_expense_transaction'
        : 'record_financial_transaction'

      const rpcArgs = rpcName === 'record_split_expense_transaction'
        ? {
            p_amount: formData.amount,
            p_allocations: formData.allocations.map(item => ({
              account_id: item.accountId,
              amount: item.amount
            })),
            p_description: formData.description,
            p_transaction_date: formData.date,
            p_party_id: formData.partyId,
            p_notes: formData.notes
          }
        : {
            p_kind: formData.kind,
            p_amount: formData.amount,
            p_account_id: formData.accountId,
            p_description: formData.description,
            p_transaction_date: formData.date,
            p_party_id: formData.partyId,
            p_notes: formData.notes
          }

      const { data, error } = await supabase.rpc(rpcName, rpcArgs)

      if (error) throw error

      // إعادة تحميل الأرصدة والحركات من قاعدة البيانات
      const refreshed = await loadAll()

      setTransactionModal(false)
      if (refreshed) {
        setNotice(`تم حفظ الحركة بنجاح. رقم الحركة: ${String(data).slice(0, 8)}`)
        setNoticeType('success')
      }

    } catch (e) {
      throw new Error(e.message || 'حدث خطأ أثناء حفظ الحركة')
    } finally {
      setSavingTransaction(false)
    }
  }

  async function updateTransaction(formData) {
    if (!isAwad) throw new Error('التعديل متاح لعوض فقط')
    setSavingTransaction(true)
    setNotice('')
    try {
      const { error } = await supabase.rpc('update_financial_transaction', {
        p_transaction_id: editingTransaction.id,
        p_kind: formData.kind,
        p_amount: formData.amount,
        p_account_id: formData.accountId,
        p_description: formData.description,
        p_transaction_date: formData.date,
        p_party_id: formData.partyId,
        p_notes: formData.notes
      })
      if (error) throw error
      setTransactionModal(false)
      setEditingTransaction(null)
      const refreshed = await loadAll()
      if (refreshed) { setNotice('تم تعديل الحركة وتحديث الأرصدة بنجاح'); setNoticeType('success') }
    } catch (e) {
      throw new Error(e.message || 'تعذر تعديل الحركة')
    } finally {
      setSavingTransaction(false)
    }
  }

  async function deleteTransaction(transaction) {
    if (!isAwad) return
    const confirmed = window.confirm(`هل أنت متأكد من حذف الحركة ${transaction.reference_no || transaction.id.slice(0, 8)}؟\nسيتم تصحيح رصيد الحساب وتسجيل العملية في سجل المراجعة.`)
    if (!confirmed) return
    try {
      const { error } = await supabase.rpc('delete_financial_transaction', {
        p_transaction_id: transaction.id
      })
      if (error) throw error
      const refreshed = await loadAll()
      if (refreshed) { setNotice('تم حذف الحركة وتصحيح رصيد الحساب'); setNoticeType('success') }
    } catch (e) {
      setNotice(e.message || 'تعذر حذف الحركة')
      setNoticeType('error')
    }
  }

  async function saveParty(data) {
    const { error } = await supabase.from('parties').insert({
      name: data.name.trim(), party_type: data.party_type,
      phone: data.phone.trim() || null, email: data.email.trim() || null,
      notes: data.notes.trim() || null, is_active: true
    })
    if (error) throw error
    setPartyModal(false)
    const refreshed = await loadAll()
    if (refreshed) { setNotice('تمت إضافة الطرف بنجاح'); setNoticeType('success') }
  }

  async function saveAccount(data) {
    const { error } = await supabase.rpc('create_financial_account', {
      p_name: data.name.trim(), p_account_type: data.accountType,
      p_owner_id: data.ownerId || null, p_opening_balance: Number(data.openingBalance || 0)
    })
    if (error) throw error
    setAccountModal(null)
    const refreshed = await loadAll()
    if (refreshed) { setNotice('تم إنشاء الحساب المالي بنجاح'); setNoticeType('success') }
  }

  async function adjustAccount(data) {
    const { error } = await supabase.rpc('adjust_financial_account_balance', {
      p_account_id: data.accountId, p_adjustment_type: data.type,
      p_amount: Number(data.amount), p_reason: data.reason.trim(),
      p_adjustment_date: data.date, p_notes: data.notes || null
    })
    if (error) throw error
    setAccountModal(null)
    const refreshed = await loadAll()
    if (refreshed) { setNotice('تم تعديل رصيد الحساب وتسجيل التسوية'); setNoticeType('success') }
  }

  async function saveTransfer(data) {
    const { error } = await supabase.rpc('create_account_transfer', {
      p_from_account_id: data.fromAccountId, p_to_account_id: data.toAccountId,
      p_amount: Number(data.amount), p_transfer_date: data.date,
      p_description: data.description.trim(), p_notes: data.notes || null
    })
    if (error) throw error
    setTransferModal(false)
    const refreshed = await loadAll()
    if (refreshed) { setNotice('تم تسجيل التحويل وتحديث أرصدة الحسابات'); setNoticeType('success') }
  }

  async function saveEmployee(data) {
    const { error } = await supabase.rpc('create_employee', {
      p_full_name: data.name.trim(), p_phone: data.phone.trim() || null,
      p_base_salary: Number(data.baseSalary || 0)
    })
    if (error) throw error
    setEmployeeModal(false)
    const refreshed = await loadAll()
    if (refreshed) { setNotice('تم إضافة الموظف بنجاح'); setNoticeType('success') }
  }

  async function savePenalty(data) {
    const { error } = await supabase.from('employee_penalties').insert({
      employee_id: data.employeeId, amount: Number(data.amount),
      penalty_date: data.date, month_key: `${data.date.slice(0, 7)}-01`, reason: data.reason.trim(), notes: data.notes || null, created_by: session.user.id
    })
    if (error) throw error
    setPenaltyModal(null)
    const refreshed = await loadAll()
    if (refreshed) { setNotice('تم تسجيل الجزاء وخصمه من صافي مستحق الموظف'); setNoticeType('success') }
  }

  async function saveAdvance(data) {
    const { error } = await supabase.rpc('create_employee_advance', {
      p_employee_id: data.employeeId, p_amount: Number(data.amount),
      p_account_id: data.accountId, p_date: data.date,
      p_description: data.description, p_notes: data.notes || null
    })
    if (error) throw error
    setAdvanceModal(null)
    if (data.date) setAdvanceMonth(data.date.slice(0, 7))
    const refreshed = await loadAll()
    if (refreshed) { setNotice('تم تسجيل السلفة وتحديث رصيد الحساب'); setNoticeType('success') }
  }

  async function payAdvance(data) {
    const { error } = await supabase.rpc('pay_employee_advance', {
      p_advance_id: advanceModal.advance.id, p_amount: Number(data.amount),
      p_account_id: data.accountId, p_date: data.date, p_notes: data.notes || null
    })
    if (error) throw error
    setAdvanceModal(null)
    const refreshed = await loadAll()
    if (refreshed) { setNotice('تم تسجيل سداد السلفة وتحديث الرصيد'); setNoticeType('success') }
  }

  async function paySalary(data) {
    const { error } = await supabase.rpc('pay_employee_salary', {
      p_employee_id: salaryModal.employee.id,
      p_account_id: data.accountId,
      p_month: `${reportMonth}-01`,
      p_payment_date: data.date,
      p_notes: data.notes || null
    })
    if (error) throw error
    setSalaryModal(null)
    const refreshed = await loadAll()
    if (refreshed) {
      setNotice(`تم تسديد راتب ${salaryModal.employee.full_name} عن شهر ${reportMonth}`)
      setNoticeType('success')
    }
  }

  // ===================================
  // LOGOUT
  // ===================================

  async function logout() {
    if (!supabase) return

    const { error } = await supabase.auth.signOut()

    if (error) {
      setNotice(error.message || 'تعذر تسجيل الخروج')
      setNoticeType('error')
      return
    }

    setSession(null)
    setProfile(null)

    setAccounts([])
    setParties([])
    setTransactions([])
    setObligations([])
    setDeposits([])
    setTransfers([])
    setAdvances([])
    setEmployees([])
    setPenalties([])
    setSalaryPayments([])

    setMobileMenu(false)
    setTransactionModal(false)
  }

  // ===================================
  // CALCULATIONS
  // ===================================

  const totalBalance = useMemo(
    () =>
      accounts.reduce(
        (sum, account) => sum + Number(account.current_balance || 0),
        0
      ),
    [accounts]
  )

  const pendingReceivable = obligations
    .filter(x => x.obligation_type === 'receivable' && !['paid', 'cancelled'].includes(x.status))
    .reduce((sum, x) => sum + Math.max(0, Number(x.amount || 0) - Number(x.paid_amount || 0)), 0)

  const pendingPayable = obligations
    .filter(x => x.obligation_type === 'payable' && !['paid', 'cancelled'].includes(x.status))
    .reduce((sum, x) => sum + Math.max(0, Number(x.amount || 0) - Number(x.paid_amount || 0)), 0)

  const partyNames = useMemo(
    () => Object.fromEntries(parties.map(p => [p.id, p.name])),
    [parties]
  )

  const accountNames = useMemo(
    () => Object.fromEntries(accounts.map(a => [a.id, a.name])),
    [accounts]
  )

  const filteredParties = parties.filter(p =>
    (p.name || '').toLowerCase().includes(search.toLowerCase())
  )

  const filteredAccounts = accounts.filter(a =>
    (a.name || '').toLowerCase().includes(search.toLowerCase())
  )

  const employeeNames = useMemo(() => Object.fromEntries(employees.map(e => [e.id, e.full_name])), [employees])
  const selectedMonthTransactions = transactions.filter(t => (t.transaction_date || '').slice(0, 7) === reportMonth)
  const monthIncome = selectedMonthTransactions.filter(t => t.kind === 'income').reduce((sum, t) => sum + Number(t.amount || 0), 0)
  const monthExpense = selectedMonthTransactions.filter(t => t.kind === 'expense').reduce((sum, t) => sum + Number(t.amount || 0), 0)
  const monthPenalties = penalties.filter(p => (p.month_key || '').slice(0, 7) === reportMonth).reduce((sum, p) => sum + Number(p.amount || 0), 0)
  const salaryPaymentMap = Object.fromEntries(
    salaryPayments.map(payment => [`${payment.employee_id}_${(payment.month_key || '').slice(0, 7)}`, payment])
  )
  const payrollRows = employees.map(e => {
    const deductions = penalties.filter(p => p.employee_id === e.id && (p.month_key || '').slice(0, 7) === reportMonth).reduce((sum, p) => sum + Number(p.amount || 0), 0)
    const payment = salaryPaymentMap[`${e.id}_${reportMonth}`] || null
    return { ...e, deductions, netSalary: Math.max(0, Number(e.base_salary || 0) - deductions), salaryPayment: payment }
  })
  const monthPayroll = payrollRows.reduce((sum, e) => sum + e.netSalary, 0)
  const monthPaidPayroll = payrollRows.reduce((sum, e) => sum + Number(e.salaryPayment?.amount || 0), 0)
  const fixedMonthlyTotal = FIXED_MONTHLY_COSTS.reduce((sum, x) => sum + x.amount, 0)
  const monthlyNetAfterCommitments = monthIncome - monthExpense - fixedMonthlyTotal
  const monthAdvances = advances.filter(a => (a.advance_date || '').slice(0, 7) === advanceMonth)
  const title = nav.find(x => x.id === active)?.label || 'الرئيسية'

  function changePage(id) {
    setActive(id)
    setSearch('')
    setMobileMenu(false)
  }

  // ===================================
  // CONNECTION CHECK
  // ===================================

  if (connectionProblem) {
    return (
      <div className="center-page">
        <div className="notice-card">
          <AlertCircle />
          <h2>إعداد الاتصال يحتاج مراجعة</h2>
          <p>{connectionProblem}</p>
          <small>راجع متغيرات الاتصال في Cloudflare ثم أعد النشر.</small>
        </div>
      </div>
    )
  }

  // ===================================
  // SESSION CHECK
  // ===================================

  if (checking) {
    return (
      <div className="center-page">
        <div className="loader" />
        جاري التحقق من الجلسة...
      </div>
    )
  }

  if (!session) {
    return (
      <>
        {notice && (
          <div className="auth-notice">
            <AlertCircle size={18} />
            {notice}
          </div>
        )}
        <Login onLogin={setSession} />
      </>
    )
  }

  // ===================================
  // MAIN LAYOUT
  // ===================================

  return (
    <div className="app-shell">

      {mobileMenu && (
        <button
          className="mobile-overlay"
          aria-label="إغلاق القائمة"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenu ? 'mobile-open' : ''}`}>
        <div className="side-brand">
          <div className="brand-mini">HQ</div>

          <div>
            <b>HomiQ <em>Finance</em></b>
            <small>FINANCIAL CONTROL</small>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="إغلاق القائمة"
          >
            <X size={21} />
          </button>
        </div>

        <div className="side-label">القائمة الرئيسية</div>

        <nav>
          {nav.map(item => (
            <button
              key={item.id}
              className={active === item.id ? 'nav-item active' : 'nav-item'}
              onClick={() => changePage(item.id)}
            >
              <item.icon size={19} />
              <span>{item.label}</span>
              <ChevronLeft className="nav-arrow" size={15} />
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="user-chip">
            <div className="avatar">
              {(profile?.full_name || 'H').slice(0, 1)}
            </div>

            <div>
              <b>{profile?.full_name || session.user.email}</b>
              <small>{profile?.role || 'User'}</small>
            </div>
          </div>

          <button className="logout" onClick={logout}>
            <LogOut size={17} />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
          <div className="topbar-title">
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenu(true)}
              aria-label="فتح القائمة"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="eyebrow">HOMIQ FINANCE / WORKSPACE</p>
              <h2>{title}</h2>
            </div>
          </div>

          <div className="top-actions">
            <span className="live-dot">متصل</span>

            <button
              className="icon-btn"
              onClick={loadAll}
              disabled={loading}
              title="تحديث البيانات"
              aria-label="تحديث البيانات"
            >
              <RefreshCw
                size={18}
                className={loading ? 'spinning' : ''}
              />
            </button>
          </div>
        </header>

        {notice && (
          <div className={`alert ${noticeType} page-alert`}>
            {noticeType === 'success'
              ? <CheckCircle2 size={18} />
              : <AlertCircle size={18} />}
            <span>{notice}</span>
            <button
              type="button"
              className="notice-close"
              onClick={() => setNotice('')}
              aria-label="إغلاق التنبيه"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {loading && (
          <div className="loading-line">جاري تحديث البيانات...</div>
        )}

        {active === 'dashboard' && (
          <Dashboard
            accounts={accounts}
            parties={parties}
            transactions={transactions}
            totalBalance={totalBalance}
            receivable={pendingReceivable}
            payable={pendingPayable}
            partyNames={partyNames}
          />
        )}

        {active === 'accounts' && (
          <section className="panel">
            <PanelHead
              title="الحسابات المالية"
              subtitle="الخزنة والبنوك والمحافظ والعهد"
              count={accounts.length}
            />

            <div className="panel-toolbar"><button className="primary" onClick={() => setAccountModal({ mode: 'create' })}><Plus size={17} /> إضافة حساب مالي</button></div>
            <SearchBox value={search} onChange={setSearch} />

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>اسم الحساب</th>
                    <th>النوع</th>
                    <th>الرصيد الافتتاحي</th>
                    <th>الرصيد الحالي</th>
                    <th>إجراء</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAccounts.map(a => (
                    <tr key={a.id}>
                      <td className="strong">{a.name}</td>
                      <td>{accountType(a.account_type)}</td>
                      <td>{money(a.opening_balance)}</td>
                      <td className="gold-text">{money(a.current_balance)}</td>
                      <td><button className="action-btn edit" title="تسوية / تعديل الرصيد" onClick={() => setAccountModal({ mode: 'adjust', account: a })}><Pencil size={15} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!filteredAccounts.length && <Empty text="لا توجد حسابات مالية" />}
            </div>
          </section>
        )}

        {active === 'parties' && (
          <section className="panel">
            <PanelHead
              title="دليل الأطراف"
              subtitle="العملاء والموردون والملاك والتجار والأطراف الأخرى"
              count={filteredParties.length}
            />
            <div className="panel-toolbar"><button className="primary" onClick={() => setPartyModal(true)}><UserPlus size={17} /> إضافة طرف جديد</button></div>

            <SearchBox value={search} onChange={setSearch} />

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>الاسم</th>
                    <th>التصنيف</th>
                    <th>الهاتف</th>
                    <th>ملاحظات</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredParties.map(p => (
                    <tr key={p.id}>
                      <td className="strong">{p.name}</td>
                      <td>{partyType(p.party_type)}</td>
                      <td>{p.phone || '—'}</td>
                      <td>{p.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!filteredParties.length && <Empty text="لا توجد أطراف مسجلة" />}
            </div>
          </section>
        )}

        {active === 'employees' && (
          <section className="panel">
            <PanelHead title="الموظفون والرواتب" subtitle={`إجمالي الرواتب الأساسية ${money(employees.reduce((sum, e) => sum + Number(e.base_salary || 0), 0))}`} count={employees.length} />
            <div className="panel-toolbar">
              <button className="primary" onClick={() => setEmployeeModal(true)}><UserPlus size={17} /> إضافة موظف</button>
              <div className="report-controls"><label>شهر الرواتب</label><input type="month" value={reportMonth} onChange={e => setReportMonth(e.target.value)} /></div>
            </div>
            <div className="table-wrap"><table><thead><tr><th>الموظف</th><th>الراتب الأساسي</th><th>جزاءات الشهر</th><th>صافي المستحق</th><th>حالة الراتب</th><th>الإجراءات</th></tr></thead><tbody>
              {payrollRows.map(e => <tr key={e.id}>
                <td className="strong">{e.full_name}</td><td>{money(e.base_salary)}</td>
                <td className="negative-amount">{money(e.deductions)}</td>
                <td className="positive-amount">{money(e.netSalary)}</td>
                <td><span className="status">{e.salaryPayment ? `تم التسديد ${e.salaryPayment.payment_date || ''}` : 'لم يتم التسديد'}</span></td>
                <td><div className="row-actions">
                  <button type="button" className="secondary-btn" title={e.salaryPayment ? 'تم تسديد راتب هذا الشهر' : 'تسديد راتب الشهر'} disabled={Boolean(e.salaryPayment) || e.netSalary <= 0} onClick={() => setSalaryModal({ employee: e })}><CircleDollarSign size={16} /> {e.salaryPayment ? 'تم التسديد' : 'تسديد الراتب'}</button>
                  <button className="action-btn edit" title="تسجيل جزاء / خصم" onClick={() => setPenaltyModal({ employee: e })}><BadgeDollarSign size={16} /></button>
                </div></td>
              </tr>)}
            </tbody></table>{!employees.length && <Empty text="لا يوجد موظفون. أضف أول موظف لبدء متابعة الرواتب." />}</div>
            <div className="summary-strip">
              <div><span>إجمالي الرواتب الأساسية</span><b>{money(employees.reduce((sum, e) => sum + Number(e.base_salary || 0), 0))}</b></div>
              <div><span>إجمالي جزاءات الشهر</span><b className="negative-amount">{money(monthPenalties)}</b></div>
              <div><span>صافي الرواتب المستحقة</span><b className="positive-amount">{money(monthPayroll)}</b></div>
              <div><span>الرواتب المسددة</span><b className="positive-amount">{money(monthPaidPayroll)}</b></div>
            </div>
            <p className="field-hint">تسديد الراتب مستقل عن العمولات. العمولات تُسجل كحركة مالية عادية من زر «تسجيل حركة»، ويمكن ربطها بالموظف من الطرف المرتبط.</p>
          </section>
        )}

        {active === 'monthly' && (
          <section className="panel">
            <PanelHead title="التقرير المالي الشهري" subtitle="ملخص الإيرادات والمصروفات والرواتب والالتزامات الثابتة" count={selectedMonthTransactions.length} />
            <div className="panel-toolbar"><button className="primary" type="button" onClick={() => window.print()}><FileText size={17} /> طباعة / حفظ التقرير PDF</button></div>
            <div className="report-controls"><label>الشهر محل التقرير</label><input type="month" value={reportMonth} onChange={e => setReportMonth(e.target.value)} /></div>
            <div className="report-stats"><div><span>إجمالي الإيرادات</span><b className="positive-amount">{money(monthIncome)}</b></div><div><span>إجمالي المصروفات المسجلة</span><b className="negative-amount">{money(monthExpense)}</b></div><div><span>صافي الحركة</span><b>{money(monthIncome - monthExpense)}</b></div><div><span>الرواتب بعد الجزاءات</span><b>{money(monthPayroll)}</b></div><div><span>الصافي بعد المصروفات والالتزامات الثابتة</span><b className={monthlyNetAfterCommitments >= 0 ? 'positive-amount' : 'negative-amount'}>{money(monthlyNetAfterCommitments)}</b></div></div>
            <h4 className="subsection-title">الالتزامات الشهرية الثابتة — تستحق بحد أقصى يوم 5</h4>
            <div className="table-wrap"><table><thead><tr><th>الالتزام</th><th>القيمة الشهرية</th><th>موعد الاستحقاق</th></tr></thead><tbody>{FIXED_MONTHLY_COSTS.map(item => <tr key={item.name}><td>{item.name}</td><td>{money(item.amount)}</td><td>يوم 5 من كل شهر</td></tr>)}</tbody><tfoot><tr><th>الإجمالي</th><th>{money(fixedMonthlyTotal)}</th><th>—</th></tr></tfoot></table></div>
            <h4 className="subsection-title">كشف الرواتب والجزاءات والتسديد</h4><div className="table-wrap"><table><thead><tr><th>الموظف</th><th>الراتب الأساسي</th><th>الجزاءات</th><th>صافي المستحق</th><th>المسدد</th><th>الحالة</th></tr></thead><tbody>{payrollRows.map(e => <tr key={e.id}><td>{e.full_name}</td><td>{money(e.base_salary)}</td><td className="negative-amount">{money(e.deductions)}</td><td className="positive-amount">{money(e.netSalary)}</td><td>{money(e.salaryPayment?.amount || 0)}</td><td>{e.salaryPayment ? 'تم التسديد' : 'غير مسدد'}</td></tr>)}</tbody><tfoot><tr><th>الإجمالي</th><th>{money(employees.reduce((sum, e) => sum + Number(e.base_salary || 0), 0))}</th><th>{money(monthPenalties)}</th><th>{money(monthPayroll)}</th><th>{money(monthPaidPayroll)}</th><th>—</th></tr></tfoot></table></div><h4 className="subsection-title">تفاصيل الحركات خلال الشهر</h4>
            <div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>النوع</th><th>البيان</th><th>المبلغ</th></tr></thead><tbody>{selectedMonthTransactions.map(t => <tr key={t.id}><td>{t.transaction_date}</td><td>{transactionKind(t.kind)}</td><td>{t.description || '—'}</td><td className={t.kind === 'income' ? 'positive-amount' : 'negative-amount'}>{money(t.amount)}</td></tr>)}</tbody></table>{!selectedMonthTransactions.length && <Empty text="لا توجد حركات مسجلة في الشهر المحدد" />}</div>
          </section>
        )}

        {active === 'transactions' && (
          <section className="panel">
            <PanelHead
              title="الحركات المالية"
              subtitle="سجل القيود والحركات المعتمدة"
              count={transactions.length}
            />

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th>رقم الحركة</th>
                    <th>النوع</th>
                    <th>الطرف</th>
                    <th>المبلغ</th>
                    <th>الحالة</th>
                    {isAwad && <th>الإجراءات</th>}
                  </tr>
                </thead>

                <tbody>
                  {transactions.map(t => (
                    <tr key={t.id}>
                      <td>{t.transaction_date || '—'}</td>
                      <td>{t.reference_no || '—'}</td>
                      <td>{transactionKind(t.kind)}</td>
                      <td>{partyNames[t.party_id] || '—'}</td>
                      <td className={t.kind === 'income' ? 'positive-amount' : 'negative-amount'}>{money(t.amount)}</td>
                      <td><span className="status">{t.status || '—'}</span></td>
                      {isAwad && <td><div className="row-actions"><button className="action-btn edit" title={t.is_split_expense ? 'المصروف موزع على أكثر من حساب ولا يمكن تعديله من شاشة التعديل الحالية' : 'تعديل'} disabled={Boolean(t.is_split_expense)} onClick={() => { if (!t.is_split_expense) { setEditingTransaction(t); setTransactionModal(true) } }}><Pencil size={15} /></button><button className="action-btn delete" title={t.is_split_expense ? 'المصروف موزع على أكثر من حساب ولا يمكن حذفه من وظيفة الحذف الحالية' : 'حذف'} disabled={Boolean(t.is_split_expense)} onClick={() => { if (!t.is_split_expense) deleteTransaction(t) }}><Trash2 size={15} /></button></div></td>}
                    </tr>
                  ))}
                </tbody>
              </table>

              {!transactions.length && <Empty text="لا توجد حركات مالية مسجلة" />}
            </div>
          </section>
        )}

        {active === 'expenses' && (
          <section className="panel">
            <PanelHead title="المصروفات" subtitle="المصروفات التشغيلية المسجلة فقط، مع استبعاد سلف الموظفين" count={transactions.filter(t => t.kind === 'expense' && !String(t.description || '').startsWith('سلفة موظف - ')).length} />
            <div className="summary-strip"><div><span>عدد المصروفات</span><b>{transactions.filter(t => t.kind === 'expense' && !String(t.description || '').startsWith('سلفة موظف - ')).length}</b></div><div><span>إجمالي المصروفات</span><b className="negative-amount">{money(transactions.filter(t => t.kind === 'expense' && !String(t.description || '').startsWith('سلفة موظف - ')).reduce((sum, t) => sum + Number(t.amount || 0), 0))}</b></div></div>
            <div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>رقم الحركة</th><th>البيان</th><th>الطرف</th><th>الحساب</th><th>المبلغ</th></tr></thead><tbody>
              {transactions.filter(t => t.kind === 'expense' && !String(t.description || '').startsWith('سلفة موظف - ')).map(t => <tr key={t.id}><td>{t.transaction_date}</td><td>{t.reference_no || '—'}</td><td>{t.description || '—'}</td><td>{partyNames[t.party_id] || '—'}</td><td>{accountNames[t.account_id] || '—'}</td><td className="gold-text">{money(t.amount)}</td></tr>)}
            </tbody></table></div>
          </section>
        )}

        {active === 'advances' && (
          <section className="panel">
            <PanelHead title="سلف الموظفين" subtitle="كل شهر مستقل في العرض والإجماليات؛ السلف القديمة لا تُضم إلى سلف الشهر المحدد" count={monthAdvances.length} />
            <div className="panel-toolbar">
              <button className="primary" onClick={() => setAdvanceModal({ mode: 'create' })} disabled={!parties.some(p => p.party_type === 'employee')}><Plus size={17} /> صرف سلفة جديدة</button>
              <div className="report-controls"><label>شهر السلف</label><input type="month" value={advanceMonth} onChange={e => setAdvanceMonth(e.target.value)} /></div>
            </div>
            <div className="summary-strip">
              <div><span>سلف الشهر</span><b>{money(monthAdvances.reduce((sum, a) => sum + Number(a.original_amount || 0), 0))}</b></div>
              <div><span>المسدد من سلف الشهر</span><b className="positive-amount">{money(monthAdvances.reduce((sum, a) => sum + Number(a.paid_amount || 0), 0))}</b></div>
              <div><span>المتبقي من سلف الشهر</span><b className="negative-amount">{money(monthAdvances.reduce((sum, a) => sum + Number(a.original_amount || 0) - Number(a.paid_amount || 0), 0))}</b></div>
            </div>
            <div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>الموظف</th><th>البيان</th><th>قيمة السلفة</th><th>المسدد</th><th>المتبقي</th><th>الحالة</th><th>إجراء</th></tr></thead><tbody>
              {monthAdvances.map(a => <tr key={a.id}><td>{a.advance_date}</td><td>{partyNames[a.employee_id] || '—'}</td><td>{a.description}</td><td>{money(a.original_amount)}</td><td>{money(a.paid_amount)}</td><td className="gold-text">{money(Number(a.original_amount) - Number(a.paid_amount))}</td><td><span className="status">{a.status === 'settled' ? 'مسددة' : a.status === 'partial' ? 'مسدد جزئياً' : 'مفتوحة'}</span></td><td>{a.status !== 'settled' && <button className="action-btn edit" title="تسجيل سداد" onClick={() => setAdvanceModal({ mode: 'pay', advance: a })}><HandCoins size={16} /></button>}</td></tr>)}
            </tbody></table>{!monthAdvances.length && <Empty text={`لا توجد سلف مسجلة في ${advanceMonth}`} />}</div>
          </section>
        )}

        {active === 'obligations' && (
          <section className="panel">
            <PanelHead
              title="المستحقات"
              subtitle="مبالغ مستحقة لنا أو علينا"
              count={obligations.length}
            />

            <DataTable
              rows={obligations}
              columns={['description', 'obligation_type', 'amount', 'due_date', 'status']}
              labels={['البيان', 'الاتجاه', 'المبلغ', 'تاريخ الاستحقاق', 'الحالة']}
            />
          </section>
        )}

        {active === 'deposits' && (
          <section className="panel">
            <PanelHead
              title="سجل العربون"
              subtitle="العربون التزام مستقل ولا يُسجل إيرادًا تلقائيًا"
              count={deposits.length}
            />

            <DataTable
              rows={deposits}
              columns={['description', 'amount', 'deposit_date', 'status']}
              labels={['البيان', 'المبلغ', 'التاريخ', 'الحالة']}
            />
          </section>
        )}

        {active === 'transfers' && (
          <section className="panel">
            <PanelHead
              title="التحويلات بين الحسابات"
              subtitle="حركة نقدية بين حسابات الشركة"
              count={transfers.length}
            />
            <div className="panel-toolbar"><button className="primary" onClick={() => setTransferModal(true)} disabled={accounts.filter(a => a.is_active !== false).length < 2}><ArrowLeftRight size={17} /> تحويل بين حسابين</button></div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>التاريخ</th>
                    <th>من حساب</th>
                    <th>إلى حساب</th>
                    <th>المبلغ</th>
                    <th>البيان</th>
                  </tr>
                </thead>

                <tbody>
                  {transfers.map(t => (
                    <tr key={t.id}>
                      <td>{t.transfer_date || '—'}</td>
                      <td>{accountNames[t.from_account_id] || '—'}</td>
                      <td>{accountNames[t.to_account_id] || '—'}</td>
                      <td className="gold-text">{money(t.amount)}</td>
                      <td>{t.description || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!transfers.length && <Empty text="لا توجد تحويلات مسجلة" />}
            </div>
          </section>
        )}

        <footer className="footer">
          HomiQ Finance
          <span>•</span>
          نسخة أولية للمراجعة التشغيلية
        </footer>
      </main>

      {/* FLOATING ACTION BUTTON */}

      <button
        type="button"
        className="floating-transaction-btn"
        onClick={() => {
          setNotice('')
          setEditingTransaction(null)
          setTransactionModal(true)
        }}
        aria-label="تسجيل حركة مالية جديدة"
        title="تسجيل حركة مالية"
      >
        <Plus size={25} />
        <span>تسجيل حركة</span>
      </button>

      {/* TRANSACTION MODAL */}

      {transactionModal && (
        <TransactionModal
          accounts={accounts}
          parties={parties}
          saving={savingTransaction}
          onClose={() => {
            if (!savingTransaction) { setTransactionModal(false); setEditingTransaction(null) }
          }}
          onSave={editingTransaction ? updateTransaction : saveTransaction}
          initialTransaction={editingTransaction}
        />
      )}
      {partyModal && <PartyModal onClose={() => setPartyModal(false)} onSave={saveParty} />}
      {accountModal && <AccountModal mode={accountModal.mode} account={accountModal.account} accounts={accounts} onClose={() => setAccountModal(null)} onSave={accountModal.mode === 'create' ? saveAccount : adjustAccount} />}
      {transferModal && <TransferModal accounts={accounts.filter(a => a.is_active !== false)} onClose={() => setTransferModal(false)} onSave={saveTransfer} />}
      {employeeModal && <EmployeeModal onClose={() => setEmployeeModal(false)} onSave={saveEmployee} />}
      {penaltyModal && <PenaltyModal employee={penaltyModal.employee} onClose={() => setPenaltyModal(null)} onSave={savePenalty} />}
      {salaryModal && <SalaryPaymentModal employee={salaryModal.employee} month={reportMonth} netSalary={salaryModal.employee.netSalary} accounts={accounts.filter(a => a.is_active !== false)} onClose={() => setSalaryModal(null)} onSave={paySalary} />}

      {advanceModal && <AdvanceModal mode={advanceModal.mode} advance={advanceModal.advance} employees={parties.filter(p => p.party_type === 'employee' && p.is_active !== false)} accounts={accounts.filter(a => a.is_active !== false)} onClose={() => setAdvanceModal(null)} onSave={advanceModal.mode === 'create' ? saveAdvance : payAdvance} />}
    </div>
  )
}

function AccountModal({ mode, account, onClose, onSave }) {
  const [name, setName] = useState(account?.name || '')
  const [accountTypeValue, setAccountTypeValue] = useState('cash')
  const [openingBalance, setOpeningBalance] = useState('0')
  const [adjustmentType, setAdjustmentType] = useState('increase')
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [date, setDate] = useState(today())
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) { e.preventDefault(); setBusy(true); setError(''); try { await onSave(mode === 'create' ? { name, accountType: accountTypeValue, openingBalance } : { accountId: account.id, type: adjustmentType, amount, reason, date, notes }) } catch (err) { setError(err.message || 'تعذر تنفيذ العملية') } finally { setBusy(false) } }
  return <div className="transaction-modal-backdrop"><section className="transaction-modal compact-modal" dir="rtl"><div className="transaction-modal-head"><div><span className="eyebrow">HOMIQ FINANCE</span><h2>{mode === 'create' ? 'إضافة حساب مالي' : `تسوية رصيد: ${account?.name}`}</h2><p>{mode === 'create' ? 'إنشاء خزنة أو حساب بنكي أو محفظة أو عهدة' : `الرصيد الحالي: ${money(account?.current_balance)}`}</p></div><button className="transaction-close" onClick={onClose}><X size={20}/></button></div><form className="transaction-form" onSubmit={submit}>{mode === 'create' ? <><div className="form-field full-field"><label>اسم الحساب *</label><input value={name} onChange={e=>setName(e.target.value)} required /></div><div className="form-field"><label>نوع الحساب *</label><select value={accountTypeValue} onChange={e=>setAccountTypeValue(e.target.value)}><option value="cash">خزنة</option><option value="bank">بنك</option><option value="wallet">محفظة إلكترونية</option><option value="custody">عهدة</option></select></div><div className="form-field"><label>الرصيد الافتتاحي</label><input type="number" min="0" step="0.01" value={openingBalance} onChange={e=>setOpeningBalance(e.target.value)} /></div></> : <><div className="form-field"><label>نوع التسوية *</label><select value={adjustmentType} onChange={e=>setAdjustmentType(e.target.value)}><option value="increase">زيادة الرصيد / استلام عهدة</option><option value="decrease">تخفيض الرصيد</option></select></div><div className="form-field"><label>المبلغ *</label><input type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} required /></div><div className="form-field full-field"><label>سبب التسوية *</label><input value={reason} onChange={e=>setReason(e.target.value)} placeholder="مثال: استلام عهدة من مستر علي" required /></div><div className="form-field"><label>التاريخ *</label><input type="date" value={date} onChange={e=>setDate(e.target.value)} required /></div><div className="form-field"><label>ملاحظات</label><input value={notes} onChange={e=>setNotes(e.target.value)} /></div></>}{error && <div className="alert error transaction-error">{error}</div>}<div className="transaction-form-actions"><button type="button" className="secondary-btn" onClick={onClose}>إلغاء</button><button className="save-transaction-btn" disabled={busy}>{busy ? 'جاري الحفظ...' : 'حفظ'}</button></div></form></section></div>
}

function TransferModal({ accounts, onClose, onSave }) {
  const [fromAccountId, setFrom] = useState(accounts[0]?.id || '')
  const [toAccountId, setTo] = useState(accounts[1]?.id || '')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(today())
  const [description, setDescription] = useState('تحويل بين الحسابات')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) { e.preventDefault(); if (fromAccountId === toAccountId) { setError('اختر حسابين مختلفين'); return } const from = accounts.find(a => a.id === fromAccountId); if (Number(amount) <= 0 || Number(amount) > Number(from?.current_balance || 0)) { setError('المبلغ غير صحيح أو رصيد الحساب المصدر غير كافٍ'); return } setBusy(true); setError(''); try { await onSave({ fromAccountId, toAccountId, amount, date, description, notes }) } catch (err) { setError(err.message || 'تعذر تسجيل التحويل') } finally { setBusy(false) } }
  return <div className="transaction-modal-backdrop"><section className="transaction-modal compact-modal" dir="rtl"><div className="transaction-modal-head"><div><span className="eyebrow">HOMIQ FINANCE</span><h2>تحويل بين الحسابات</h2><p>يتم خصم المبلغ من الحساب المصدر وإضافته للحساب المستلم</p></div><button className="transaction-close" onClick={onClose}><X size={20}/></button></div><form className="transaction-form" onSubmit={submit}><div className="form-field"><label>من حساب *</label><select value={fromAccountId} onChange={e=>setFrom(e.target.value)}>{accounts.map(a=><option key={a.id} value={a.id}>{a.name} — {money(a.current_balance)}</option>)}</select></div><div className="form-field"><label>إلى حساب *</label><select value={toAccountId} onChange={e=>setTo(e.target.value)}>{accounts.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></div><div className="form-field"><label>المبلغ *</label><input type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} required /></div><div className="form-field"><label>التاريخ *</label><input type="date" value={date} onChange={e=>setDate(e.target.value)} required /></div><div className="form-field full-field"><label>البيان *</label><input value={description} onChange={e=>setDescription(e.target.value)} required /></div><div className="form-field full-field"><label>ملاحظات</label><input value={notes} onChange={e=>setNotes(e.target.value)} /></div>{error && <div className="alert error transaction-error">{error}</div>}<div className="transaction-form-actions"><button type="button" className="secondary-btn" onClick={onClose}>إلغاء</button><button className="save-transaction-btn" disabled={busy || accounts.length < 2}>{busy ? 'جاري التحويل...' : 'تأكيد التحويل'}</button></div></form></section></div>
}

function EmployeeModal({ onClose, onSave }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [baseSalary, setSalary] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) { e.preventDefault(); setBusy(true); setError(''); try { await onSave({ name, phone, baseSalary }) } catch (err) { setError(err.message || 'تعذر إضافة الموظف') } finally { setBusy(false) } }
  return <div className="transaction-modal-backdrop"><section className="transaction-modal compact-modal" dir="rtl"><div className="transaction-modal-head"><div><span className="eyebrow">HOMIQ FINANCE</span><h2>إضافة موظف</h2><p>سيظهر الموظف في قائمة الموظفين ودليل الأطراف تلقائيًا</p></div><button className="transaction-close" onClick={onClose}><X size={20}/></button></div><form className="transaction-form" onSubmit={submit}><div className="form-field full-field"><label>اسم الموظف *</label><input value={name} onChange={e=>setName(e.target.value)} required /></div><div className="form-field"><label>رقم الهاتف</label><input value={phone} onChange={e=>setPhone(e.target.value)} /></div><div className="form-field"><label>الراتب الأساسي *</label><input type="number" min="0" step="1" value={baseSalary} onChange={e=>setSalary(e.target.value)} onBlur={()=>{if(!baseSalary && DEFAULT_SALARIES[name]) setSalary(String(DEFAULT_SALARIES[name]))}} required /></div>{error && <div className="alert error transaction-error">{error}</div>}<div className="transaction-form-actions"><button type="button" className="secondary-btn" onClick={onClose}>إلغاء</button><button className="save-transaction-btn" disabled={busy}>{busy ? 'جاري الحفظ...' : 'حفظ الموظف'}</button></div></form></section></div>
}

function SalaryPaymentModal({ employee, month, netSalary, accounts, onClose, onSave }) {
  const [accountId, setAccountId] = useState(accounts[0]?.id || '')
  const [date, setDate] = useState(today())
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    if (!accountId) { setError('اختر الحساب المالي'); return }
    setBusy(true); setError('')
    try { await onSave({ accountId, date, notes }) }
    catch (err) { setError(err.message || 'تعذر تسديد الراتب') }
    finally { setBusy(false) }
  }
  return <div className="transaction-modal-backdrop"><section className="transaction-modal compact-modal" dir="rtl">
    <div className="transaction-modal-head"><div><span className="eyebrow">HOMIQ FINANCE</span><h2>تسديد راتب موظف</h2><p>{employee.full_name} — راتب شهر {month}</p></div><button className="transaction-close" onClick={onClose}><X size={20}/></button></div>
    <div className="summary-strip"><div><span>صافي الراتب المطلوب</span><b className="positive-amount">{money(netSalary)}</b></div></div>
    <form className="transaction-form" onSubmit={submit}>
      <div className="form-field full-field"><label>الحساب المالي *</label><select value={accountId} onChange={e=>setAccountId(e.target.value)} required><option value="">اختر الحساب</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.name} — الرصيد {money(a.current_balance)}</option>)}</select></div>
      <div className="form-field"><label>تاريخ التسديد *</label><input type="date" value={date} onChange={e=>setDate(e.target.value)} required /></div>
      <div className="form-field full-field"><label>ملاحظات</label><textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2} /></div>
      {error && <div className="alert error transaction-error">{error}</div>}
      <div className="transaction-form-actions"><button type="button" className="secondary-btn" onClick={onClose}>إلغاء</button><button className="save-transaction-btn" disabled={busy || !accounts.length}>{busy ? 'جاري التسديد...' : 'تأكيد تسديد الراتب'}</button></div>
    </form>
  </section></div>
}

function PenaltyModal({ employee, onClose, onSave }) {
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(today())
  const [reason, setReason] = useState('')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) { e.preventDefault(); setBusy(true); setError(''); try { await onSave({ employeeId: employee.id, amount, date, reason, notes }) } catch (err) { setError(err.message || 'تعذر تسجيل الجزاء') } finally { setBusy(false) } }
  return <div className="transaction-modal-backdrop"><section className="transaction-modal compact-modal" dir="rtl"><div className="transaction-modal-head"><div><span className="eyebrow">HOMIQ FINANCE</span><h2>تسجيل جزاء / خصم</h2><p>{employee.full_name} — الراتب الأساسي {money(employee.base_salary)}</p></div><button className="transaction-close" onClick={onClose}><X size={20}/></button></div><form className="transaction-form" onSubmit={submit}><div className="form-field"><label>قيمة الخصم *</label><input type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} required /></div><div className="form-field"><label>التاريخ *</label><input type="date" value={date} onChange={e=>setDate(e.target.value)} required /></div><div className="form-field full-field"><label>سبب الجزاء *</label><input value={reason} onChange={e=>setReason(e.target.value)} required /></div><div className="form-field full-field"><label>ملاحظات</label><input value={notes} onChange={e=>setNotes(e.target.value)} /></div>{error && <div className="alert error transaction-error">{error}</div>}<div className="transaction-form-actions"><button type="button" className="secondary-btn" onClick={onClose}>إلغاء</button><button className="save-transaction-btn" disabled={busy}>{busy ? 'جاري الحفظ...' : 'حفظ الخصم'}</button></div></form></section></div>
}

function PartyModal({ onClose, onSave }) {
  const [name, setName] = useState('')
  const [party_type, setType] = useState('customer')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) { e.preventDefault(); setBusy(true); setError(''); try { await onSave({ name, party_type, phone, email, notes }) } catch (err) { setError(err.message || 'تعذر إضافة الطرف') } finally { setBusy(false) } }
  return <div className="transaction-modal-backdrop"><section className="transaction-modal compact-modal" dir="rtl"><div className="transaction-modal-head"><div><span className="eyebrow">HOMIQ FINANCE</span><h2>إضافة طرف جديد</h2><p>أضف عميلاً أو مورداً أو مالك عقار أو تاجراً</p></div><button className="transaction-close" onClick={onClose}><X size={20}/></button></div><form className="transaction-form" onSubmit={submit}><div className="form-field full-field"><label>الاسم *</label><input value={name} onChange={e=>setName(e.target.value)} required /></div><div className="form-field"><label>التصنيف *</label><select value={party_type} onChange={e=>setType(e.target.value)}><option value="customer">عميل</option><option value="supplier">مورد</option><option value="owner">مالك عقار</option><option value="merchant">تاجر</option><option value="other">آخر</option></select></div><div className="form-field"><label>رقم الهاتف</label><input value={phone} onChange={e=>setPhone(e.target.value)} /></div><div className="form-field"><label>البريد الإلكتروني</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} /></div><div className="form-field full-field"><label>ملاحظات</label><textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={2}/></div>{error && <div className="alert error transaction-error">{error}</div>}<div className="transaction-form-actions"><button type="button" className="secondary-btn" onClick={onClose}>إلغاء</button><button className="save-transaction-btn" disabled={busy}>{busy ? 'جاري الحفظ...' : 'حفظ الطرف'}</button></div></form></section></div>
}

function AdvanceModal({ mode, advance, employees, accounts, onClose, onSave }) {
  const [employeeId, setEmployeeId] = useState('')
  const [amount, setAmount] = useState('')
  const [accountId, setAccountId] = useState(accounts[0]?.id || '')
  const [date, setDate] = useState(today())
  const [description, setDescription] = useState('')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const remaining = advance ? Number(advance.original_amount) - Number(advance.paid_amount) : 0
  async function submit(e) { e.preventDefault(); setError(''); if (!accountId || Number(amount) <= 0) { setError('اختر الحساب وأدخل مبلغاً صحيحاً'); return } if (mode === 'create' && (!employeeId || !description.trim())) { setError('اختر الموظف واكتب بيان السلفة'); return } if (mode === 'pay' && Number(amount) > remaining) { setError('مبلغ السداد أكبر من المتبقي'); return } setBusy(true); try { await onSave({ employeeId, amount, accountId, date, description, notes }) } catch (err) { setError(err.message || 'تعذر تنفيذ العملية') } finally { setBusy(false) } }
  return <div className="transaction-modal-backdrop"><section className="transaction-modal compact-modal" dir="rtl"><div className="transaction-modal-head"><div><span className="eyebrow">HOMIQ FINANCE</span><h2>{mode === 'create' ? 'صرف سلفة موظف' : 'تسجيل سداد سلفة'}</h2><p>{mode === 'create' ? 'سيتم تسجيل خروج المبلغ وربطه بالموظف' : `المبلغ المتبقي: ${money(remaining)}`}</p></div><button className="transaction-close" onClick={onClose}><X size={20}/></button></div><form className="transaction-form" onSubmit={submit}>{mode === 'create' ? <><div className="form-field full-field"><label>الموظف *</label><select value={employeeId} onChange={e=>setEmployeeId(e.target.value)} required><option value="">اختر الموظف</option>{employees.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div><div className="form-field full-field"><label>بيان السلفة *</label><input value={description} onChange={e=>setDescription(e.target.value)} required placeholder="مثال: سلفة شهر ديسمبر" /></div></> : null}<div className="form-field"><label>المبلغ *</label><input type="number" min="1" step="1" value={amount} onChange={e=>setAmount(e.target.value)} required /></div><div className="form-field"><label>الحساب المالي *</label><select value={accountId} onChange={e=>setAccountId(e.target.value)} required><option value="">اختر الحساب</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.name} — {money(a.current_balance)}</option>)}</select></div><div className="form-field"><label>التاريخ *</label><input type="date" value={date} onChange={e=>setDate(e.target.value)} required /></div><div className="form-field"><label>ملاحظات</label><input value={notes} onChange={e=>setNotes(e.target.value)} /></div>{error && <div className="alert error transaction-error">{error}</div>}<div className="transaction-form-actions"><button type="button" className="secondary-btn" onClick={onClose}>إلغاء</button><button className="save-transaction-btn" disabled={busy || !accounts.length}>{busy ? 'جاري التنفيذ...' : mode === 'create' ? 'تأكيد صرف السلفة' : 'تأكيد السداد'}</button></div></form></section></div>
}

// =====================================
// DASHBOARD
// =====================================

function Dashboard({
  accounts,
  parties,
  transactions,
  totalBalance,
  receivable,
  payable,
  partyNames
}) {
  return (
    <div className="content">
      <div className="welcome">
        <div>
          <p className="eyebrow">FINANCIAL OVERVIEW</p>
          <h1>متابعة الوضع المالي</h1>
          <p>نظرة عامة على الحسابات والحركات المسجلة في النظام.</p>
        </div>

        <div className="welcome-icon">
          <Building2 size={30} />
        </div>
      </div>

      <div className="stats-grid">
        <Stat
          icon={Wallet}
          label="إجمالي أرصدة الحسابات"
          value={money(totalBalance)}
          hint={`${accounts.length} حسابات مسجلة`}
        />

        <Stat
          icon={ArrowLeftRight}
          label="مستحقات لنا"
          value={money(receivable)}
          hint="غير المحصل حتى الآن"
        />

        <Stat
          icon={FileText}
          label="مستحقات علينا"
          value={money(payable)}
          hint="غير المسدد حتى الآن"
        />

        <Stat
          icon={Users}
          label="الأطراف المسجلة"
          value={parties.length}
          hint="في دليل الأطراف"
        />
      </div>

      <section className="panel">
        <PanelHead
          title="آخر الحركات"
          subtitle="أحدث 100 حركة مسجلة"
          count={transactions.length}
        />

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>رقم الحركة</th>
                <th>النوع</th>
                <th>الطرف</th>
                <th>المبلغ</th>
                <th>الحالة</th>
              </tr>
            </thead>

            <tbody>
              {transactions.slice(0, 8).map(t => (
                <tr key={t.id}>
                  <td>{t.transaction_date || '—'}</td>
                  <td>{t.reference_no || '—'}</td>
                  <td>{transactionKind(t.kind)}</td>
                  <td>{partyNames[t.party_id] || '—'}</td>
                  <td className={t.kind === 'income' ? 'positive-amount' : 'negative-amount'}>{money(t.amount)}</td>
                  <td><span className="status">{t.status || '—'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>

          {!transactions.length && <Empty text="لسه مفيش حركات مالية مسجلة." />}
        </div>
      </section>

      <div className="bottom-grid">
        <div className="mini-panel">
          <Landmark />
          <b>الحسابات المالية</b>
          <strong>{accounts.length}</strong>
          <small>حسابات متاحة بالنظام</small>
        </div>

        <div className="mini-panel">
          <ReceiptText />
          <b>الحركات المسجلة</b>
          <strong>{transactions.length}</strong>
          <small>إجمالي الحركات الظاهرة</small>
        </div>
      </div>
    </div>
  )
}

// =====================================
// SHARED COMPONENTS
// =====================================

function Stat({ icon: Icon, label, value, hint }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <Icon size={19} />
      </div>
      <strong>{value}</strong>
      <small>{hint}</small>
    </div>
  )
}

function PanelHead({ title, subtitle, count }) {
  return (
    <div className="panel-head">
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
      <span className="count">{count} سجل</span>
    </div>
  )
}

function Empty({ text }) {
  return (
    <div className="empty">
      <CheckCircle2 size={22} />
      {text}
    </div>
  )
}

function SearchBox({ value, onChange }) {
  return (
    <div className="search-box">
      <Search size={17} />
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="ابحث بالاسم..."
      />
    </div>
  )
}

function DataTable({ rows, columns, labels }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {labels.map(label => <th key={label}>{label}</th>)}
          </tr>
        </thead>

        <tbody>
          {rows.map(row => (
            <tr key={row.id}>
              {columns.map(column => (
                <td key={column}>
                  {column === 'amount'
                    ? money(row[column])
                    : column === 'obligation_type'
                      ? (row[column] === 'receivable' ? 'مستحق لنا' : row[column] === 'payable' ? 'مستحق علينا' : row[column] || '—')
                      : column === 'status'
                        ? ({ pending: 'معلق', partial: 'مدفوع جزئياً', paid: 'مدفوع', cancelled: 'ملغي', held: 'محتجز', refunded: 'مسترد', settled: 'تمت التسوية' }[row[column]] || row[column] || '—')
                        : row[column] || '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {!rows.length && <Empty text="لا توجد سجلات حتى الآن" />}
    </div>
  )
}

// =====================================
// LABELS
// =====================================

function transactionKind(value) {
  return ({
    income: 'إيراد',
    expense: 'مصروف'
  })[value] || value || '—'
}

function accountType(value) {
  return ({
    cash: 'خزنة',
    bank: 'بنك',
    wallet: 'محفظة إلكترونية',
    custody: 'عهدة'
  })[value] || value || '—'
}

function partyType(value) {
  return ({
    customer: 'عميل',
    supplier: 'مورد',
    owner: 'مالك عقار',
    merchant: 'تاجر',
    employee: 'موظف',
    other: 'آخر'
  })[value] || value || '—'
}

export default App
