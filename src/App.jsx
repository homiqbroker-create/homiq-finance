
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap');

/* =====================================
   ROOT
===================================== */

:root {
  font-family: 'Cairo', sans-serif;
  color: #f0f0db;
  background: #171c2c;
  font-synthesis: none;
  text-rendering: optimizeLegibility;

  --bg: #171c2c;
  --sidebar: #20263a;
  --panel: #252c40;
  --panel-light: #2d354b;
  --border: rgba(225, 217, 188, 0.12);
  --gold: #c9b77c;
  --gold-light: #e1d9bc;
  --text: #f0f0db;
  --muted: #aab2c2;
  --green: #35b982;
  --red: #e36d75;
  --blue: #8499bd;
  --radius: 16px;
  --sidebar-width: 258px;
}

* {
  box-sizing: border-box;
}

html {
  min-width: 320px;
  scroll-behavior: smooth;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  background: var(--bg);
  direction: rtl;
}

body,
button,
input,
select,
textarea {
  font-family: 'Cairo', sans-serif;
}

button,
input,
select,
textarea {
  font-size: 14px;
}

button {
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
  opacity: 0.65;
}

button,
input,
select,
textarea {
  -webkit-tap-highlight-color: transparent;
}

button:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 2px;
}

::selection {
  background: var(--gold);
  color: #171c2c;
}

/* =====================================
   GLOBAL
===================================== */

.muted {
  color: var(--muted);
}

.eyebrow {
  color: var(--gold);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.4px;
  margin: 0 0 7px;
}

.gold-text {
  color: var(--gold-light) !important;
  font-weight: 800;
}

.strong {
  color: var(--text);
  font-weight: 800;
}

.center-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 18px;
  color: var(--text);
  padding: 24px;
  text-align: center;
}

.notice-card {
  width: min(480px, 100%);
  padding: 35px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 20px;
}

.notice-card svg {
  color: var(--gold);
  width: 36px;
  height: 36px;
}

.notice-card h2 {
  font-size: 21px;
}

.notice-card p,
.notice-card small {
  color: var(--muted);
  line-height: 1.9;
  overflow-wrap: anywhere;
}

.loader {
  width: 35px;
  height: 35px;
  border: 3px solid rgba(225, 217, 188, 0.15);
  border-top-color: var(--gold);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.spinning {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* =====================================
   LOGIN
===================================== */

.login-shell {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 25px;
  background:
    radial-gradient(
      circle at 20% 20%,
      rgba(201, 183, 124, 0.09),
      transparent 35%
    ),
    var(--bg);
}

.login-card {
  width: min(430px, 100%);
  padding: 38px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 22px;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.3);
}

.brand-mark {
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  border-radius: 17px;
  background: var(--gold);
  color: #20263a;
  font-size: 23px;
  font-weight: 900;
  margin-bottom: 23px;
}

.login-card h1 {
  font-size: 31px;
  margin: 5px 0;
}

.login-card h1 span {
  color: var(--gold);
}

.login-card > p {
  color: var(--muted);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 27px;
}

.login-form label,
.form-field label {
  color: var(--text);
  font-size: 13px;
  font-weight: 700;
}

.login-form input,
.form-field input,
.form-field select,
.form-field textarea {
  width: 100%;
  min-width: 0;
  background: #1c2234;
  border: 1px solid var(--border);
  color: var(--text);
  border-radius: 10px;
  padding: 12px 14px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.login-form input:focus,
.form-field input:focus,
.form-field select:focus,
.form-field textarea:focus {
  border-color: var(--gold);
  box-shadow: 0 0 0 3px rgba(201, 183, 124, 0.09);
}

input::placeholder,
textarea::placeholder {
  color: #778096;
}

.login-form input {
  margin-bottom: 9px;
}

.primary {
  background: var(--gold);
  color: #20263a;
  border: none;
  border-radius: 10px;
  padding: 13px 18px;
  font-weight: 900;
  transition: 0.2s;
}

.primary:hover {
  background: var(--gold-light);
  transform: translateY(-1px);
}

.full {
  width: 100%;
  margin-top: 10px;
}

.login-foot {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin-top: 28px;
  color: var(--muted);
  font-size: 11px;
}

.login-foot svg {
  color: var(--green);
}

.auth-notice {
  position: fixed;
  z-index: 10;
  top: 15px;
  left: 15px;
  right: 15px;
  max-width: 500px;
  margin: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  background: #39282f;
  color: #ffc4c8;
  padding: 13px 16px;
  border-radius: 10px;
}

/* =====================================
   APP LAYOUT
===================================== */

.app-shell {
  min-height: 100vh;
  direction: rtl;
}

.sidebar {
  position: fixed;
  z-index: 100;
  top: 0;
  right: 0;
  bottom: 0;
  width: var(--sidebar-width);
  background: var(--sidebar);
  border-left: 1px solid var(--border);
  padding: 24px 17px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.side-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 7px 27px;
  border-bottom: 1px solid var(--border);
}

.brand-mini {
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: var(--gold);
  color: #20263a;
  font-size: 18px;
  font-weight: 900;
}

.side-brand b {
  font-size: 16px;
  display: block;
}

.side-brand em {
  color: var(--gold);
  font-style: normal;
}

.side-brand small {
  display: block;
  color: var(--muted);
  font-size: 9px;
  letter-spacing: 1px;
  margin-top: 3px;
}

.side-label {
  color: #7f8aa1;
  font-size: 11px;
  font-weight: 800;
  padding: 25px 11px 12px;
}

.sidebar nav {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.nav-item {
  width: 100%;
  min-height: 47px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 13px;
  border: 1px solid transparent;
  border-radius: 11px;
  background: transparent;
  color: #aab2c2;
  text-align: right;
  transition: 0.2s;
}

.nav-item span {
  flex: 1;
  font-weight: 600;
}

.nav-item:hover {
  color: var(--text);
  background: rgba(255, 255, 255, 0.04);
}

.nav-item.active {
  color: var(--gold-light);
  background: rgba(201, 183, 124, 0.11);
  border-color: rgba(201, 183, 124, 0.16);
}

.nav-item.active > svg:first-child {
  color: var(--gold);
}

.nav-arrow {
  opacity: 0;
  transition: 0.2s;
}

.nav-item.active .nav-arrow {
  opacity: 0.8;
}

.sidebar-bottom {
  margin-top: auto;
  padding-top: 25px;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid var(--border);
  border-radius: 12px;
  min-width: 0;
}

.avatar {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--gold);
  color: #20263a;
  font-weight: 900;
}

.user-chip > div:last-child {
  min-width: 0;
}

.user-chip b {
  display: block;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-chip small {
  color: var(--muted);
  font-size: 10px;
}

.logout {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 11px;
  padding: 12px;
  color: #e48c91;
  background: rgba(227, 109, 117, 0.07);
  border: 1px solid rgba(227, 109, 117, 0.13);
  border-radius: 10px;
  font-weight: 700;
}

.logout:hover {
  background: rgba(227, 109, 117, 0.15);
}

.mobile-close,
.mobile-menu-btn,
.mobile-overlay {
  display: none;
}

/* =====================================
   MAIN
===================================== */

.main {
  margin-right: var(--sidebar-width);
  min-height: 100vh;
  padding: 0 34px 25px;
  min-width: 0;
}

.topbar {
  min-height: 91px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 27px;
}

.topbar-title {
  display: flex;
  align-items: center;
  gap: 13px;
}

.topbar h2 {
  margin: 0;
  font-size: 23px;
  font-weight: 800;
}

.topbar .eyebrow {
  font-size: 9px;
  margin-bottom: 2px;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 17px;
}

.live-dot {
  color: var(--green);
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 7px;
}

.live-dot::before {
  content: '';
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 9px rgba(53, 185, 130, 0.5);
}

.icon-btn {
  width: 39px;
  height: 39px;
  display: grid;
  place-items: center;
  color: var(--gold);
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 10px;
}

.icon-btn:hover {
  background: var(--panel-light);
}

/* =====================================
   CONTENT
===================================== */

.content {
  display: flex;
  flex-direction: column;
  gap: 23px;
}

.welcome {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 27px 30px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background:
    linear-gradient(
      110deg,
      rgba(201, 183, 124, 0.08),
      transparent 55%
    ),
    var(--panel);
}

.welcome h1 {
  margin: 5px 0;
  font-size: 25px;
}

.welcome p:last-child {
  color: var(--muted);
  font-size: 13px;
  margin-bottom: 0;
}

.welcome-icon {
  width: 65px;
  height: 65px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 17px;
  color: var(--gold);
  background: rgba(201, 183, 124, 0.1);
  border: 1px solid rgba(201, 183, 124, 0.16);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 15px;
}

.stat-card {
  min-width: 0;
  padding: 20px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 15px;
  transition: 0.2s;
}

.stat-card:hover {
  transform: translateY(-3px);
  border-color: rgba(201, 183, 124, 0.3);
}

.stat-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  color: var(--muted);
  font-size: 12px;
}

.stat-top svg {
  color: var(--gold);
  flex-shrink: 0;
}

.stat-card > strong {
  display: block;
  margin: 17px 0 6px;
  font-size: clamp(17px, 1.6vw, 23px);
  overflow-wrap: anywhere;
}

.stat-card > small {
  color: #8e9aaf;
  font-size: 10px;
}

/* =====================================
   PANELS AND TABLES
===================================== */

.panel {
  min-width: 0;
  padding: 23px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.panel-head h3 {
  font-size: 17px;
  margin: 0 0 4px;
}

.panel-head p {
  color: var(--muted);
  font-size: 11px;
  margin: 0;
}

.count {
  flex-shrink: 0;
  color: var(--gold);
  font-size: 11px;
  background: rgba(201, 183, 124, 0.09);
  border: 1px solid rgba(201, 183, 124, 0.14);
  border-radius: 8px;
  padding: 6px 10px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  width: min(330px, 100%);
  margin-bottom: 17px;
  padding: 0 13px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: #1d2335;
  color: var(--muted);
}

.search-box input {
  width: 100%;
  min-width: 0;
  padding: 11px 0;
  color: var(--text);
  background: transparent;
  border: 0;
  outline: 0;
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  border: 1px solid var(--border);
  border-radius: 11px;
  scrollbar-width: thin;
  scrollbar-color: #59627a #20263a;
}

table {
  width: 100%;
  min-width: 650px;
  border-collapse: collapse;
  text-align: right;
}

th,
td {
  padding: 14px 15px;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
  font-size: 12px;
}

th {
  background: rgba(255, 255, 255, 0.025);
  color: var(--gold);
  font-weight: 800;
}

td {
  color: #c5cada;
}

tbody tr:last-child td {
  border-bottom: 0;
}

tbody tr:hover {
  background: rgba(255, 255, 255, 0.025);
}

.status {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 7px;
  background: rgba(53, 185, 130, 0.09);
  color: #6ed6a9;
  font-size: 10px;
}

.empty {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 28px 15px;
  color: var(--muted);
  font-size: 12px;
}

.empty svg {
  color: var(--gold);
}

.bottom-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
}

.mini-panel {
  display: grid;
  grid-template-columns: 32px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 19px;
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 13px;
}

.mini-panel > svg {
  color: var(--gold);
}

.mini-panel b {
  font-size: 12px;
}

.mini-panel strong {
  font-size: 20px;
  color: var(--gold-light);
}

.mini-panel small {
  grid-column: 2 / -1;
  color: var(--muted);
  font-size: 10px;
}

/* =====================================
   ALERTS
===================================== */

.alert {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 15px;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.7;
}

.alert.error {
  background: rgba(227, 109, 117, 0.1);
  border: 1px solid rgba(227, 109, 117, 0.22);
  color: #ffadb2;
}

.alert.success {
  background: rgba(53, 185, 130, 0.1);
  border: 1px solid rgba(53, 185, 130, 0.22);
  color: #82e0b5;
}

.page-alert {
  margin: -10px 0 20px;
  overflow-wrap: anywhere;
}

.page-alert span {
  flex: 1;
}

.notice-close {
  display: grid;
  place-items: center;
  color: inherit;
  background: transparent;
  border: 0;
  padding: 3px;
}

.loading-line {
  color: var(--gold);
  font-size: 11px;
  margin: -10px 0 15px;
}

.error-text {
  color: #ff9ca4 !important;
}

/* =====================================
   FOOTER
===================================== */

.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  color: #7f8aa1;
  font-size: 10px;
  padding: 28px 10px 10px;
}

.footer span {
  color: var(--gold);
}

/* =====================================
   FLOATING ACTION BUTTON
===================================== */

.floating-transaction-btn {
  position: fixed;
  z-index: 150;
  left: 28px;
  bottom: 27px;
  min-height: 55px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 22px;
  color: #20263a;
  background: var(--gold);
  border: 0;
  border-radius: 50px;
  font-weight: 900;
  box-shadow: 0 9px 30px rgba(0, 0, 0, 0.3);
  transition: 0.2s;
}

.floating-transaction-btn:hover {
  background: var(--gold-light);
  transform: translateY(-3px);
  box-shadow: 0 12px 35px rgba(0, 0, 0, 0.4);
}

.floating-transaction-btn svg {
  flex-shrink: 0;
}

/* =====================================
   TRANSACTION MODAL
===================================== */

.transaction-modal-backdrop {
  position: fixed;
  z-index: 300;
  inset: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  background: rgba(5, 8, 17, 0.78);
  backdrop-filter: blur(7px);
  -webkit-backdrop-filter: blur(7px);
}

.transaction-modal {
  width: min(650px, 100%);
  max-height: min(90vh, 850px);
  overflow-y: auto;
  overscroll-behavior: contain;
  background: #252c40;
  border: 1px solid rgba(225, 217, 188, 0.18);
  border-radius: 20px;
  box-shadow: 0 30px 100px rgba(0, 0, 0, 0.5);
  scrollbar-width: thin;
  scrollbar-color: #69728a #252c40;
}

.transaction-modal-head {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 15px;
  padding: 23px 25px;
  background: #252c40;
  border-bottom: 1px solid var(--border);
}

.transaction-modal-head h2 {
  margin: 4px 0;
  font-size: 21px;
}

.transaction-modal-head p {
  margin: 0;
  color: var(--muted);
  font-size: 11px;
}

.transaction-close {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  color: var(--muted);
  background: #1c2234;
  border: 1px solid var(--border);
  border-radius: 10px;
}

.transaction-close:hover {
  color: var(--red);
}

.transaction-kind-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
  padding: 20px 25px;
}

.transaction-kind {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 15px;
  text-align: right;
  color: var(--text);
  background: #1e2537;
  border: 1px solid var(--border);
  border-radius: 13px;
  transition: 0.2s;
}

.transaction-kind .kind-icon {
  width: 43px;
  height: 43px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 11px;
}

.transaction-kind.income .kind-icon {
  color: var(--green);
  background: rgba(53, 185, 130, 0.11);
}

.transaction-kind.expense .kind-icon {
  color: var(--red);
  background: rgba(227, 109, 117, 0.11);
}

.transaction-kind > span:nth-child(2) {
  flex: 1;
  min-width: 0;
}

.transaction-kind b {
  display: block;
  font-size: 13px;
}

.transaction-kind small {
  display: block;
  color: var(--muted);
  font-size: 10px;
  margin-top: 3px;
}

.transaction-kind.income.selected {
  border-color: var(--green);
  background: rgba(53, 185, 130, 0.08);
}

.transaction-kind.expense.selected {
  border-color: var(--red);
  background: rgba(227, 109, 117, 0.08);
}

.transaction-kind.income.selected > svg:last-child {
  color: var(--green);
}

.transaction-kind.expense.selected > svg:last-child {
  color: var(--red);
}

.transaction-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
  padding: 0 25px 25px;
}

.form-field {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.form-field select {
  appearance: auto;
  cursor: pointer;
}

.form-field select option {
  background: #252c40;
  color: var(--text);
}

.form-field textarea {
  resize: vertical;
  min-height: 85px;
  line-height: 1.7;
}

.full-field {
  grid-column: 1 / -1;
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.input-with-icon > svg {
  position: absolute;
  right: 12px;
  color: var(--gold);
  pointer-events: none;
}

.input-with-icon input {
  padding-right: 39px;
  color-scheme: dark;
}

.field-hint {
  font-size: 10px;
}

.transaction-error {
  grid-column: 1 / -1;
}

.transaction-form-actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 7px;
}

.secondary-btn,
.save-transaction-btn {
  min-height: 45px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 20px;
  border-radius: 10px;
  font-weight: 800;
  transition: 0.2s;
}

.secondary-btn {
  color: var(--muted);
  background: #1c2234;
  border: 1px solid var(--border);
}

.secondary-btn:hover {
  color: var(--text);
  background: #30384e;
}

.save-transaction-btn {
  color: #182131;
  background: var(--gold);
  border: 0;
}

.save-transaction-btn:hover {
  background: var(--gold-light);
}

.save-transaction-btn.income {
  background: var(--green);
  color: #09271d;
}

.save-transaction-btn.income:hover {
  background: #61d6a5;
}

.save-transaction-btn.expense {
  background: var(--red);
  color: #301316;
}

.save-transaction-btn.expense:hover {
  background: #f18c93;
}

/* =====================================
   TABLET
===================================== */

@media (max-width: 1100px) {
  :root {
    --sidebar-width: 225px;
  }

  .main {
    padding-right: 25px;
    padding-left: 25px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .stat-card > strong {
    font-size: 21px;
  }
}

/* =====================================
   MOBILE DRAWER
===================================== */

@media (max-width: 760px) {
  :root {
    --sidebar-width: 280px;
  }

  body {
    overflow-x: hidden;
  }

  .sidebar {
    z-index: 500;
    width: min(290px, 86vw);
    right: 0;
    left: auto;
    transform: translateX(110%);
    visibility: hidden;
    transition:
      transform 0.28s ease,
      visibility 0.28s ease;
    box-shadow: -15px 0 45px rgba(0, 0, 0, 0.35);
  }

  .sidebar.mobile-open {
    transform: translateX(0);
    visibility: visible;
  }

  .mobile-overlay {
    display: block;
    position: fixed;
    z-index: 450;
    inset: 0;
    width: 100%;
    height: 100%;
    background: rgba(3, 6, 14, 0.7);
    border: 0;
    backdrop-filter: blur(3px);
  }

  .mobile-close {
    width: 35px;
    height: 35px;
    margin-right: auto;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    color: var(--muted);
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--border);
    border-radius: 9px;
  }

  .main {
    margin-right: 0;
    padding: 0 18px 105px;
    width: 100%;
  }

  .topbar {
    min-height: 75px;
    margin-bottom: 19px;
  }

  .mobile-menu-btn {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    color: var(--gold);
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 10px;
  }

  .topbar h2 {
    font-size: 19px;
  }

  .topbar .eyebrow {
    font-size: 8px;
  }

  .top-actions {
    gap: 10px;
  }

  .live-dot {
    font-size: 10px;
  }

  .icon-btn {
    width: 37px;
    height: 37px;
  }

  .welcome {
    padding: 21px;
  }

  .welcome h1 {
    font-size: 20px;
  }

  .welcome p:last-child {
    font-size: 11px;
    line-height: 1.8;
  }

  .welcome-icon {
    width: 50px;
    height: 50px;
  }

  .stats-grid {
    gap: 10px;
  }

  .stat-card {
    padding: 15px;
  }

  .stat-top {
    font-size: 10px;
  }

  .stat-card > strong {
    font-size: 17px;
    margin-top: 13px;
  }

  .stat-card > small {
    font-size: 9px;
  }

  .panel {
    padding: 16px;
  }

  .panel-head {
    align-items: flex-start;
    gap: 9px;
  }

  .panel-head h3 {
    font-size: 15px;
  }

  .panel-head p {
    font-size: 10px;
    line-height: 1.7;
  }

  .count {
    font-size: 9px;
    padding: 5px 7px;
  }

  .bottom-grid {
    gap: 10px;
  }

  .mini-panel {
    padding: 13px;
    grid-template-columns: 25px 1fr auto;
    gap: 7px;
  }

  .mini-panel b {
    font-size: 10px;
  }

  .mini-panel strong {
    font-size: 17px;
  }

  .mini-panel small {
    font-size: 9px;
  }

  .search-box {
    width: 100%;
  }

  .floating-transaction-btn {
    z-index: 200;
    left: 16px;
    bottom: max(17px, env(safe-area-inset-bottom));
    min-height: 52px;
    padding: 0 19px;
    gap: 8px;
    font-size: 12px;
    box-shadow: 0 7px 25px rgba(0, 0, 0, 0.45);
  }

  .transaction-modal-backdrop {
    z-index: 600;
    align-items: flex-end;
    padding: 0;
  }

  .transaction-modal {
    width: 100%;
    max-width: 100%;
    max-height: 94dvh;
    border-radius: 20px 20px 0 0;
    border-bottom: 0;
    padding-bottom: env(safe-area-inset-bottom);
    animation: modalUp 0.25s ease-out;
  }

  @keyframes modalUp {
    from {
      transform: translateY(35px);
      opacity: 0.5;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }

  .transaction-modal-head {
    padding: 17px 18px;
  }

  .transaction-modal-head h2 {
    font-size: 18px;
  }

  .transaction-kind-options {
    padding: 14px 17px;
    gap: 9px;
  }

  .transaction-kind {
    padding: 11px 9px;
    gap: 7px;
  }

  .transaction-kind .kind-icon {
    width: 35px;
    height: 35px;
  }

  .transaction-kind b {
    font-size: 11px;
  }

  .transaction-kind small {
    font-size: 9px;
  }

  .transaction-kind-options > button > svg:last-child {
    width: 15px;
    height: 15px;
  }

  .transaction-form {
    grid-template-columns: 1fr;
    gap: 13px;
    padding: 0 18px 22px;
  }

  .form-field label {
    font-size: 12px;
  }

  .form-field input,
  .form-field select,
  .form-field textarea {
    min-height: 45px;
    font-size: 13px;
  }

  .form-field textarea {
    min-height: 80px;
  }

  .full-field,
  .transaction-error,
  .transaction-form-actions {
    grid-column: 1;
  }

  .transaction-form-actions {
    position: sticky;
    bottom: 0;
    z-index: 3;
    display: grid;
    grid-template-columns: 0.8fr 1.5fr;
    padding: 12px 0 0;
    background: #252c40;
  }

  .secondary-btn,
  .save-transaction-btn {
    min-height: 48px;
    padding: 0 10px;
    font-size: 12px;
  }

  .page-alert {
    margin-top: -7px;
  }
}

/* =====================================
   SMALL MOBILE
===================================== */

@media (max-width: 390px) {
  .main {
    padding-right: 12px;
    padding-left: 12px;
  }

  .topbar h2 {
    font-size: 17px;
  }

  .topbar-title {
    gap: 8px;
  }

  .live-dot {
    font-size: 0;
    gap: 0;
  }

  .live-dot::before {
    width: 8px;
    height: 8px;
  }

  .welcome {
    padding: 16px;
  }

  .welcome h1 {
    font-size: 17px;
  }

  .welcome-icon {
    width: 42px;
    height: 42px;
  }

  .stat-card {
    padding: 12px;
  }

  .stat-card > strong {
    font-size: 15px;
  }

  .stat-top {
    font-size: 9px;
  }

  .transaction-kind {
    gap: 5px;
    padding: 9px 7px;
  }

  .transaction-kind .kind-icon {
    width: 31px;
    height: 31px;
  }

  .transaction-kind b {
    font-size: 10px;
  }

  .transaction-modal-head {
    padding: 14px;
  }

  .transaction-form {
    padding-right: 14px;
    padding-left: 14px;
  }

  .transaction-kind-options {
    padding-right: 14px;
    padding-left: 14px;
  }

  .panel {
    padding: 13px;
  }
}

/* =====================================
   REDUCED MOTION
===================================== */

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* =====================================
   FINANCE MODULE ADDITIONS
===================================== */
.panel-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin: 0 0 17px;
}
.panel-toolbar .primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 0;
  min-height: 42px;
}
.row-actions {
  display: flex;
  align-items: center;
  gap: 7px;
}
.action-btn {
  width: 33px;
  height: 33px;
  display: inline-grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: #1d2436;
  color: var(--gold-light);
  transition: .2s;
}
.action-btn.edit:hover {
  color: var(--green);
  border-color: rgba(53,185,130,.45);
  background: rgba(53,185,130,.1);
}
.action-btn.delete {
  color: #f08b91;
}
.action-btn.delete:hover {
  border-color: rgba(227,109,117,.45);
  background: rgba(227,109,117,.12);
}
.compact-modal {
  width: min(570px, 100%);
}

@media (max-width: 700px) {
  .panel-toolbar {
    align-items: stretch;
  }
  .panel-toolbar .primary {
    width: 100%;
  }
  .compact-modal .transaction-form {
    grid-template-columns: 1fr;
  }
}

/* =====================================
   HOMIQ FINANCE - JSX ALIGNMENT PATCH
   Matches the current App.jsx components
===================================== */

/* Keep all app sections stable on narrow screens */
.app-shell,
.main,
.content,
.panel,
.transaction-modal,
.transaction-form,
.form-field {
  min-width: 0;
}

.main {
  overflow-x: clip;
}

.panel-toolbar small {
  color: var(--muted);
  line-height: 1.7;
}

.panel-toolbar .primary:disabled {
  filter: saturate(.55);
}

/* Action buttons in the transactions table */
.row-actions {
  white-space: nowrap;
}

.action-btn:focus-visible,
.transaction-close:focus-visible,
.mobile-close:focus-visible,
.mobile-menu-btn:focus-visible,
.icon-btn:focus-visible,
.floating-transaction-btn:focus-visible {
  outline: 2px solid var(--gold-light);
  outline-offset: 3px;
}

/* Compact party and employee-advance dialogs */
.compact-modal {
  width: min(570px, 100%);
}

.compact-modal .transaction-modal-head {
  padding-bottom: 20px;
}

.compact-modal .transaction-form {
  padding-top: 20px;
}

.compact-modal .form-field input,
.compact-modal .form-field select,
.compact-modal .form-field textarea {
  min-height: 45px;
}

.compact-modal .form-field textarea {
  min-height: 76px;
}

/* Better feedback for selected income / expense type */
.transaction-kind {
  position: relative;
}

.transaction-kind:focus-visible {
  outline-offset: 3px;
}

.transaction-kind.income.selected {
  box-shadow: inset 0 0 0 1px rgba(53, 185, 130, .12);
}

.transaction-kind.expense.selected {
  box-shadow: inset 0 0 0 1px rgba(227, 109, 117, .12);
}

/* Inputs and selects should not overflow their grid cells */
.form-field input,
.form-field select,
.form-field textarea,
.login-form input {
  max-width: 100%;
}

.form-field input[type='date'] {
  min-height: 46px;
  color-scheme: dark;
}

.form-field input[type='number'] {
  direction: ltr;
  text-align: right;
}

.form-field input[type='email'],
.login-form input[type='email'] {
  direction: ltr;
  text-align: left;
}

/* Tables: preserve readable columns and allow horizontal scrolling */
.table-wrap table {
  min-width: 680px;
}

.table-wrap th,
.table-wrap td {
  vertical-align: middle;
}

.table-wrap td {
  line-height: 1.65;
}

/* Empty state should remain visible when a table has no rows */
.table-wrap > .empty {
  min-height: 78px;
}

/* Notice text can be long when Supabase returns an error */
.page-alert,
.transaction-error,
.auth-notice,
.notice-card p {
  overflow-wrap: anywhere;
  word-break: break-word;
}

/* Floating action button remains clear of mobile safe areas */
.floating-transaction-btn {
  padding-inline: 21px;
  white-space: nowrap;
}

@media (max-width: 760px) {
  .main {
    overflow-x: hidden;
  }

  .panel-toolbar {
    width: 100%;
  }

  .panel-toolbar .primary {
    min-height: 46px;
  }

  .compact-modal {
    width: 100%;
    max-height: 94dvh;
  }

  .compact-modal .transaction-form {
    grid-template-columns: minmax(0, 1fr);
    padding-top: 15px;
  }

  .compact-modal .full-field,
  .compact-modal .transaction-error,
  .compact-modal .transaction-form-actions {
    grid-column: 1;
  }

  .table-wrap {
    max-width: 100%;
    -webkit-overflow-scrolling: touch;
  }

  .floating-transaction-btn {
    left: max(14px, env(safe-area-inset-left));
    bottom: max(14px, env(safe-area-inset-bottom));
  }
}

@media (max-width: 390px) {
  .transaction-kind-options {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .transaction-kind {
    min-height: 66px;
  }

  .transaction-kind .kind-icon {
    flex: 0 0 29px;
  }

  .floating-transaction-btn {
    min-height: 49px;
    padding-inline: 15px;
    font-size: 11px;
  }
}
