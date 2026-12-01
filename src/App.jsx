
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
  ChevronLeft
} from 'lucide-react'

import { supabase, connectionProblem } from './supabase'

const money = value =>
  new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 2
  }).format(Number(value || 0))

const nav = [
  { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
  { id: 'accounts', label: 'الحسابات المالية', icon: Wallet },
  { id: 'parties', label: 'الأطراف', icon: Users },
  { id: 'transactions', label: 'الحركات المالية', icon: ReceiptText },
  { id: 'obligations', label: 'المستحقات', icon: FileText },
  { id: 'deposits', label: 'العربون', icon: CircleDollarSign },
  { id: 'transfers', label: 'التحويلات', icon: ArrowLeftRight }
]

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
  const [notice, setNotice] = useState('')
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
    if (session) {
      loadAll()
    }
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

        supabase
          .from('transactions')
          .select('*')
          .order('transaction_date', { ascending: false })
          .limit(100),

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
          .order('transfer_date', { ascending: false })
      ])

      const names = [
        'الملف الشخصي',
        'الحسابات المالية',
        'الأطراف',
        'الحركات المالية',
        'المستحقات',
        'العربون',
        'التحويلات'
      ]

      results.forEach((result, index) => {
        if (result.error) {
          throw new Error(
            `${names[index]}: ${result.error.message}`
          )
        }
      })

      const [p, a, pa, t, o, d, tr] = results

      if (!p.data?.is_active) {
        throw new Error(
          'هذا المستخدم غير مفعل على النظام. راجع مسؤول النظام.'
        )
      }

      setProfile(p.data)
      setAccounts(a.data || [])
      setParties(pa.data || [])
      setTransactions(t.data || [])
      setObligations(o.data || [])
      setDeposits(d.data || [])
      setTransfers(tr.data || [])

    } catch (e) {
      setNotice(e.message || 'حدث خطأ أثناء تحميل البيانات')
    } finally {
      setLoading(false)
      setChecking(false)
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

    setMobileMenu(false)
  }

  // ===================================
  // CALCULATIONS
  // ===================================

  const totalBalance = useMemo(
    () =>
      accounts.reduce(
        (sum, account) =>
          sum + Number(account.current_balance || 0),
        0
      ),
    [accounts]
  )

  const pendingReceivable = obligations
    .filter(
      x =>
        x.direction === 'receivable' &&
        x.status !== 'settled'
    )
    .reduce(
      (sum, x) => sum + Number(x.amount || 0),
      0
    )

  const pendingPayable = obligations
    .filter(
      x =>
        x.direction === 'payable' &&
        x.status !== 'settled'
    )
    .reduce(
      (sum, x) => sum + Number(x.amount || 0),
      0
    )

  // أسماء الأطراف والحسابات للعرض في الجداول
  const partyNames = useMemo(
    () =>
      Object.fromEntries(
        parties.map(p => [p.id, p.name])
      ),
    [parties]
  )

  const accountNames = useMemo(
    () =>
      Object.fromEntries(
        accounts.map(a => [a.id, a.name])
      ),
    [accounts]
  )

  const filteredParties = parties.filter(p =>
    (p.name || '').toLowerCase().includes(search.toLowerCase())
  )

  const filteredAccounts = accounts.filter(a =>
    (a.name || '').toLowerCase().includes(search.toLowerCase())
  )

  const title =
    nav.find(x => x.id === active)?.label || 'الرئيسية'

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
          <small>
            راجع متغيرات الاتصال في Cloudflare ثم أعد النشر.
          </small>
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

      {/* MOBILE OVERLAY */}

      {mobileMenu && (
        <button
          className="mobile-overlay"
          aria-label="إغلاق القائمة"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`sidebar ${mobileMenu ? 'mobile-open' : ''}`}
      >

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

        <div className="side-label">
          القائمة الرئيسية
        </div>

        <nav>
          {nav.map(item => (
            <button
              key={item.id}
              className={
                active === item.id
                  ? 'nav-item active'
                  : 'nav-item'
              }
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

      {/* MAIN CONTENT */}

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
              <p className="eyebrow">
                HOMIQ FINANCE / WORKSPACE
              </p>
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
          <div className="alert error page-alert">
            <AlertCircle size={18} />
            <span>{notice}</span>
          </div>
        )}

        {loading && (
          <div className="loading-line">
            جاري تحديث البيانات...
          </div>
        )}

        {/* DASHBOARD */}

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

        {/* ACCOUNTS */}

        {active === 'accounts' && (
          <section className="panel">

            <PanelHead
              title="الحسابات المالية"
              subtitle="الخزنة والبنوك والمحافظ والعهد"
              count={accounts.length}
            />

            <SearchBox
              value={search}
              onChange={setSearch}
            />

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>اسم الحساب</th>
                    <th>النوع</th>
                    <th>الرصيد الافتتاحي</th>
                    <th>الرصيد الحالي</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAccounts.map(a => (
                    <tr key={a.id}>
                      <td className="strong">{a.name}</td>
                      <td>{accountType(a.account_type)}</td>
                      <td>{money(a.opening_balance)}</td>
                      <td className="gold-text">
                        {money(a.current_balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!filteredAccounts.length && (
                <Empty text="لا توجد حسابات مالية" />
              )}
            </div>
          </section>
        )}

        {/* PARTIES */}

        {active === 'parties' && (
          <section className="panel">

            <PanelHead
              title="دليل الأطراف"
              subtitle="العملاء والموردون والملاك والموظفون"
              count={parties.length}
            />

            <SearchBox
              value={search}
              onChange={setSearch}
            />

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

              {!filteredParties.length && (
                <Empty text="لا توجد أطراف مسجلة" />
              )}
            </div>
          </section>
        )}

        {/* TRANSACTIONS */}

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
                  </tr>
                </thead>

                <tbody>
                  {transactions.map(t => (
                    <tr key={t.id}>
                      <td>{t.transaction_date || '—'}</td>
                      <td>{t.reference_no || '—'}</td>
                      <td>{t.kind || '—'}</td>
                      <td>{partyNames[t.party_id] || '—'}</td>
                      <td className="gold-text">
                        {money(t.amount)}
                      </td>
                      <td>
                        <span className="status">
                          {t.status || '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!transactions.length && (
                <Empty text="لا توجد حركات مالية مسجلة" />
              )}
            </div>
          </section>
        )}

        {/* OBLIGATIONS */}

        {active === 'obligations' && (
          <section className="panel">

            <PanelHead
              title="المستحقات"
              subtitle="مبالغ مستحقة لنا أو علينا"
              count={obligations.length}
            />

            <DataTable
              rows={obligations}
              columns={[
                'title',
                'direction',
                'amount',
                'due_date',
                'status'
              ]}
              labels={[
                'البيان',
                'الاتجاه',
                'المبلغ',
                'تاريخ الاستحقاق',
                'الحالة'
              ]}
            />
          </section>
        )}

        {/* DEPOSITS */}

        {active === 'deposits' && (
          <section className="panel">

            <PanelHead
              title="سجل العربون"
              subtitle="العربون التزام مستقل ولا يُسجل إيرادًا تلقائيًا"
              count={deposits.length}
            />

            <DataTable
              rows={deposits}
              columns={[
                'description',
                'amount',
                'deposit_date',
                'status'
              ]}
              labels={[
                'البيان',
                'المبلغ',
                'التاريخ',
                'الحالة'
              ]}
            />
          </section>
        )}

        {/* TRANSFERS */}

        {active === 'transfers' && (
          <section className="panel">

            <PanelHead
              title="التحويلات بين الحسابات"
              subtitle="حركة نقدية بين حسابات الشركة"
              count={transfers.length}
            />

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
                      <td>
                        {accountNames[t.from_account_id] || '—'}
                      </td>
                      <td>
                        {accountNames[t.to_account_id] || '—'}
                      </td>
                      <td className="gold-text">
                        {money(t.amount)}
                      </td>
                      <td>{t.description || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {!transfers.length && (
                <Empty text="لا توجد تحويلات مسجلة" />
              )}
            </div>
          </section>
        )}

        <footer className="footer">
          HomiQ Finance
          <span>•</span>
          نسخة أولية للمراجعة التشغيلية
        </footer>

      </main>
    </div>
  )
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
          <p>
            نظرة عامة على الحسابات والحركات المسجلة في النظام.
          </p>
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
                  <td>{t.kind || '—'}</td>
                  <td>{partyNames[t.party_id] || '—'}</td>
                  <td>{money(t.amount)}</td>
                  <td>
                    <span className="status">
                      {t.status || '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!transactions.length && (
            <Empty text="لسه مفيش حركات مالية مسجلة." />
          )}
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
            {labels.map(label => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map(row => (
            <tr key={row.id}>
              {columns.map(column => (
                <td key={column}>
                  {column === 'amount'
                    ? money(row[column])
                    : row[column] || '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {!rows.length && (
        <Empty text="لا توجد سجلات حتى الآن" />
      )}
    </div>
  )
}

// =====================================
// LABELS
// =====================================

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
