-- جدول بلاغات المستخدمين في Supabase (الخطة المجانية)
-- انسخ الكود ده والصقه في SQL Editor داخل حساب Supabase بتاعك

create table if not exists public.transit_reports (
  id uuid primary key default gen_random_uuid(),
  report_type text not null check (report_type in ('fare_change', 'new_route', 'pickup_note')),
  route_name text not null,
  old_fare numeric,
  new_fare numeric,
  details text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.transit_reports enable row level security;

-- السماح لأي مستخدم بإرسال بلاغ جديد (يُحفظ بحالة pending للمراجعة)
create policy "Anyone can submit pending transit report"
on public.transit_reports
for insert
to anon, authenticated
with check (status = 'pending');

-- السماح بقراءة البلاغات الموافق عليها فقط داخل التطبيق
create policy "Anyone can read approved reports"
on public.transit_reports
for select
to anon, authenticated
using (status = 'approved');
