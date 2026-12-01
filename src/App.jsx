import { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard, Wallet, Users, ArrowLeftRight, FileText, LogOut,
  RefreshCw, Search, AlertCircle, CheckCircle2, Building2,
  CircleDollarSign, ReceiptText, Landmark, ShieldCheck
} from 'lucide-react'
import { supabase, connectionProblem } from './supabase'

const money = value => new Intl.NumberFormat('ar-EG', {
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

// ==============================
// LOGIN
// ==============================

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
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
              {error}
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

// ==============================
// MAIN APP
// ==============================

function App() {
  const [session, setSession] = useState(null)
  const [checking, setChecking] = useState(true)
  const [active, setActive] = useState('dashboard')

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

  // ==============================
  // SESSION CHECK
  // ==============================

  useEffect(() => {
    if (!supabase) {
      setChecking(false)
      return
    }

    let mounted = true
    let sessionReceived = false

    const timeout = setTimeout(() => {
      if (mounted && !sessionReceived) {
        setChecking(false)
        setNotice('انتهت مهلة التحقق من الجلسة. حاول تحديث الصفحة.')
      }
    }, 12000)

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        if (!mounted) return

        sessionReceived = true
        clearTimeout(timeout)

        setSession(newSession)
        setChecking(false)
        setNotice('')
      }
    )

    supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!mounted) return

        if (error) throw error

        sessionReceived = true
        clearTimeout(timeout)

        setSession(data.session)
        setChecking(false)
        setNotice('')
      })
      .catch(error => {
        if (!mounted) return

        clearTimeout(timeout)

        setNotice(
          error.message || 'تعذر الاتصال بخدمة تسجيل الدخول'
        )

        setChecking(false)
      })

    return () => {
      mounted = false
      clearTimeout(timeout)
      listener.subscription.unsubscribe()
    }
  }, [])

  // ==============================
  // LOAD DATA AFTER LOGIN
  // ==============================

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
          .select('*, parties(name)')
          .order('txn_date', { ascending: false })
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

      const [p, a, pa, t, o, d, tr] = results

      for (const r of results) {
        if (r.error) throw r.error
      }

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

  // ==============================
  // LOGOUT
  // ==============================

  async function logout() {
    if (!supabase) return

    await supabase.auth.signOut()

    setSession(null)
    setProfile(null)
    setAccounts([])
    setParties([])
    setTransactions([])
    setObligations([])
    setDeposits([])
    setTransfers([])
  }

  // ==============================
  // CALCULATIONS
  // ==============================

  const totalBalance = useMemo(
    () => accounts.reduce(
      (s, a) => s + Number(a.current_balance || 0),
      0
    ),
    [accounts]
  )

  const pendingReceivable = obligations
    .filter(x => x.direction === 'receivable' && x.status !== 'settled')
    .reduce((s, x) => s + Number(x.amount || 0), 0)

  const pendingPayable = obligations
    .filter(x => x.direction === 'payable' && x.status !== 'settled')
    .reduce((s, x) => s + Number(x.amount || 0), 0)

  // ==============================
  // CONNECTION ERROR
  // ==============================

  if (connectionProblem) {
    return (
      <div className="center-page">
        <div className="notice-card">
          <AlertCircle />
          <h2>إعداد الاتصال يحتاج مراجعة</h2>
          <p>{connectionProblem}</p>
          <small>
            تأكد من إضافة المتغيرات في Cloudflare ضمن Build variables
            ثم نفّذ Deploy جديد.
          </small>
        </div>
      </div>
    )
  }

  // ==============================
  // SESSION LOADING
  // ==============================

  if (checking) {
    return (
      <div className="center-page">
        <div className="loader" />
        جاري التحقق من الجلسة...
      </div>
    )
  }

  // ==============================
  // LOGIN SCREEN
  // ==============================

  if (!session) {
    return (
      <>
        {notice && (
          <div className="center-page">
            <div className="notice-card">
              <AlertCircle />
              <p>{notice}</p>
            </div>
          </div>
        )}
        <Login onLogin={setSession} />
      </>
    )
  }

  // ==============================
  // PAGE DATA
  // ==============================

  const title = nav.find(x => x.id === active)?.label || 'الرئيسية'

  const filteredParties = parties.filter(p =>
    (p.name || '').toLowerCase().includes(search.toLowerCase())
  )

  const filteredAccounts = accounts.filter(a =>
    (a.name || '').toLowerCase().includes(search.toLowerCase())
  )

  // ==============================
  // MAIN LAYOUT
  // ==============================

  return (
    <div className="app-shell">

      <aside className="sidebar">

        <div className="side-brand">
          <div className="brand-mini">HQ</div>

          <div>
            <b>HomiQ <em>Finance</em></b>
            <small>FINANCIAL CONTROL</small>
          </div>
        </div>

        <div className="side-label">القائمة الرئيسية</div>

        <nav>
          {nav.map(item => (
            <button
              key={item.id}
              className={
                active === item.id
                  ? 'nav-item active'
                  : 'nav-item'
              }
              onClick={() => {
                setActive(item.id)
                setSearch('')
              }}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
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
              <small>Owner</small>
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

          <div>
            <p className="eyebrow">HOMIQ FINANCE / WORKSPACE</p>
            <h2>{title}</h2>
          </div>

          <div className="top-actions">
            <span className="live-dot">متصل</span>

            <button
              className="icon-btn"
              onClick={loadAll}
              title="تحديث"
            >
              <RefreshCw size={18} />
            </button>
          </div>

        </header>

        {notice && (
          <div className="alert error page-alert">
            <AlertCircle size={18} />
            {notice}
          </div>
        )}

        {loading && (
          <div className="loading-line">
            جاري تحديث البيانات...
          </div>
        )}

        {active === 'dashboard' && (
          <Dashboard
            accounts={accounts}
            parties={parties}
            transactions={transactions}
            totalBalance={totalBalance}
            receivable={pendingReceivable}
            payable={pendingPayable}
          />
        )}

        {active === 'accounts' && (
          <section className="panel">

            <PanelHead
              title="الحسابات المالية"
              subtitle="الخزنة والبنوك والمحافظ والعهد"
              count={accounts.length}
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

              {!accounts.length && (
                <Empty text="لا توجد حسابات مالية بعد" />
              )}
            </div>
          </section>
        )}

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
                    <th>الوصف</th>
                    <th>الحالة</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map(t => (
                    <tr key={t.id}>
                      <td>{t.txn_date}</td>
                      <td>{t.txn_no || '—'}</td>
                      <td>{t.txn_type}</td>
                      <td>{t.parties?.name || '—'}</td>
                      <td>{t.description || '—'}</td>
                      <td>
                        <span className="status">{t.status}</span>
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

        {active === 'obligations' && (
          <section className="panel">

            <PanelHead
              title="المستحقات"
              subtitle="مبالغ مستحقة لنا أو علينا"
              count={obligations.length}
            />

            <DataTable
              rows={obligations}
              columns={['title', 'direction', 'amount', 'due_date', 'status']}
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

            <DataTable
              rows={transfers}
              columns={[
                'transfer_date',
                'from_account_id',
                'to_account_id',
                'amount',
                'description'
              ]}
              labels={['التاريخ', 'من حساب', 'إلى حساب', 'المبلغ', 'البيان']}
            />
          </section>
        )}

        <footer className="footer">
          HomiQ Finance <span>•</span> نسخة أولية للمراجعة التشغيلية
        </footer>

      </main>
    </div>
  )
}

// ==============================
// DASHBOARD
// ==============================

function Dashboard({
  accounts,
  parties,
  transactions,
  totalBalance,
  receivable,
  payable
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
                <th>الوصف</th>
                <th>الحالة</th>
              </tr>
            </thead>

            <tbody>
              {transactions.slice(0, 8).map(t => (
                <tr key={t.id}>
                  <td>{t.txn_date}</td>
                  <td>{t.txn_no || '—'}</td>
                  <td>{t.txn_type}</td>
                  <td>{t.parties?.name || '—'}</td>
                  <td>{t.description || '—'}</td>
                  <td>
                    <span className="status">{t.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!transactions.length && (
            <Empty text="لسه مفيش حركات مالية. ابدأ بعد مراجعة إعدادات النظام." />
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

// ==============================
// SHARED COMPONENTS
// ==============================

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
            {labels.map(l => (
              <th key={l}>{l}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map(r => (
            <tr key={r.id}>
              {columns.map(c => (
                <td key={c}>
                  {c === 'amount' ? money(r[c]) : r[c] || '—'}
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

// ==============================
// DATA LABELS
// ==============================

function accountType(v) {
  return ({
    cash: 'خزنة',
    bank: 'بنك',
    wallet: 'محفظة إلكترونية',
    custody: 'عهدة'
  })[v] || v || '—'
}

function partyType(v) {
  return ({
    customer: 'عميل',
    supplier: 'مورد',
    owner: 'مالك عقار',
    merchant: 'تاجر',
    employee: 'موظف',
    other: 'آخر'
  })[v] || v || '—'
}

export default App
