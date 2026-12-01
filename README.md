# HomiQ Finance — Rebuilt v1

واجهة React + Vite مرتبطة بـ Supabase. الواجهة تعرض لوحة متابعة وقراءة الحسابات والأطراف والحركات والمستحقات والعربون والتحويلات.

## 1) إعداد Supabase
1. افتح Supabase SQL Editor.
2. نفّذ ملف `supabase/schema.sql` بعد مراجعة أن المشروع هو مشروع HomiQ الصحيح.
3. تأكد أن المستخدمين الثلاثة موجودون في Authentication → Users.
4. لا تستخدم `sb_secret` في المتصفح أو Cloudflare Pages.

## 2) متغيرات Cloudflare Pages
أضف المتغيرين ضمن **Build variables and secrets** (وليس Worker runtime variables):
- `VITE_SUPABASE_URL` = `https://YOUR_PROJECT_REF.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = قيمة Publishable key التي تبدأ بـ `sb_publishable_`

بعد تعديل المتغيرات نفّذ **Retry deployment** أو **Create deployment** حتى يعاد بناء Vite.

## 3) GitHub
ارفع محتويات هذا المجلد إلى جذر المستودع `homiq-finance` واستبدل الملفات القديمة.

## 4) Cloudflare Pages build
- Framework preset: Vite
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: اتركه فارغًا

## ملاحظات مهمة
- هذه نسخة أولية للواجهة والاتصال والقراءة. لا تحتوي بعد على نماذج إنشاء/ترحيل القيود المالية.
- لا تسجل بيانات مالية حقيقية قبل اختبار القيود المزدوجة، تحديث الأرصدة، التسويات، النسخ الاحتياطي، وصلاحيات المستخدمين.
- لا تضع أي مفتاح `sb_secret` أو `service_role` في ملفات الواجهة أو GitHub.
- تفعيل Confirm email لا يمنع الدخول إذا كانت الحسابات مؤكدة؛ راجع حالة تأكيد البريد لكل مستخدم.
