grant usage on schema public to anon, authenticated;

grant select, insert, update
  on table public.profiles to authenticated;

grant select
  on table public.jobs to anon, authenticated;

grant select, insert, delete
  on table public.saved_jobs to authenticated;

grant select, insert, update
  on table public.applications to authenticated;

grant select
  on table public.subscriptions to authenticated;

grant select, insert, update, delete
  on table public.resume_documents to authenticated;

grant select, insert, update, delete
  on table public.job_alerts to authenticated;

grant select
  on table public.ai_usage to authenticated;

grant select
  on table public.admin_users to authenticated;
