-- Supabase grants EXECUTE on new functions to anon by default. The access
-- checks are only needed by signed-in users (inside RLS policies).
revoke execute on function public.is_admin() from anon;
revoke execute on function public.is_staff() from anon;
revoke execute on function public.crm_dashboard() from anon;
