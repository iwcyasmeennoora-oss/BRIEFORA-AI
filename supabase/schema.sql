-- ============================================================================
-- BRIEFORA AI — Phase 7A PostgreSQL Schema, Integrity Triggers & RLS (Supabase)
-- ============================================================================
-- IMPORTANT:
-- - Review carefully before running manually in your Supabase SQL Editor.
-- - Do NOT connect to external/unrelated projects (e.g. VIRELEO Assist).
-- - Authentication is handled exclusively by Supabase Auth (auth.users).
-- - Plaintext passwords are never stored in application tables.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared updated_at trigger helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Safe UUID parser for storage path validation (never throws on malformed text)
create or replace function public.try_parse_uuid(input_text text)
returns uuid
language plpgsql
immutable
set search_path = public
as $$
begin
  if input_text is null then
    return null;
  end if;
  return input_text::uuid;
exception when invalid_text_representation then
  return null;
end;
$$;

-- ============================================================================
-- 1. PROFILES
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  avatar_initials text not null default '',
  default_role text not null default 'client'
    check (default_role in ('agency_admin', 'project_manager', 'team_member', 'client')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_default_role on public.profiles(default_role);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically provision a profile row on Supabase Auth signup (defaulting to 'client')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
begin
  raw_name := coalesce(new.raw_user_meta_data ->> 'full_name', '');
  insert into public.profiles (id, email, full_name, default_role)
  values (new.id, coalesce(new.email, ''), raw_name, 'client')
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profiles.email synchronized whenever Supabase Auth updates auth.users.email
create or replace function public.handle_auth_user_email_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    perform set_config('app.syncing_auth_profile', 'on', true);
    update public.profiles
      set email = coalesce(new.email, '')
      where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row execute function public.handle_auth_user_email_updated();

-- Protect identity & privilege columns from client-side modification
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('app.syncing_auth_profile', true) is distinct from 'on'
     and auth.uid() is not null then
    if new.id is distinct from old.id
       or new.email is distinct from old.email
       or new.default_role is distinct from old.default_role
       or new.created_at is distinct from old.created_at then
      raise exception 'Protected profile identity fields (id, email, default_role, created_at) cannot be modified directly.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_profile_role_update on public.profiles;
drop trigger if exists trg_guard_profile_update on public.profiles;
create trigger trg_guard_profile_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ============================================================================
-- 2. AGENCIES
-- ============================================================================
create table if not exists public.agencies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  plan_tier text not null default 'studio'
    check (plan_tier in ('studio', 'agency', 'enterprise')),
  accepts_client_requests boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Ensure column exists if upgrading an earlier Phase 7A draft
alter table public.agencies
  add column if not exists accepts_client_requests boolean not null default true;

drop trigger if exists trg_agencies_updated_at on public.agencies;
create trigger trg_agencies_updated_at
  before update on public.agencies
  for each row execute function public.set_updated_at();

create or replace function public.guard_agency_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and new.created_by is distinct from old.created_by then
    raise exception 'Agency created_by is immutable.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_agency_update on public.agencies;
create trigger trg_guard_agency_update
  before update on public.agencies
  for each row execute function public.guard_agency_update();

-- Automatically register the agency creator as an active agency_admin
create or replace function public.handle_new_agency()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.created_by is not null then
    insert into public.agency_members (agency_id, user_id, role, title, is_active)
    values (new.id, new.created_by, 'agency_admin', 'Agency Owner', true)
    on conflict (agency_id, user_id) do nothing;
  end if;
  return new;
end;
$$;

-- ============================================================================
-- 3. AGENCY_MEMBERS
-- ============================================================================
create table if not exists public.agency_members (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null
    check (role in ('agency_admin', 'project_manager', 'team_member')),
  title text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (agency_id, user_id)
);

create index if not exists idx_agency_members_user_id on public.agency_members(user_id);
create index if not exists idx_agency_members_agency_role on public.agency_members(agency_id, role);

drop trigger if exists trg_agency_members_updated_at on public.agency_members;
create trigger trg_agency_members_updated_at
  before update on public.agency_members
  for each row execute function public.set_updated_at();

drop trigger if exists trg_agencies_add_owner on public.agencies;
create trigger trg_agencies_add_owner
  after insert on public.agencies
  for each row execute function public.handle_new_agency();

create or replace function public.guard_agency_member_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and (
    new.agency_id is distinct from old.agency_id
    or new.user_id is distinct from old.user_id
  ) then
    raise exception 'agency_members agency_id and user_id are immutable.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_agency_member_update on public.agency_members;
create trigger trg_guard_agency_member_update
  before update on public.agency_members
  for each row execute function public.guard_agency_member_update();

-- ============================================================================
-- 4. CLIENT_REQUESTS
-- Note: Internal agency notes are never stored on this table; they live in
-- scope_approvals (staff-only RLS) so clients can safely read their own brief.
-- ============================================================================
create table if not exists public.client_requests (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  client_user_id uuid references public.profiles(id) on delete set null,
  assigned_reviewer_id uuid references public.profiles(id) on delete set null,
  reference_code text not null unique,
  project_type text not null
    check (project_type in (
      'website',
      'web-app-saas',
      'mobile-app',
      'ai-automation',
      'ecommerce',
      'api-integration',
      'other'
    )),
  business_name text not null,
  industry text not null,
  target_audience text not null,
  business_description text not null,
  what_to_build text not null,
  problem_to_solve text not null,
  objectives text not null,
  required_features text[] not null default '{}',
  other_features text not null default '',
  required_integrations text not null default '',
  technical_requirements text not null default '',
  budget_range text not null default '',
  preferred_deadline text not null,
  timeline_notes text not null default '',
  selected_plan text,
  status text not null default 'New'
    check (status in (
      'New',
      'Analysing',
      'Needs Clarification',
      'In Review',
      'Approved',
      'Rejected',
      'Converted'
    )),
  rejection_reason text,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, agency_id)
);

-- Ensure composite unique constraint exists if upgrading an earlier Phase 7A draft
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'uq_client_requests_id_agency'
  ) then
    alter table public.client_requests
      add constraint uq_client_requests_id_agency unique (id, agency_id);
  end if;
end;
$$;

create index if not exists idx_client_requests_agency_status
  on public.client_requests(agency_id, status);
create index if not exists idx_client_requests_client_user
  on public.client_requests(client_user_id);
create index if not exists idx_client_requests_submitted_at
  on public.client_requests(submitted_at desc);

drop trigger if exists trg_client_requests_updated_at on public.client_requests;
create trigger trg_client_requests_updated_at
  before update on public.client_requests
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. BRIEF_ATTACHMENTS
-- ============================================================================
create table if not exists public.brief_attachments (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.client_requests(id) on delete cascade,
  uploaded_by uuid references public.profiles(id) on delete set null,
  file_name text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 5242880),
  mime_type text not null,
  file_extension text not null check (file_extension in ('PDF', 'DOCX', 'PNG', 'JPG', 'JPEG')),
  storage_bucket text not null default 'brief-attachments'
    check (storage_bucket = 'brief-attachments'),
  storage_path text not null unique
    check (storage_path like (request_id::text || '/%')),
  created_at timestamptz not null default now()
);

create index if not exists idx_brief_attachments_request_id
  on public.brief_attachments(request_id);

-- ============================================================================
-- 6. AI_ANALYSES (Staff-only internal scope draft)
-- ============================================================================
create table if not exists public.ai_analyses (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null,
  agency_id uuid not null references public.agencies(id) on delete cascade,
  version integer not null default 1 check (version >= 1),
  source_brief_version text not null default 'v1.0',
  brief_summary text not null,
  business_goal text not null,
  target_users jsonb not null default '[]'::jsonb,
  requirements jsonb not null default '[]'::jsonb,
  clarification_questions jsonb not null default '[]'::jsonb,
  assumptions jsonb not null default '[]'::jsonb,
  risks jsonb not null default '[]'::jsonb,
  dependencies jsonb not null default '[]'::jsonb,
  complexity text not null default 'Medium'
    check (complexity in ('Low', 'Medium', 'High')),
  suggested_phases jsonb not null default '[]'::jsonb,
  analysis_status text not null default 'Draft Ready for Review'
    check (analysis_status in ('Draft Ready for Review', 'In Review', 'Approved', 'Superseded')),
  is_ai_generated boolean not null default true,
  edited_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (request_id, version),
  unique (id, request_id, agency_id),
  foreign key (request_id, agency_id)
    references public.client_requests(id, agency_id) on delete cascade
);

create index if not exists idx_ai_analyses_request_id on public.ai_analyses(request_id);
create index if not exists idx_ai_analyses_agency_id on public.ai_analyses(agency_id);

drop trigger if exists trg_ai_analyses_updated_at on public.ai_analyses;
create trigger trg_ai_analyses_updated_at
  before update on public.ai_analyses
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 7. SCOPE_APPROVALS (Staff-only decisions & internal review notes)
-- ============================================================================
create table if not exists public.scope_approvals (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null,
  analysis_id uuid,
  agency_id uuid not null references public.agencies(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete restrict,
  decision text not null
    check (decision in ('internal_note', 'approved', 'rejected', 'clarification_requested')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  foreign key (request_id, agency_id)
    references public.client_requests(id, agency_id) on delete cascade,
  foreign key (analysis_id, request_id, agency_id)
    references public.ai_analyses(id, request_id, agency_id) on delete set null (analysis_id)
);

create index if not exists idx_scope_approvals_request_id
  on public.scope_approvals(request_id, created_at desc);
create index if not exists idx_scope_approvals_agency_id
  on public.scope_approvals(agency_id);

-- ============================================================================
-- 8. PROJECTS
-- ============================================================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  source_request_id uuid unique references public.client_requests(id) on delete set null,
  client_user_id uuid references public.profiles(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete set null,
  project_code text not null unique,
  name text not null,
  client_name text not null,
  project_type text not null,
  objective text not null,
  current_phase text not null default 'Phase 01 · Discovery',
  health text not null default 'On Track'
    check (health in ('On Track', 'At Risk', 'Needs Attention', 'Completed')),
  start_date date not null default current_date,
  target_date date,
  internal_status_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, agency_id)
);

create index if not exists idx_projects_agency_health on public.projects(agency_id, health);
create index if not exists idx_projects_client_user on public.projects(client_user_id);
create index if not exists idx_projects_owner_id on public.projects(owner_id);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 9. MILESTONES
-- ============================================================================
create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text not null default '',
  target_date date not null,
  status text not null default 'Planned'
    check (status in ('Planned', 'In Progress', 'Completed', 'Delayed')),
  completion_progress integer not null default 0
    check (completion_progress >= 0 and completion_progress <= 100),
  client_visible boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, project_id)
);

create index if not exists idx_milestones_project_visible
  on public.milestones(project_id, client_visible, target_date);

drop trigger if exists trg_milestones_updated_at on public.milestones;
create trigger trg_milestones_updated_at
  before update on public.milestones
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 10. TASKS (Agency-only execution board)
-- ============================================================================
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  milestone_id uuid,
  assignee_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  title text not null,
  description text not null default '',
  priority text not null default 'Medium'
    check (priority in ('Low', 'Medium', 'High')),
  status text not null default 'Backlog'
    check (status in ('Backlog', 'To Do', 'In Progress', 'In Review', 'Done')),
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (milestone_id, project_id)
    references public.milestones(id, project_id) on delete set null (milestone_id)
);

create index if not exists idx_tasks_project_status on public.tasks(project_id, status);
create index if not exists idx_tasks_assignee_id on public.tasks(assignee_id);
create index if not exists idx_tasks_milestone_id on public.tasks(milestone_id);

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 11. TASK_COMMENTS (Agency-only task discussion)
-- ============================================================================
create table if not exists public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_task_comments_task_id
  on public.task_comments(task_id, created_at asc);

drop trigger if exists trg_task_comments_updated_at on public.task_comments;
create trigger trg_task_comments_updated_at
  before update on public.task_comments
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 12. PROJECT_UPDATES
-- ============================================================================
create table if not exists public.project_updates (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  title text not null,
  message text not null,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_project_updates_published
  on public.project_updates(project_id, is_published, created_at desc);

drop trigger if exists trg_project_updates_updated_at on public.project_updates;
create trigger trg_project_updates_updated_at
  before update on public.project_updates
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 13. CLARIFICATIONS
-- ============================================================================
create table if not exists public.clarifications (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects(id) on delete cascade,
  request_id uuid references public.client_requests(id) on delete cascade,
  asked_by uuid references public.profiles(id) on delete set null,
  question text not null,
  status text not null default 'Pending'
    check (status in ('Pending', 'Answered')),
  answer text,
  answered_by uuid references public.profiles(id) on delete set null,
  asked_at timestamptz not null default now(),
  answered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (project_id is not null or request_id is not null)
);

create index if not exists idx_clarifications_project_id
  on public.clarifications(project_id, status);
create index if not exists idx_clarifications_request_id
  on public.clarifications(request_id, status);

drop trigger if exists trg_clarifications_updated_at on public.clarifications;
create trigger trg_clarifications_updated_at
  before update on public.clarifications
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 14. PROJECT_COMMENTS (Supports both staff-only & client-visible threads)
-- ============================================================================
create table if not exists public.project_comments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  author_role text not null check (author_role in ('Client', 'Project Team')),
  body text not null,
  is_client_visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_project_comments_project_visible
  on public.project_comments(project_id, is_client_visible, created_at asc);

drop trigger if exists trg_project_comments_updated_at on public.project_comments;
create trigger trg_project_comments_updated_at
  before update on public.project_comments
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 15. PROJECT_FILES (Private Supabase Storage object references)
-- ============================================================================
create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id) on delete restrict,
  file_name text not null,
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 5242880),
  mime_type text not null,
  file_extension text not null check (file_extension in ('PDF', 'DOCX', 'PNG', 'JPG', 'JPEG')),
  storage_bucket text not null default 'project-files'
    check (storage_bucket = 'project-files'),
  storage_path text not null unique
    check (storage_path like (project_id::text || '/%')),
  client_visible boolean not null default true,
  access_label text not null default 'Shared with Delivery Team',
  created_at timestamptz not null default now()
);

create index if not exists idx_project_files_project_visible
  on public.project_files(project_id, client_visible);

-- ============================================================================
-- 16. ACTIVITY_LOGS
-- ============================================================================
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  request_id uuid references public.client_requests(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  summary text not null,
  is_client_visible boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_logs_agency_created
  on public.activity_logs(agency_id, created_at desc);
create index if not exists idx_activity_logs_project_created
  on public.activity_logs(project_id, created_at desc);

-- ============================================================================
-- SECURITY HELPER FUNCTIONS (SECURITY DEFINER, fixed search_path = public)
-- ============================================================================

create or replace function public.is_agency_staff(target_agency_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.agency_members am
    where am.agency_id = target_agency_id
      and am.user_id = auth.uid()
      and am.is_active = true
  );
$$;

create or replace function public.is_agency_manager(target_agency_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.agency_members am
    where am.agency_id = target_agency_id
      and am.user_id = auth.uid()
      and am.is_active = true
      and am.role in ('agency_admin', 'project_manager')
  );
$$;

create or replace function public.is_agency_admin(target_agency_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.agency_members am
    where am.agency_id = target_agency_id
      and am.user_id = auth.uid()
      and am.is_active = true
      and am.role = 'agency_admin'
  );
$$;

-- Managers/Admins access all agency projects; Team Members access only
-- projects they own or have assigned tasks on.
create or replace function public.can_access_agency_project(target_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.projects p
    join public.agency_members am
      on am.agency_id = p.agency_id
     and am.user_id = auth.uid()
     and am.is_active = true
    where p.id = target_project_id
      and (
        am.role in ('agency_admin', 'project_manager')
        or p.owner_id = auth.uid()
        or exists (
          select 1
          from public.tasks t
          where t.project_id = p.id
            and t.assignee_id = auth.uid()
        )
      )
  );
$$;

create or replace function public.is_project_manager_for_project(target_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.projects p
    where p.id = target_project_id
      and public.is_agency_manager(p.agency_id)
  );
$$;

create or replace function public.is_project_client(target_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.projects p
    where p.id = target_project_id
      and p.client_user_id = auth.uid()
  );
$$;

create or replace function public.is_request_client(target_request_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.client_requests cr
    where cr.id = target_request_id
      and cr.client_user_id = auth.uid()
  );
$$;

create or replace function public.agency_accepts_client_requests(target_agency_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.agencies a
    where a.id = target_agency_id
      and a.accepts_client_requests = true
  );
$$;

-- ============================================================================
-- INTEGRITY & ANTI-ESCALATION TRIGGERS
-- ============================================================================

-- 1. Enforce client_requests invariants & same-agency reviewer assignment
create or replace function public.guard_client_request_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  reviewer_in_agency boolean;
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null and not public.is_agency_manager(new.agency_id) then
      if new.client_user_id is distinct from auth.uid() then
        raise exception 'Clients can only submit requests under their own user identity.';
      end if;
      if new.status is distinct from 'New' then
        raise exception 'Client-created requests must start with status New.';
      end if;
      if new.assigned_reviewer_id is not null then
        raise exception 'Clients cannot assign reviewers.';
      end if;
      if new.rejection_reason is not null then
        raise exception 'Clients cannot set rejection reasons.';
      end if;
    end if;
  elsif tg_op = 'UPDATE' then
    if auth.uid() is not null then
      if new.agency_id is distinct from old.agency_id then
        raise exception 'Request agency_id cannot be changed across agencies.';
      end if;
      if new.client_user_id is distinct from old.client_user_id then
        raise exception 'Request client_user_id cannot be reassigned.';
      end if;
    end if;
  end if;

  if new.assigned_reviewer_id is not null then
    select exists (
      select 1
      from public.agency_members am
      where am.agency_id = new.agency_id
        and am.user_id = new.assigned_reviewer_id
        and am.is_active = true
    ) into reviewer_in_agency;

    if not reviewer_in_agency then
      raise exception 'assigned_reviewer_id must be an active member of the request agency.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_client_request_write on public.client_requests;
create trigger trg_guard_client_request_write
  before insert or update on public.client_requests
  for each row execute function public.guard_client_request_write();

-- 2. Enforce same-agency & active-staff invariants on ai_analyses
create or replace function public.guard_ai_analysis_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and auth.uid() is not null then
    if new.agency_id is distinct from old.agency_id
       or new.request_id is distinct from old.request_id then
      raise exception 'ai_analyses agency_id and request_id are immutable.';
    end if;
  end if;

  if new.edited_by is not null and not exists (
    select 1 from public.agency_members am
    where am.agency_id = new.agency_id
      and am.user_id = new.edited_by
      and am.is_active = true
  ) then
    raise exception 'edited_by must be an active member of the agency.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_ai_analysis_integrity on public.ai_analyses;
create trigger trg_guard_ai_analysis_integrity
  before insert or update on public.ai_analyses
  for each row execute function public.guard_ai_analysis_integrity();

-- 3. Enforce reviewer membership & same-agency scope_approvals
create or replace function public.guard_scope_approval_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.agency_members am
    where am.agency_id = new.agency_id
      and am.user_id = new.reviewer_id
      and am.is_active = true
  ) then
    raise exception 'reviewer_id must be an active member of the agency.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_scope_approval_integrity on public.scope_approvals;
create trigger trg_guard_scope_approval_integrity
  before insert on public.scope_approvals
  for each row execute function public.guard_scope_approval_integrity();

-- 4. Enforce cross-agency & client ownership integrity on projects (source_request_id & owner_id)
create or replace function public.guard_project_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  req_agency_id uuid;
  req_client_user_id uuid;
begin
  if tg_op = 'UPDATE' and auth.uid() is not null then
    if new.agency_id is distinct from old.agency_id then
      raise exception 'Project agency_id cannot be changed across agencies.';
    end if;
  end if;

  if new.source_request_id is not null then
    select cr.agency_id, cr.client_user_id
      into req_agency_id, req_client_user_id
      from public.client_requests cr
     where cr.id = new.source_request_id;

    if not found then
      raise exception 'Referenced source_request_id does not exist.';
    end if;

    if req_agency_id is distinct from new.agency_id then
      raise exception 'source_request_id must belong to the same agency as the project.';
    end if;

    if new.client_user_id is distinct from req_client_user_id then
      raise exception 'projects.client_user_id must match client_requests.client_user_id for source_request_id.';
    end if;
  end if;

  if new.owner_id is not null and not exists (
    select 1 from public.agency_members am
    where am.agency_id = new.agency_id
      and am.user_id = new.owner_id
      and am.is_active = true
  ) then
    raise exception 'Project owner_id must be an active member of the project agency.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_project_integrity on public.projects;
create trigger trg_guard_project_integrity
  before insert or update on public.projects
  for each row execute function public.guard_project_integrity();

-- 5. Enforce same-project milestone, same-agency assignee & team-member update lock on tasks
create or replace function public.guard_task_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  proj_agency_id uuid;
begin
  select p.agency_id into proj_agency_id
  from public.projects p
  where p.id = new.project_id;

  if proj_agency_id is null then
    raise exception 'Referenced project does not exist.';
  end if;

  if new.assignee_id is not null and not exists (
    select 1 from public.agency_members am
    where am.agency_id = proj_agency_id
      and am.user_id = new.assignee_id
      and am.is_active = true
  ) then
    raise exception 'Task assignee_id must be an active member of the project agency.';
  end if;

  if tg_op = 'UPDATE' and auth.uid() is not null then
    if new.project_id is distinct from old.project_id then
      raise exception 'Task project_id cannot be moved across projects.';
    end if;

    if not public.is_agency_manager(proj_agency_id) then
      if old.assignee_id is distinct from auth.uid() then
        raise exception 'Team members can only update tasks assigned to them.';
      end if;
      if new.assignee_id is distinct from old.assignee_id
         or new.created_by is distinct from old.created_by then
        raise exception 'Team members cannot reassign tasks or alter task ownership.';
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_task_integrity on public.tasks;
create trigger trg_guard_task_integrity
  before insert or update on public.tasks
  for each row execute function public.guard_task_integrity();

-- 6. Protect milestones & task_comments foreign keys from cross-project reassignment
create or replace function public.guard_project_child_immutable()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and new.project_id is distinct from old.project_id then
    raise exception 'project_id cannot be moved across projects.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_milestone_immutable on public.milestones;
create trigger trg_guard_milestone_immutable
  before update on public.milestones
  for each row execute function public.guard_project_child_immutable();

drop trigger if exists trg_guard_project_update_immutable on public.project_updates;
create trigger trg_guard_project_update_immutable
  before update on public.project_updates
  for each row execute function public.guard_project_child_immutable();

create or replace function public.guard_task_comment_immutable()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and (
    new.task_id is distinct from old.task_id
    or new.author_id is distinct from old.author_id
  ) then
    raise exception 'task_id and author_id are immutable on task_comments.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_task_comment_immutable on public.task_comments;
create trigger trg_guard_task_comment_immutable
  before update on public.task_comments
  for each row execute function public.guard_task_comment_immutable();

-- 7. Enforce clarification cross-agency integrity & protect questions from client edits
create or replace function public.guard_clarification_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  proj_agency_id uuid;
  req_agency_id uuid;
begin
  if new.project_id is not null then
    select p.agency_id into proj_agency_id from public.projects p where p.id = new.project_id;
  end if;
  if new.request_id is not null then
    select cr.agency_id into req_agency_id from public.client_requests cr where cr.id = new.request_id;
  end if;

  if new.project_id is not null and new.request_id is not null
     and proj_agency_id is distinct from req_agency_id then
    raise exception 'Clarification project_id and request_id must belong to the same agency.';
  end if;

  if tg_op = 'UPDATE' then
    if auth.uid() is not null and (
      new.project_id is distinct from old.project_id
      or new.request_id is distinct from old.request_id
      or new.asked_by is distinct from old.asked_by
      or new.asked_at is distinct from old.asked_at
    ) then
      raise exception 'Clarification ownership and target references cannot be changed.';
    end if;

    if not public.is_agency_staff(coalesce(proj_agency_id, req_agency_id)) then
      if new.question is distinct from old.question then
        raise exception 'Clients may only update clarification answer fields.';
      end if;
      new.status := 'Answered';
      new.answered_by := auth.uid();
      new.answered_at := coalesce(new.answered_at, now());
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_client_clarification_update on public.clarifications;
drop trigger if exists trg_guard_clarification_integrity on public.clarifications;
create trigger trg_guard_clarification_integrity
  before insert or update on public.clarifications
  for each row execute function public.guard_clarification_integrity();

-- 8. Enforce activity_logs cross-agency integrity & prevent forged actor/visibility
create or replace function public.guard_activity_log_integrity()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  proj_agency_id uuid;
  req_agency_id uuid;
begin
  if auth.uid() is not null and new.actor_id is distinct from auth.uid() then
    raise exception 'activity_logs actor_id must match authenticated user.';
  end if;

  if new.project_id is not null then
    select p.agency_id into proj_agency_id from public.projects p where p.id = new.project_id;
    if proj_agency_id is null or proj_agency_id is distinct from new.agency_id then
      raise exception 'activity_logs project_id must belong to activity_logs.agency_id.';
    end if;
  end if;

  if new.request_id is not null then
    select cr.agency_id into req_agency_id from public.client_requests cr where cr.id = new.request_id;
    if req_agency_id is null or req_agency_id is distinct from new.agency_id then
      raise exception 'activity_logs request_id must belong to activity_logs.agency_id.';
    end if;
  end if;

  if auth.uid() is not null and new.is_client_visible = true
     and not public.is_agency_manager(new.agency_id) then
    raise exception 'Only agency managers may publish client-visible activity entries.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_activity_log_integrity on public.activity_logs;
create trigger trg_guard_activity_log_integrity
  before insert on public.activity_logs
  for each row execute function public.guard_activity_log_integrity();

-- ============================================================================
-- EXPLICIT FUNCTION EXECUTION PERMISSIONS (Principle of Least Privilege)
-- ============================================================================

-- Trigger functions must NEVER be directly callable via PostgREST RPC
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
revoke all on function public.handle_auth_user_email_updated() from public, anon, authenticated;
revoke all on function public.guard_profile_update() from public, anon, authenticated;
revoke all on function public.guard_agency_update() from public, anon, authenticated;
revoke all on function public.handle_new_agency() from public, anon, authenticated;
revoke all on function public.guard_agency_member_update() from public, anon, authenticated;
revoke all on function public.guard_client_request_write() from public, anon, authenticated;
revoke all on function public.guard_ai_analysis_integrity() from public, anon, authenticated;
revoke all on function public.guard_scope_approval_integrity() from public, anon, authenticated;
revoke all on function public.guard_project_integrity() from public, anon, authenticated;
revoke all on function public.guard_task_integrity() from public, anon, authenticated;
revoke all on function public.guard_project_child_immutable() from public, anon, authenticated;
revoke all on function public.guard_task_comment_immutable() from public, anon, authenticated;
revoke all on function public.guard_clarification_integrity() from public, anon, authenticated;
revoke all on function public.guard_activity_log_integrity() from public, anon, authenticated;

-- RLS helper functions: revoke from PUBLIC and anon, grant only to authenticated
revoke all on function public.try_parse_uuid(text) from public, anon;
grant execute on function public.try_parse_uuid(text) to authenticated;

revoke all on function public.is_agency_staff(uuid) from public, anon;
grant execute on function public.is_agency_staff(uuid) to authenticated;

revoke all on function public.is_agency_manager(uuid) from public, anon;
grant execute on function public.is_agency_manager(uuid) to authenticated;

revoke all on function public.is_agency_admin(uuid) from public, anon;
grant execute on function public.is_agency_admin(uuid) to authenticated;

revoke all on function public.can_access_agency_project(uuid) from public, anon;
grant execute on function public.can_access_agency_project(uuid) to authenticated;

revoke all on function public.is_project_manager_for_project(uuid) from public, anon;
grant execute on function public.is_project_manager_for_project(uuid) to authenticated;

revoke all on function public.is_project_client(uuid) from public, anon;
grant execute on function public.is_project_client(uuid) to authenticated;

revoke all on function public.is_request_client(uuid) from public, anon;
grant execute on function public.is_request_client(uuid) to authenticated;

revoke all on function public.agency_accepts_client_requests(uuid) from public, anon;
grant execute on function public.agency_accepts_client_requests(uuid) to authenticated;

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY ON ALL 16 TABLES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.agencies enable row level security;
alter table public.agency_members enable row level security;
alter table public.client_requests enable row level security;
alter table public.brief_attachments enable row level security;
alter table public.ai_analyses enable row level security;
alter table public.scope_approvals enable row level security;
alter table public.projects enable row level security;
alter table public.milestones enable row level security;
alter table public.tasks enable row level security;
alter table public.task_comments enable row level security;
alter table public.project_updates enable row level security;
alter table public.clarifications enable row level security;
alter table public.project_comments enable row level security;
alter table public.project_files enable row level security;
alter table public.activity_logs enable row level security;

-- ============================================================================
-- RLS POLICIES (Audited per SELECT / INSERT / UPDATE / DELETE on all 16 tables)
-- ============================================================================

-- 1. PROFILES
drop policy if exists "profiles_select_own_or_coworker" on public.profiles;
create policy "profiles_select_own_or_coworker"
  on public.profiles for select
  to authenticated
  using (
    id = auth.uid()
    or exists (
      select 1
      from public.agency_members am_self
      join public.agency_members am_other on am_self.agency_id = am_other.agency_id
      where am_self.user_id = auth.uid()
        and am_self.is_active = true
        and am_other.user_id = profiles.id
    )
  );

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- 2. AGENCIES
drop policy if exists "agencies_select_member_or_client" on public.agencies;
create policy "agencies_select_member_or_client"
  on public.agencies for select
  to authenticated
  using (
    created_by = auth.uid()
    or public.is_agency_staff(id)
    or exists (
      select 1 from public.projects p
      where p.agency_id = agencies.id and p.client_user_id = auth.uid()
    )
    or exists (
      select 1 from public.client_requests cr
      where cr.agency_id = agencies.id and cr.client_user_id = auth.uid()
    )
  );

drop policy if exists "agencies_insert_authenticated" on public.agencies;
create policy "agencies_insert_authenticated"
  on public.agencies for insert
  to authenticated
  with check (auth.uid() is not null and created_by = auth.uid());

drop policy if exists "agencies_update_admin_only" on public.agencies;
create policy "agencies_update_admin_only"
  on public.agencies for update
  to authenticated
  using (public.is_agency_admin(id))
  with check (public.is_agency_admin(id));

-- 3. AGENCY_MEMBERS
drop policy if exists "agency_members_select_staff" on public.agency_members;
create policy "agency_members_select_staff"
  on public.agency_members for select
  to authenticated
  using (public.is_agency_staff(agency_id));

drop policy if exists "agency_members_manage_admin_only" on public.agency_members;
drop policy if exists "agency_members_insert_admin_only" on public.agency_members;
create policy "agency_members_insert_admin_only"
  on public.agency_members for insert
  to authenticated
  with check (public.is_agency_admin(agency_id));

drop policy if exists "agency_members_update_admin_only" on public.agency_members;
create policy "agency_members_update_admin_only"
  on public.agency_members for update
  to authenticated
  using (public.is_agency_admin(agency_id))
  with check (public.is_agency_admin(agency_id));

drop policy if exists "agency_members_delete_admin_only" on public.agency_members;
create policy "agency_members_delete_admin_only"
  on public.agency_members for delete
  to authenticated
  using (public.is_agency_admin(agency_id) and user_id <> auth.uid());

-- 4. CLIENT_REQUESTS
drop policy if exists "client_requests_select_staff_or_owner" on public.client_requests;
create policy "client_requests_select_staff_or_owner"
  on public.client_requests for select
  to authenticated
  using (
    client_user_id = auth.uid()
    or public.is_agency_manager(agency_id)
    or (assigned_reviewer_id = auth.uid() and public.is_agency_staff(agency_id))
  );

drop policy if exists "client_requests_insert_authenticated_client_or_manager" on public.client_requests;
drop policy if exists "client_requests_insert_client" on public.client_requests;
create policy "client_requests_insert_client"
  on public.client_requests for insert
  to authenticated
  with check (
    client_user_id = auth.uid()
    and status = 'New'
    and assigned_reviewer_id is null
    and rejection_reason is null
    and public.agency_accepts_client_requests(agency_id)
  );

drop policy if exists "client_requests_insert_manager" on public.client_requests;
create policy "client_requests_insert_manager"
  on public.client_requests for insert
  to authenticated
  with check (public.is_agency_manager(agency_id));

drop policy if exists "client_requests_update_manager_only" on public.client_requests;
create policy "client_requests_update_manager_only"
  on public.client_requests for update
  to authenticated
  using (public.is_agency_manager(agency_id))
  with check (public.is_agency_manager(agency_id));

-- 5. BRIEF_ATTACHMENTS
drop policy if exists "brief_attachments_select_authorized" on public.brief_attachments;
create policy "brief_attachments_select_authorized"
  on public.brief_attachments for select
  to authenticated
  using (
    public.is_request_client(request_id)
    or exists (
      select 1 from public.client_requests cr
      where cr.id = brief_attachments.request_id
        and (
          public.is_agency_manager(cr.agency_id)
          or (cr.assigned_reviewer_id = auth.uid() and public.is_agency_staff(cr.agency_id))
        )
    )
  );

drop policy if exists "brief_attachments_insert_owner_or_manager" on public.brief_attachments;
create policy "brief_attachments_insert_owner_or_manager"
  on public.brief_attachments for insert
  to authenticated
  with check (
    uploaded_by = auth.uid()
    and storage_bucket = 'brief-attachments'
    and storage_path like (request_id::text || '/' || auth.uid()::text || '/%')
    and (
      public.is_request_client(request_id)
      or exists (
        select 1 from public.client_requests cr
        where cr.id = brief_attachments.request_id
          and public.is_agency_manager(cr.agency_id)
      )
    )
  );

drop policy if exists "brief_attachments_delete_manager_or_new_owner" on public.brief_attachments;
create policy "brief_attachments_delete_manager_or_new_owner"
  on public.brief_attachments for delete
  to authenticated
  using (
    exists (
      select 1 from public.client_requests cr
      where cr.id = brief_attachments.request_id
        and (
          public.is_agency_manager(cr.agency_id)
          or (
            cr.client_user_id = auth.uid()
            and brief_attachments.uploaded_by = auth.uid()
            and cr.status = 'New'
          )
        )
    )
  );

-- 6. AI_ANALYSES (Strictly agency staff only — never exposed to clients)
drop policy if exists "ai_analyses_select_staff" on public.ai_analyses;
create policy "ai_analyses_select_staff"
  on public.ai_analyses for select
  to authenticated
  using (
    public.is_agency_manager(agency_id)
    or exists (
      select 1 from public.client_requests cr
      where cr.id = ai_analyses.request_id
        and cr.agency_id = ai_analyses.agency_id
        and cr.assigned_reviewer_id = auth.uid()
        and public.is_agency_staff(cr.agency_id)
    )
  );

drop policy if exists "ai_analyses_write_manager" on public.ai_analyses;
drop policy if exists "ai_analyses_insert_manager" on public.ai_analyses;
create policy "ai_analyses_insert_manager"
  on public.ai_analyses for insert
  to authenticated
  with check (public.is_agency_manager(agency_id));

drop policy if exists "ai_analyses_update_manager" on public.ai_analyses;
create policy "ai_analyses_update_manager"
  on public.ai_analyses for update
  to authenticated
  using (public.is_agency_manager(agency_id))
  with check (public.is_agency_manager(agency_id));

drop policy if exists "ai_analyses_delete_admin" on public.ai_analyses;
create policy "ai_analyses_delete_admin"
  on public.ai_analyses for delete
  to authenticated
  using (public.is_agency_admin(agency_id));

-- 7. SCOPE_APPROVALS (Internal notes & approvals — never exposed to clients)
drop policy if exists "scope_approvals_select_staff" on public.scope_approvals;
create policy "scope_approvals_select_staff"
  on public.scope_approvals for select
  to authenticated
  using (
    public.is_agency_manager(agency_id)
    or exists (
      select 1 from public.client_requests cr
      where cr.id = scope_approvals.request_id
        and cr.agency_id = scope_approvals.agency_id
        and cr.assigned_reviewer_id = auth.uid()
        and public.is_agency_staff(cr.agency_id)
    )
  );

drop policy if exists "scope_approvals_insert_role_enforced" on public.scope_approvals;
create policy "scope_approvals_insert_role_enforced"
  on public.scope_approvals for insert
  to authenticated
  with check (
    reviewer_id = auth.uid()
    and public.is_agency_staff(agency_id)
    and (
      (
        decision in ('approved', 'rejected')
        and public.is_agency_manager(agency_id)
      )
      or (
        decision in ('internal_note', 'clarification_requested')
        and (
          public.is_agency_manager(agency_id)
          or exists (
            select 1 from public.client_requests cr
            where cr.id = scope_approvals.request_id
              and cr.agency_id = scope_approvals.agency_id
              and cr.assigned_reviewer_id = auth.uid()
          )
        )
      )
    )
  );

-- 8. PROJECTS
drop policy if exists "projects_select_client_or_authorized_staff" on public.projects;
create policy "projects_select_client_or_authorized_staff"
  on public.projects for select
  to authenticated
  using (
    client_user_id = auth.uid()
    or public.can_access_agency_project(id)
  );

drop policy if exists "projects_insert_manager_only" on public.projects;
create policy "projects_insert_manager_only"
  on public.projects for insert
  to authenticated
  with check (public.is_agency_manager(agency_id));

drop policy if exists "projects_update_manager_only" on public.projects;
create policy "projects_update_manager_only"
  on public.projects for update
  to authenticated
  using (public.is_agency_manager(agency_id))
  with check (public.is_agency_manager(agency_id));

drop policy if exists "projects_delete_admin_only" on public.projects;
create policy "projects_delete_admin_only"
  on public.projects for delete
  to authenticated
  using (public.is_agency_admin(agency_id));

-- 9. MILESTONES (Clients only see client_visible = true)
drop policy if exists "milestones_select_authorized" on public.milestones;
create policy "milestones_select_authorized"
  on public.milestones for select
  to authenticated
  using (
    public.can_access_agency_project(project_id)
    or (
      client_visible = true
      and public.is_project_client(project_id)
    )
  );

drop policy if exists "milestones_manage_manager_only" on public.milestones;
drop policy if exists "milestones_insert_manager_only" on public.milestones;
create policy "milestones_insert_manager_only"
  on public.milestones for insert
  to authenticated
  with check (public.is_project_manager_for_project(project_id));

drop policy if exists "milestones_update_manager_only" on public.milestones;
create policy "milestones_update_manager_only"
  on public.milestones for update
  to authenticated
  using (public.is_project_manager_for_project(project_id))
  with check (public.is_project_manager_for_project(project_id));

drop policy if exists "milestones_delete_manager_only" on public.milestones;
create policy "milestones_delete_manager_only"
  on public.milestones for delete
  to authenticated
  using (public.is_project_manager_for_project(project_id));

-- 10. TASKS (Strictly authorized agency project members — never clients)
drop policy if exists "tasks_select_authorized_staff" on public.tasks;
create policy "tasks_select_authorized_staff"
  on public.tasks for select
  to authenticated
  using (public.can_access_agency_project(project_id));

drop policy if exists "tasks_insert_authorized_staff" on public.tasks;
drop policy if exists "tasks_insert_manager_only" on public.tasks;
create policy "tasks_insert_manager_only"
  on public.tasks for insert
  to authenticated
  with check (public.is_project_manager_for_project(project_id));

drop policy if exists "tasks_insert_authorized_team_member" on public.tasks;
create policy "tasks_insert_authorized_team_member"
  on public.tasks for insert
  to authenticated
  with check (
    public.can_access_agency_project(project_id)
    and created_by = auth.uid()
    and (assignee_id is null or assignee_id = auth.uid())
  );

drop policy if exists "tasks_update_authorized_staff" on public.tasks;
drop policy if exists "tasks_update_manager_only" on public.tasks;
create policy "tasks_update_manager_only"
  on public.tasks for update
  to authenticated
  using (public.is_project_manager_for_project(project_id))
  with check (public.is_project_manager_for_project(project_id));

drop policy if exists "tasks_update_assigned_team_member" on public.tasks;
create policy "tasks_update_assigned_team_member"
  on public.tasks for update
  to authenticated
  using (
    public.can_access_agency_project(project_id)
    and assignee_id = auth.uid()
  )
  with check (
    public.can_access_agency_project(project_id)
    and assignee_id = auth.uid()
  );

drop policy if exists "tasks_delete_manager_only" on public.tasks;
create policy "tasks_delete_manager_only"
  on public.tasks for delete
  to authenticated
  using (public.is_project_manager_for_project(project_id));

-- 11. TASK_COMMENTS (Strictly authorized agency project members — never clients)
drop policy if exists "task_comments_select_authorized_staff" on public.task_comments;
create policy "task_comments_select_authorized_staff"
  on public.task_comments for select
  to authenticated
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_comments.task_id
        and public.can_access_agency_project(t.project_id)
    )
  );

drop policy if exists "task_comments_insert_authorized_staff" on public.task_comments;
create policy "task_comments_insert_authorized_staff"
  on public.task_comments for insert
  to authenticated
  with check (
    author_id = auth.uid()
    and exists (
      select 1 from public.tasks t
      where t.id = task_comments.task_id
        and public.can_access_agency_project(t.project_id)
    )
  );

drop policy if exists "task_comments_update_author" on public.task_comments;
create policy "task_comments_update_author"
  on public.task_comments for update
  to authenticated
  using (
    author_id = auth.uid()
    and exists (
      select 1 from public.tasks t
      where t.id = task_comments.task_id
        and public.can_access_agency_project(t.project_id)
    )
  )
  with check (author_id = auth.uid());

drop policy if exists "task_comments_delete_author_or_manager" on public.task_comments;
create policy "task_comments_delete_author_or_manager"
  on public.task_comments for delete
  to authenticated
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_comments.task_id
        and (
          public.is_project_manager_for_project(t.project_id)
          or (task_comments.author_id = auth.uid() and public.can_access_agency_project(t.project_id))
        )
    )
  );

-- 12. PROJECT_UPDATES (Clients only see is_published = true)
drop policy if exists "project_updates_select_authorized" on public.project_updates;
create policy "project_updates_select_authorized"
  on public.project_updates for select
  to authenticated
  using (
    public.can_access_agency_project(project_id)
    or (
      is_published = true
      and public.is_project_client(project_id)
    )
  );

drop policy if exists "project_updates_manage_manager_only" on public.project_updates;
drop policy if exists "project_updates_insert_manager_only" on public.project_updates;
create policy "project_updates_insert_manager_only"
  on public.project_updates for insert
  to authenticated
  with check (
    author_id = auth.uid()
    and public.is_project_manager_for_project(project_id)
  );

drop policy if exists "project_updates_update_manager_only" on public.project_updates;
create policy "project_updates_update_manager_only"
  on public.project_updates for update
  to authenticated
  using (public.is_project_manager_for_project(project_id))
  with check (public.is_project_manager_for_project(project_id));

drop policy if exists "project_updates_delete_manager_only" on public.project_updates;
create policy "project_updates_delete_manager_only"
  on public.project_updates for delete
  to authenticated
  using (public.is_project_manager_for_project(project_id));

-- 13. CLARIFICATIONS
drop policy if exists "clarifications_select_authorized" on public.clarifications;
create policy "clarifications_select_authorized"
  on public.clarifications for select
  to authenticated
  using (
    (project_id is not null and (public.can_access_agency_project(project_id) or public.is_project_client(project_id)))
    or (
      request_id is not null and (
        public.is_request_client(request_id)
        or exists (
          select 1 from public.client_requests cr
          where cr.id = clarifications.request_id
            and (
              public.is_agency_manager(cr.agency_id)
              or (cr.assigned_reviewer_id = auth.uid() and public.is_agency_staff(cr.agency_id))
            )
        )
      )
    )
  );

drop policy if exists "clarifications_insert_staff" on public.clarifications;
create policy "clarifications_insert_staff"
  on public.clarifications for insert
  to authenticated
  with check (
    asked_by = auth.uid()
    and (
      (project_id is not null and public.can_access_agency_project(project_id))
      or (
        request_id is not null and exists (
          select 1 from public.client_requests cr
          where cr.id = clarifications.request_id
            and (
              public.is_agency_manager(cr.agency_id)
              or (cr.assigned_reviewer_id = auth.uid() and public.is_agency_staff(cr.agency_id))
            )
        )
      )
    )
  );

drop policy if exists "clarifications_update_staff_or_client_answer" on public.clarifications;
create policy "clarifications_update_staff_or_client_answer"
  on public.clarifications for update
  to authenticated
  using (
    (project_id is not null and (public.is_project_manager_for_project(project_id) or public.is_project_client(project_id)))
    or (
      request_id is not null and (
        public.is_request_client(request_id)
        or exists (
          select 1 from public.client_requests cr
          where cr.id = clarifications.request_id
            and public.is_agency_manager(cr.agency_id)
        )
      )
    )
  )
  with check (
    (project_id is not null and (public.is_project_manager_for_project(project_id) or public.is_project_client(project_id)))
    or (
      request_id is not null and (
        public.is_request_client(request_id)
        or exists (
          select 1 from public.client_requests cr
          where cr.id = clarifications.request_id
            and public.is_agency_manager(cr.agency_id)
        )
      )
    )
  );

drop policy if exists "clarifications_delete_manager_only" on public.clarifications;
create policy "clarifications_delete_manager_only"
  on public.clarifications for delete
  to authenticated
  using (
    (project_id is not null and public.is_project_manager_for_project(project_id))
    or (
      request_id is not null and exists (
        select 1 from public.client_requests cr
        where cr.id = clarifications.request_id
          and public.is_agency_manager(cr.agency_id)
      )
    )
  );

-- 14. PROJECT_COMMENTS (Clients only see & create is_client_visible = true; team members internal only)
drop policy if exists "project_comments_select_authorized" on public.project_comments;
create policy "project_comments_select_authorized"
  on public.project_comments for select
  to authenticated
  using (
    public.can_access_agency_project(project_id)
    or (
      is_client_visible = true
      and public.is_project_client(project_id)
    )
  );

drop policy if exists "project_comments_insert_staff" on public.project_comments;
drop policy if exists "project_comments_insert_manager" on public.project_comments;
create policy "project_comments_insert_manager"
  on public.project_comments for insert
  to authenticated
  with check (
    author_id = auth.uid()
    and author_role = 'Project Team'
    and public.is_project_manager_for_project(project_id)
  );

drop policy if exists "project_comments_insert_team_member_internal" on public.project_comments;
create policy "project_comments_insert_team_member_internal"
  on public.project_comments for insert
  to authenticated
  with check (
    author_id = auth.uid()
    and author_role = 'Project Team'
    and is_client_visible = false
    and public.can_access_agency_project(project_id)
  );

drop policy if exists "project_comments_insert_client" on public.project_comments;
create policy "project_comments_insert_client"
  on public.project_comments for insert
  to authenticated
  with check (
    author_id = auth.uid()
    and author_role = 'Client'
    and is_client_visible = true
    and public.is_project_client(project_id)
  );

drop policy if exists "project_comments_delete_manager_only" on public.project_comments;
create policy "project_comments_delete_manager_only"
  on public.project_comments for delete
  to authenticated
  using (public.is_project_manager_for_project(project_id));

-- 15. PROJECT_FILES (Private storage references)
drop policy if exists "project_files_select_authorized" on public.project_files;
create policy "project_files_select_authorized"
  on public.project_files for select
  to authenticated
  using (
    public.can_access_agency_project(project_id)
    or (
      client_visible = true
      and public.is_project_client(project_id)
    )
  );

drop policy if exists "project_files_insert_staff_or_client" on public.project_files;
create policy "project_files_insert_staff_or_client"
  on public.project_files for insert
  to authenticated
  with check (
    uploaded_by = auth.uid()
    and storage_bucket = 'project-files'
    and storage_path like (project_id::text || '/' || auth.uid()::text || '/%')
    and (
      public.is_project_manager_for_project(project_id)
      or (client_visible = false and public.can_access_agency_project(project_id))
      or (client_visible = true and public.is_project_client(project_id))
    )
  );

drop policy if exists "project_files_update_manager_only" on public.project_files;
create policy "project_files_update_manager_only"
  on public.project_files for update
  to authenticated
  using (public.is_project_manager_for_project(project_id))
  with check (public.is_project_manager_for_project(project_id));

drop policy if exists "project_files_delete_manager_or_uploader" on public.project_files;
create policy "project_files_delete_manager_or_uploader"
  on public.project_files for delete
  to authenticated
  using (
    public.is_project_manager_for_project(project_id)
    or (uploaded_by = auth.uid() and public.is_project_client(project_id))
  );

-- 16. ACTIVITY_LOGS (Strict actor_id, same-agency validation, manager-only client visibility)
drop policy if exists "activity_logs_select_authorized" on public.activity_logs;
create policy "activity_logs_select_authorized"
  on public.activity_logs for select
  to authenticated
  using (
    public.is_agency_manager(agency_id)
    or (project_id is not null and public.can_access_agency_project(project_id))
    or (
      request_id is not null
      and exists (
        select 1 from public.client_requests cr
        where cr.id = activity_logs.request_id
          and cr.agency_id = activity_logs.agency_id
          and cr.assigned_reviewer_id = auth.uid()
          and public.is_agency_staff(cr.agency_id)
      )
    )
    or (
      is_client_visible = true
      and project_id is not null
      and public.is_project_client(project_id)
    )
  );

drop policy if exists "activity_logs_insert_staff" on public.activity_logs;
drop policy if exists "activity_logs_insert_manager" on public.activity_logs;
create policy "activity_logs_insert_manager"
  on public.activity_logs for insert
  to authenticated
  with check (
    actor_id = auth.uid()
    and public.is_agency_manager(agency_id)
  );

drop policy if exists "activity_logs_insert_team_member" on public.activity_logs;
create policy "activity_logs_insert_team_member"
  on public.activity_logs for insert
  to authenticated
  with check (
    actor_id = auth.uid()
    and is_client_visible = false
    and public.is_agency_staff(agency_id)
    and (
      (project_id is not null and public.can_access_agency_project(project_id))
      or (
        request_id is not null
        and exists (
          select 1 from public.client_requests cr
          where cr.id = activity_logs.request_id
            and cr.agency_id = activity_logs.agency_id
            and cr.assigned_reviewer_id = auth.uid()
        )
      )
    )
  );

-- ============================================================================
-- PRIVATE SUPABASE STORAGE BUCKETS & OBJECT RLS POLICIES
-- ============================================================================
-- Path convention enforced on both buckets:
--   <parent_uuid>/<uploader_uuid>/<filename>
--   * brief-attachments: <request_id>/<auth.uid()>/<filename>
--   * project-files:     <project_id>/<auth.uid()>/<filename>
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'brief-attachments',
    'brief-attachments',
    false,
    5242880,
    array[
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/png',
      'image/jpeg'
    ]
  ),
  (
    'project-files',
    'project-files',
    false,
    5242880,
    array[
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/png',
      'image/jpeg'
    ]
  )
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Brief Attachments Storage Policies
drop policy if exists "storage_brief_attachments_select" on storage.objects;
create policy "storage_brief_attachments_select"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'brief-attachments'
    and exists (
      select 1
      from public.brief_attachments ba
      join public.client_requests cr on cr.id = ba.request_id
      where ba.storage_bucket = 'brief-attachments'
        and ba.storage_path = storage.objects.name
        and (
          cr.client_user_id = auth.uid()
          or public.is_agency_manager(cr.agency_id)
          or (cr.assigned_reviewer_id = auth.uid() and public.is_agency_staff(cr.agency_id))
        )
    )
  );

drop policy if exists "storage_brief_attachments_insert" on storage.objects;
create policy "storage_brief_attachments_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'brief-attachments'
    and array_length(storage.foldername(name), 1) = 2
    and (storage.foldername(name))[2] = auth.uid()::text
    and exists (
      select 1
      from public.client_requests cr
      where cr.id = public.try_parse_uuid((storage.foldername(name))[1])
        and (
          cr.client_user_id = auth.uid()
          or public.is_agency_manager(cr.agency_id)
        )
    )
  );

drop policy if exists "storage_brief_attachments_delete" on storage.objects;
create policy "storage_brief_attachments_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'brief-attachments'
    and exists (
      select 1
      from public.brief_attachments ba
      join public.client_requests cr on cr.id = ba.request_id
      where ba.storage_bucket = 'brief-attachments'
        and ba.storage_path = storage.objects.name
        and (
          public.is_agency_manager(cr.agency_id)
          or (
            cr.client_user_id = auth.uid()
            and ba.uploaded_by = auth.uid()
            and cr.status = 'New'
          )
        )
    )
  );

-- Project Files Storage Policies
drop policy if exists "storage_project_files_select" on storage.objects;
create policy "storage_project_files_select"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'project-files'
    and exists (
      select 1
      from public.project_files pf
      where pf.storage_bucket = 'project-files'
        and pf.storage_path = storage.objects.name
        and (
          public.can_access_agency_project(pf.project_id)
          or (pf.client_visible = true and public.is_project_client(pf.project_id))
        )
    )
  );

drop policy if exists "storage_project_files_insert" on storage.objects;
create policy "storage_project_files_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'project-files'
    and array_length(storage.foldername(name), 1) = 2
    and (storage.foldername(name))[2] = auth.uid()::text
    and (
      public.can_access_agency_project(public.try_parse_uuid((storage.foldername(name))[1]))
      or public.is_project_client(public.try_parse_uuid((storage.foldername(name))[1]))
    )
  );

drop policy if exists "storage_project_files_delete" on storage.objects;
create policy "storage_project_files_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'project-files'
    and exists (
      select 1
      from public.project_files pf
      where pf.storage_bucket = 'project-files'
        and pf.storage_path = storage.objects.name
        and (
          public.is_project_manager_for_project(pf.project_id)
          or (pf.uploaded_by = auth.uid() and public.is_project_client(pf.project_id))
        )
    )
  );
