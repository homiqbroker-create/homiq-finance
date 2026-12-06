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
