import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, ArrowLeftRight, Users, Wallet, HandCoins, ReceiptText,
  ChartNoAxesCombined, Settings, LogOut, Plus, Search, RefreshCw, Menu,
  Building2, CircleDollarSign, TrendingDown, TrendingUp, X
} from "lucide-react";
import { supabase } from "./supabase";

const money = (n) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(Number(n || 0)) + " ج.م";
const nav = [
  ["dashboard","الرئيسية",LayoutDashboard],["transactions","الحركات المالية",ArrowLeftRight],
  ["contacts","دليل التجار والأطراف",Users],["accounts","الخزائن والحسابات",Wallet],
  ["obligations","المستحقات",HandCoins],["deposits","العربون والحجوزات",ReceiptText],
  ["reports","التقارير",ChartNoAxesCombined],["settings","الإعدادات",Settings]
];

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState("dashboard");
  const [profile, setProfile] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [obligations, setObligations] = useState([]);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({data}) => { setSession(data.session); setLoading(false); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (session) loadData(); }, [session]);

  async function loadData() {
    setBusy(true); setError("");
    const results = await Promise.all([
      supabase.from("profiles").select("*").eq("id", session.user.id).maybeSingle(),
      supabase.from("contacts").select("*").order("name"),
      supabase.from("financial_accounts").select("*").eq("is_active", true).order("name"),
      supabase.from("transactions").select("*, transaction_lines(amount, side, financial_accounts(name))").order("transaction_date", {ascending:false}).limit(100),
      supabase.from("obligations").select("*, contacts(name)").order("created_at", {ascending:false})
    ]);
    const err = results.find(r => r.error)?.error;
    if (err) setError(err.message);
    setProfile(results[0].data); setContacts(results[1].data || []);
    setAccounts(results[2].data || []); setTransactions(results[3].data || []);
    setObligations(results[4].data || []); setBusy(false);
  }

  async function signIn(e) {
    e.preventDefault(); setError("");
    const form = new FormData(e.currentTarget);
    const {error} = await supabase.auth.signInWithPassword({email:form.get("email"), password:form.get("password")});
    if (error) setError(error.message);
  }

  async function signOut() { await supabase.auth.signOut(); setSession(null); }

  if (!supabase) return <SetupNotice />;
  if (loading) return <div className="center-screen">جاري التحميل...</div>;
  if (!session) return <main className="login-wrap"><form className="login-card" onSubmit={signIn}>
    <div className="brand-mark"><Building2 size={27}/></div><h1>HomiQ <span>Finance</span></h1>
    <p>النظام المالي الداخلي</p><label>البريد الإلكتروني<input name="email" type="email" required placeholder="name@example.com" /></label>
    <label>كلمة المرور<input name="password" type="password" required placeholder="••••••••" /></label>
    {error && <div className="error">{error}</div>}<button className="primary full">تسجيل الدخول</button>
    <small>الدخول متاح للمستخدمين الذين أنشأهم مدير المشروع في Supabase.</small>
  </form></main>;

  const cash = accounts.reduce((sum,a)=>sum+Number(a.current_balance||0),0);
  const receivable = obligations.filter(o=>o.direction==="receivable").reduce((s,o)=>s+Number(o.remaining_amount||0),0);
  const payable = obligations.filter(o=>o.direction==="payable").reduce((s,o)=>s+Number(o.remaining_amount||0),0);
  const expenses = transactions.filter(t=>t.kind==="expense").reduce((s,t)=>s+Number(t.total_amount||0),0);
  const filteredContacts = contacts.filter(c => (c.name+" "+(c.phone||"")+" "+(c.type||"")).toLowerCase().includes(query.toLowerCase()));

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Building2 size={23}/></div><div><b>HomiQ <span>Finance</span></b><small>الإدارة المالية</small></div></div>
      <div className="nav-label">القائمة الرئيسية</div>
      {nav.map(([id,label,Icon])=><button key={id} className={"nav-item "+(section===id?"active":"")} onClick={()=>setSection(id)}><Icon size={18}/><span>{label}</span></button>)}
      <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{(session.user.email||"H").slice(0,1).toUpperCase()}</div><div><b>{profile?.full_name || session.user.email}</b><small>مستخدم مسجل</small></div></div><button className="nav-item logout" onClick={signOut}><LogOut size={17}/> تسجيل الخروج</button></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><div className="eyebrow">HOMIQ / FINANCE</div><h2>{nav.find(n=>n[0]===section)?.[1]}</h2></div><div className="top-actions"><span className="online"><i/> متصل</span><button className="icon-btn" onClick={loadData} title="تحديث"><RefreshCw size={17}/></button></div></header>
      {error && <div className="error banner">{error}</div>}
      {section==="dashboard" && <Dashboard cash={cash} receivable={receivable} payable={payable} expenses={expenses} transactions={transactions} onAdd={()=>setModal("transaction")} />}
      {section==="contacts" && <Contacts contacts={filteredContacts} query={query} setQuery={setQuery} onAdd={()=>setModal("contact")} />}
      {section==="transactions" && <Transactions transactions={transactions} onAdd={()=>setModal("transaction")} />}
      {section==="accounts" && <Accounts accounts={accounts} />}
      {section==="obligations" && <Obligations obligations={obligations} />}
      {section==="deposits" && <Deposits transactions={transactions} />}
      {section==="reports" && <Reports transactions={transactions} obligations={obligations} />}
      {section==="settings" && <div className="panel"><h3>إعدادات النظام</h3><p>المستخدم الحالي: {session.user.email}</p><p>النسخة الأولى – لا يتم توزيع الأرباح تلقائيًا.</p><p>العملة: الجنيه المصري</p></div>}
    </main>
    {modal==="contact" && <ContactModal close={()=>setModal("")} saved={loadData}/>}
    {modal==="transaction" && <TransactionModal close={()=>setModal("")} saved={loadData} contacts={contacts} accounts={accounts}/>}
  </div>;
}

function SetupNotice(){return <div className="center-screen"><div className="login-card"><h1>HomiQ <span>Finance</span></h1><h3>إعداد الاتصال بقاعدة البيانات</h3><p>أنشئ ملف <code>.env</code> من <code>.env.example</code> وأضف بيانات مشروع Supabase، ثم أعد تشغيل الموقع.</p></div></div>}

function Dashboard({cash,receivable,payable,expenses,transactions,onAdd}) {
  return <><div className="welcome-row"><div><h3>أهلاً بيك في HomiQ Finance</h3><p>ملخص الوضع المالي المسجل في النظام.</p></div><button className="primary" onClick={onAdd}><Plus size={17}/> إضافة حركة مالية</button></div>
    <div className="stats-grid"><Stat title="إجمالي الأرصدة النقدية" value={cash} icon={Wallet} tone="gold"/><Stat title="مستحقات لينا" value={receivable} icon={TrendingUp} tone="green"/><Stat title="مستحقات علينا" value={payable} icon={HandCoins} tone="red"/><Stat title="إجمالي المصروفات المسجلة" value={expenses} icon={TrendingDown} tone="blue"/></div>
    <div className="panel"><div className="panel-head"><div><h3>أحدث الحركات المالية</h3><p>آخر العمليات المسجلة</p></div><span className="count">{transactions.length} عملية</span></div><TransactionTable transactions={transactions.slice(0,8)}/></div>
  </>;
}
function Stat({title,value,icon:Icon,tone}){return <div className="stat-card"><div className={"stat-icon "+tone}><Icon size={20}/></div><span>{title}</span><strong>{money(value)}</strong></div>}
function Empty({text="لا توجد بيانات مسجلة حتى الآن"}){return <div className="empty"><div className="empty-icon"><ReceiptText size={23}/></div><b>{text}</b><small>ستظهر البيانات هنا بمجرد تسجيلها.</small></div>}
function TransactionTable({transactions}){if(!transactions.length)return <Empty text="لا توجد حركات مالية"/>;return <div className="table-wrap"><table><thead><tr><th>التاريخ</th><th>البيان</th><th>النوع</th><th>المبلغ</th></tr></thead><tbody>{transactions.map(t=><tr key={t.id}><td>{t.transaction_date}</td><td>{t.description||"—"}</td><td><span className={"tag "+t.kind}>{kindName(t.kind)}</span></td><td className="amount">{money(t.total_amount)}</td></tr>)}</tbody></table></div>}
function kindName(k){return ({expense:"مصروف",income:"تحصيل",deposit:"عربون",transfer:"تحويل",adjustment:"تسوية"})[k]||k}
function Transactions({transactions,onAdd}){return <div className="panel"><div className="panel-head"><div><h3>سجل الحركات</h3><p>كل القيود المالية المسجلة</p></div><button className="primary" onClick={onAdd}><Plus size={17}/> إضافة حركة</button></div><TransactionTable transactions={transactions}/></div>}
function Contacts({contacts,query,setQuery,onAdd}){return <div className="panel"><div className="panel-head"><div><h3>دليل التجار والأطراف</h3><p>سجل بيانات التجار والعملاء والموردين</p></div><button className="primary" onClick={onAdd}><Plus size={17}/> إضافة تاجر / طرف</button></div><div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ابحث بالاسم أو رقم الهاتف أو النوع..."/></div>{!contacts.length?<Empty text="لا يوجد تجار أو أطراف مسجلون"/>:<div className="table-wrap"><table><thead><tr><th>الاسم</th><th>نوع الطرف</th><th>رقم الهاتف</th><th>ملاحظات</th></tr></thead><tbody>{contacts.map(c=><tr key={c.id}><td><b>{c.name}</b></td><td>{contactType(c.type)}</td><td>{c.phone||"—"}</td><td>{c.notes||"—"}</td></tr>)}</tbody></table></div>}</div>}
function contactType(t){return ({trader:"تاجر",client:"عميل",supplier:"مورد",owner:"مالك عقار",employee:"موظف",other:"طرف آخر"})[t]||t}
function Accounts({accounts}){return <div className="panel"><div className="panel-head"><div><h3>الخزائن والحسابات</h3><p>أرصدة الحسابات المالية</p></div></div>{!accounts.length?<Empty text="لا توجد حسابات مالية مضافة"/>:<div className="account-grid">{accounts.map(a=><div className="account-card" key={a.id}><Wallet/><span>{a.name}</span><b>{money(a.current_balance)}</b><small>{a.account_type}</small></div>)}</div>}</div>}
function Obligations({obligations}){return <div className="panel"><div className="panel-head"><div><h3>المستحقات</h3><p>المبالغ المستحقة للشركة أو عليها</p></div></div>{!obligations.length?<Empty text="لا توجد مستحقات مسجلة"/>:<div className="table-wrap"><table><thead><tr><th>الطرف</th><th>الاتجاه</th><th>الإجمالي</th><th>المتبقي</th><th>الحالة</th></tr></thead><tbody>{obligations.map(o=><tr key={o.id}><td>{o.contacts?.name||"—"}</td><td>{o.direction==="receivable"?"لنا":"علينا"}</td><td>{money(o.total_amount)}</td><td>{money(o.remaining_amount)}</td><td>{o.status}</td></tr>)}</tbody></table></div>}</div>}
function Deposits({transactions}){const rows=transactions.filter(t=>t.kind==="deposit");return <div className="panel"><div className="panel-head"><div><h3>العربون والحجوزات</h3><p>العربون المسجل كأمانة أو مبلغ تحت التسوية</p></div></div><TransactionTable transactions={rows}/></div>}
function Reports({transactions,obligations}){const income=transactions.filter(t=>t.kind==="income").reduce((s,t)=>s+Number(t.total_amount||0),0);const expense=transactions.filter(t=>t.kind==="expense").reduce((s,t)=>s+Number(t.total_amount||0),0);return <div className="stats-grid"><Stat title="التحصيلات المسجلة" value={income} icon={TrendingUp} tone="green"/><Stat title="المصروفات" value={expense} icon={TrendingDown} tone="red"/><Stat title="مستحقات لنا" value={obligations.filter(o=>o.direction==="receivable").reduce((s,o)=>s+Number(o.remaining_amount||0),0)} icon={CircleDollarSign} tone="gold"/><Stat title="مستحقات علينا" value={obligations.filter(o=>o.direction==="payable").reduce((s,o)=>s+Number(o.remaining_amount||0),0)} icon={HandCoins} tone="blue"/></div>}
function ContactModal({close,saved}) {
 const [form,setForm]=useState({name:"",type:"trader",phone:"",whatsapp:"",notes:""});const [err,setErr]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();setBusy(true);const {error}=await supabase.from("contacts").insert(form);setBusy(false);if(error){setErr(error.message);return;}close();saved();}
 return <Modal title="إضافة تاجر أو طرف جديد" close={close}><form onSubmit={submit}><label>الاسم الكامل<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>نوع الطرف<select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option value="trader">تاجر</option><option value="client">عميل</option><option value="supplier">مورد</option><option value="owner">مالك عقار</option><option value="employee">موظف</option><option value="other">طرف آخر</option></select></label><label>رقم الهاتف<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>رقم واتساب<input value={form.whatsapp} onChange={e=>setForm({...form,whatsapp:e.target.value})}/></label><label>ملاحظات<textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/></label>{err&&<div className="error">{err}</div>}<button className="primary full" disabled={busy}>{busy?"جاري الحفظ...":"حفظ الطرف"}</button></form></Modal>;
}
function TransactionModal({close,saved,contacts,accounts}) {
 const [f,setF]=useState({kind:"expense",total_amount:"",description:"",transaction_date:new Date().toISOString().slice(0,10),contact_id:"",account_id:accounts[0]?.id||""});const [err,setErr]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e){e.preventDefault();setBusy(true);setErr("");const account=accounts.find(a=>a.id===f.account_id);if(["expense","income","deposit"].includes(f.kind)&&!account){setErr("أضف حسابًا ماليًا أولًا.");setBusy(false);return;}
 const {data:tx,error}=await supabase.from("transactions").insert({kind:f.kind,total_amount:Number(f.total_amount),description:f.description,transaction_date:f.transaction_date,contact_id:f.contact_id||null,created_by:(await supabase.auth.getUser()).data.user.id}).select().single();
 if(error){setErr(error.message);setBusy(false);return;}
 if(account){const side=f.kind==="expense"?"debit":"credit";const {error:lineErr}=await supabase.from("transaction_lines").insert({transaction_id:tx.id,financial_account_id:account.id,side,amount:Number(f.total_amount)});if(lineErr){setErr("تم إنشاء الحركة لكن فشل تسجيل سطر الحساب: "+lineErr.message);setBusy(false);return;}}
 close();saved();setBusy(false);
 }
 return <Modal title="إضافة حركة مالية" close={close}><form onSubmit={submit}><label>نوع الحركة<select value={f.kind} onChange={e=>setF({...f,kind:e.target.value})}><option value="expense">مصروف</option><option value="income">تحصيل / إيراد</option><option value="deposit">عربون مستلم</option><option value="adjustment">تسوية</option></select></label><label>المبلغ بالجنيه<input required type="number" min="0.01" step="0.01" value={f.total_amount} onChange={e=>setF({...f,total_amount:e.target.value})}/></label><label>التاريخ<input required type="date" value={f.transaction_date} onChange={e=>setF({...f,transaction_date:e.target.value})}/></label><label>الحساب المالي<select value={f.account_id} onChange={e=>setF({...f,account_id:e.target.value})}><option value="">اختر الحساب</option>{accounts.map(a=><option value={a.id} key={a.id}>{a.name}</option>)}</select></label><label>الطرف المرتبط (اختياري)<select value={f.contact_id} onChange={e=>setF({...f,contact_id:e.target.value})}><option value="">بدون طرف</option>{contacts.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label><label>البيان<input value={f.description} onChange={e=>setF({...f,description:e.target.value})} placeholder="سبب الحركة أو تفاصيلها"/></label>{err&&<div className="error">{err}</div>}<button className="primary full" disabled={busy}>{busy?"جاري التسجيل...":"تسجيل الحركة"}</button></form></Modal>;
}
function Modal({title,close,children}){return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&close()}><div className="modal"><div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={close}><X size={18}/></button></div>{children}</div></div>}
