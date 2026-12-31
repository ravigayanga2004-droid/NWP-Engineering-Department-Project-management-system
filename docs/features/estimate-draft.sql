-- Member 3, weeks 1–2. Keep outside supabase/migrations until the register
-- migration supplies works, work_status and scoped SELECT policies on works.
-- Before activation, test with the real register and the five workflow RPCs.
create table public.design_tasks (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works,
  discipline text not null,
  assigned_to uuid references public.profiles(user_id),
  submitted_on date,
  completed_on date,
  ped_approved_on date,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users default auth.uid(),
  updated_at timestamptz not null default now(),
  check (completed_on is null or (submitted_on is not null and completed_on >= submitted_on))
);

create table public.estimates (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works,
  version integer not null check (version > 0),
  is_current boolean not null default true,
  forwarded_to_de_on date not null,
  expected_on date not null check (expected_on >= forwarded_to_de_on),
  total_cost numeric(14,2) check (total_cost > 0),
  stage_note text,
  file_path text,
  submitted_to_ho_on date,
  checked_on date,
  check_result text check (check_result in ('approved', 'returned')),
  check_note text,
  sent_to_sender_on date,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users default auth.uid(),
  updated_at timestamptz not null default now(),
  unique (work_id, version),
  check (submitted_to_ho_on is null or (total_cost is not null and submitted_to_ho_on >= forwarded_to_de_on)),
  check ((checked_on is null) = (check_result is null)),
  check (checked_on is null or (submitted_to_ho_on is not null and checked_on >= submitted_to_ho_on)),
  check (sent_to_sender_on is null or (
    total_cost is not null and sent_to_sender_on >= forwarded_to_de_on
    and (submitted_to_ho_on is null or (checked_on is not null and check_result = 'approved'
                                       and sent_to_sender_on >= checked_on))
  ))
);

-- Keep returned versions for the audit trail. Only one version feeds the list.
create unique index estimates_one_current on public.estimates (work_id) where is_current;

create table public.work_status_history (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works,
  from_status public.work_status,
  to_status public.work_status not null,
  reason text,
  changed_by uuid not null references auth.users default auth.uid(),
  changed_at timestamptz not null default now(),
  check (to_status <> 'CAN' or nullif(trim(reason), '') is not null)
);

alter table public.design_tasks enable row level security;
alter table public.estimates enable row level security;
alter table public.work_status_history enable row level security;

create trigger audit_design_tasks after insert or update or delete on public.design_tasks
  for each row execute function audit.log_change();
create trigger audit_estimates after insert or update or delete on public.estimates
  for each row execute function audit.log_change();
create trigger audit_work_status_history after insert or update or delete on public.work_status_history
  for each row execute function audit.log_change();

-- Deny direct writes. Future RPCs must verify MFA, role, work scope and state.
-- submit_estimate and send_to_sender must check setting_numeric('ho_check_threshold')
-- against the DE total, even if the original budget was lower.
revoke all on public.design_tasks, public.estimates, public.work_status_history
  from public, anon, authenticated;
grant select on public.design_tasks, public.estimates, public.work_status_history to authenticated;

create policy "assigned staff read their tasks" on public.design_tasks for select to authenticated
  using (public.mfa_ok() and public.is_role('designer', 'draughtsman') and assigned_to = auth.uid());

create policy "head engineer reads tasks" on public.design_tasks for select to authenticated
  using (public.mfa_ok() and public.is_role('head_engineer'));

-- Rely on Member 2's works RLS for the division and fund boundaries.
create policy "read estimates of visible works" on public.estimates for select to authenticated
  using (public.mfa_ok() and public.is_role('subject_clerk', 'de_to', 'de_engineer', 'head_engineer')
    and exists (select 1 from public.works w where w.id = estimates.work_id));

create policy "HO reads pending checks" on public.estimates for select to authenticated
  using (public.mfa_ok() and public.is_role('ho_to') and is_current
    and submitted_to_ho_on is not null and checked_on is null);

create policy "read history of visible works" on public.work_status_history for select to authenticated
  using (public.mfa_ok() and public.is_role('subject_clerk', 'de_to', 'de_engineer', 'ho_to', 'head_engineer')
    and exists (select 1 from public.works w where w.id = work_status_history.work_id));

-- CAN is outside the funnel. Keep these ranks aligned with status.ts.
create function public.status_rank(public.work_status) returns integer
language sql immutable strict set search_path = '' as $$
  select array_position(array['REG','EUP','EP','TC','AW','WIP','WC','FBTP','RTR','RR','RRD','TS','TER'],
                        $1::text) - 1;
$$;
revoke execute on function public.status_rank(public.work_status) from public, anon;
grant execute on function public.status_rank(public.work_status) to authenticated;

create view public.works_overview with (security_invoker = true) as
select w.*, e.total_cost as estimate_total, e.forwarded_to_de_on, e.sent_to_sender_on,
       e.expected_on, (e.submitted_to_ho_on is not null and e.checked_on is null) as waiting_ho_check,
       public.status_rank(w.status) as status_rank,
       case when f.code = 'DON'
            then round(e.total_cost * public.setting_numeric('estimation_fee_rate_don'), 2) end as cost_for_estimation
from public.works w
join public.funds f on f.id = w.fund_id
left join public.estimates e on e.work_id = w.id and e.is_current;

revoke all on public.works_overview from public, anon, authenticated;
grant select on public.works_overview to authenticated;
