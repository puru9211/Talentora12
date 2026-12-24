
create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  location text,
  headline text,
  skills text[] default '{}',
  created_at timestamptz default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  external_id text not null,
  source text not null,
  title text not null,
  company text,
  location text,
  salary text,
  description text,
  apply_url text,
  employment_type text,
  is_remote boolean default false,
  posted_at timestamptz,
  fetched_at timestamptz default now(),
  unique(source, external_id)
);

create table public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user_id, job_id)
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete cascade,
  status text not null default 'saved'
    check (status in ('saved','applied','interview','rejected','offer')),
  applied_at timestamptz,
  notes text,
  created_at timestamptz default now(),
  unique(user_id, job_id)
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  stripe_customer_id text,
  stripe_subscription_id text,
  stripe_price_id text,
  plan text not null default 'free'
    check (plan in ('free','professional','premium')),
  status text not null default 'inactive',
  current_period_end timestamptz,
  updated_at timestamptz default now()
);

create table public.resume_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  storage_path text,
  created_at timestamptz default now()
);

create table public.job_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  keywords text not null,
  location text,
  frequency text default 'daily',
  active boolean default true,
  created_at timestamptz default now()
);

create table public.api_usage_logs (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  endpoint text,
  status_code integer,
  created_at timestamptz default now()
);

create table public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  feature text not null,
  created_at timestamptz default now()
);

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

create index saved_jobs_user_idx
  on public.saved_jobs(user_id);

create index applications_user_idx
  on public.applications(user_id);

create index jobs_title_idx
  on public.jobs using gin(to_tsvector('english', title));

alter table public.profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.applications enable row level security;
alter table public.subscriptions enable row level security;
alter table public.resume_documents enable row level security;
alter table public.job_alerts enable row level security;
alter table public.api_usage_logs enable row level security;
alter table public.ai_usage enable row level security;
alter table public.admin_users enable row level security;

create policy "Profiles are readable by owner"
on public.profiles for select
using (auth.uid() = id);

create policy "Users update own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users insert own profile"
on public.profiles for insert
with check (auth.uid() = id);

create policy "Public jobs readable"
on public.jobs for select
using (true);

create policy "Users read own saved jobs"
on public.saved_jobs for select
using (auth.uid() = user_id);

create policy "Users save own jobs"
on public.saved_jobs for insert
with check (auth.uid() = user_id);

create policy "Users remove own saved jobs"
on public.saved_jobs for delete
using (auth.uid() = user_id);

create policy "Users read own applications"
on public.applications for select
using (auth.uid() = user_id);

create policy "Users manage own applications"
on public.applications for insert
with check (auth.uid() = user_id);

create policy "Users update own applications"
on public.applications for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users read own subscription"
on public.subscriptions for select
using (auth.uid() = user_id);

create policy "Users read own resumes"
on public.resume_documents for select
using (auth.uid() = user_id);

create policy "Users manage own resumes"
on public.resume_documents for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users manage own alerts"
on public.job_alerts for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users read own AI usage"
on public.ai_usage for select
using (auth.uid() = user_id);

create policy "Admins read own admin record"
on public.admin_users for select
using (auth.uid() = user_id);