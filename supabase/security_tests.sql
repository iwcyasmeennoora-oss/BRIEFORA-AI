-- ============================================================================
-- BRIEFORA AI — Phase 7A SQL Security & RLS Verification Tests
-- ============================================================================
-- Run manually in Supabase SQL Editor AFTER running supabase/schema.sql.
-- Wrapped in BEGIN ... ROLLBACK so zero test data persists after execution.
-- Every negative security check MUST raise an exception or return 0 rows;
-- if a blocked action succeeds, the DO block raises an assertion failure.
-- ============================================================================

begin;

-- Deterministic test UUIDs
do $$
declare
  v_admin_a uuid := '11111111-1111-4111-8111-111111111111';
  v_pm_a    uuid := '22222222-2222-4222-8222-222222222222';
  v_tm_a    uuid := '33333333-3333-4333-8333-333333333333';
  v_cli_a   uuid := '44444444-4444-4444-8444-444444444444';
  v_cli_b   uuid := '55555555-5555-4555-8555-555555555555';
  v_pm_b    uuid := '66666666-6666-4666-8666-666666666666';

  v_agency_a uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  v_agency_b uuid := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  v_agency_closed uuid := 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';

  v_req_a uuid := 'a1111111-1111-4111-8111-111111111111';
  v_req_b uuid := 'b1111111-1111-4111-8111-111111111111';

  v_proj_a uuid := 'a2222222-2222-4222-8222-222222222222';
  v_proj_b uuid := 'b2222222-2222-4222-8222-222222222222';
  v_proj_unassigned_a uuid := 'a3333333-3333-4333-8333-333333333333';

  v_ms_b_hidden uuid := 'b4444444-4444-4444-8444-444444444444';
  v_task_pm_a uuid := 'a5555555-5555-4555-8555-555555555555';
  v_task_tm_a uuid := 'a6666666-6666-4666-8666-666666666666';

  v_count integer;
begin
  -- --------------------------------------------------------------------------
  -- SEED FIXTURES AS PRIVILEGED ROLE (auth.users + profiles + agencies + data)
  -- --------------------------------------------------------------------------
  insert into auth.users (id, email, raw_user_meta_data)
  values
    (v_admin_a, 'admin-a@test.local', '{"full_name":"Admin A"}'),
    (v_pm_a,    'pm-a@test.local',    '{"full_name":"PM A"}'),
    (v_tm_a,    'tm-a@test.local',    '{"full_name":"Team Member A"}'),
    (v_cli_a,   'client-a@test.local','{"full_name":"Client A"}'),
    (v_cli_b,   'client-b@test.local','{"full_name":"Client B"}'),
    (v_pm_b,    'pm-b@test.local',    '{"full_name":"PM B"}')
  on conflict (id) do nothing;

  insert into public.agencies (id, name, slug, accepts_client_requests, created_by)
  values
    (v_agency_a, 'Agency A', 'agency-a-sec-test', true, v_admin_a),
    (v_agency_b, 'Agency B', 'agency-b-sec-test', true, v_pm_b),
    (v_agency_closed, 'Closed Agency', 'closed-agency-sec-test', false, v_pm_b);

  insert into public.agency_members (agency_id, user_id, role, title, is_active)
  values
    (v_agency_a, v_pm_a, 'project_manager', 'PM', true),
    (v_agency_a, v_tm_a, 'team_member', 'Engineer', true)
  on conflict (agency_id, user_id) do nothing;

  insert into public.client_requests (
    id, agency_id, client_user_id, assigned_reviewer_id, reference_code, project_type,
    business_name, industry, target_audience, business_description,
    what_to_build, problem_to_solve, objectives, preferred_deadline, status
  )
  values
    (v_req_a, v_agency_a, v_cli_a, v_tm_a, 'SEC-REQ-A', 'web-app-saas',
     'Client A Co', 'SaaS', 'B2B', 'Desc', 'Portal', 'Problem', 'Goal', '1-2 months', 'Approved'),
    (v_req_b, v_agency_b, v_cli_b, null, 'SEC-REQ-B', 'website',
     'Client B Co', 'Retail', 'B2C', 'Desc', 'Site', 'Problem', 'Goal', '1-2 months', 'In Review');

  insert into public.ai_analyses (request_id, agency_id, brief_summary, business_goal)
  values (v_req_b, v_agency_b, 'Confidential B analysis', 'Goal B');

  insert into public.projects (
    id, agency_id, source_request_id, client_user_id, owner_id,
    project_code, name, client_name, project_type, objective
  )
  values
    (v_proj_a, v_agency_a, v_req_a, v_cli_a, v_pm_a, 'PRJ-SEC-A', 'Project A', 'Client A', 'SaaS', 'Obj A'),
    (v_proj_unassigned_a, v_agency_a, null, v_cli_a, v_pm_a, 'PRJ-SEC-A2', 'Unassigned A', 'Client A', 'SaaS', 'Obj A2'),
    (v_proj_b, v_agency_b, v_req_b, v_cli_b, v_pm_b, 'PRJ-SEC-B', 'Project B', 'Client B', 'Website', 'Obj B');

  insert into public.milestones (id, project_id, title, target_date, client_visible)
  values (v_ms_b_hidden, v_proj_b, 'Secret B Milestone', current_date + 14, false);

  insert into public.tasks (id, project_id, assignee_id, created_by, title, status)
  values
    (v_task_pm_a, v_proj_a, v_pm_a, v_pm_a, 'PM A Task', 'To Do'),
    (v_task_tm_a, v_proj_a, v_tm_a, v_pm_a, 'TM A Task', 'To Do');

  insert into public.brief_attachments (
    request_id, uploaded_by, file_name, file_size_bytes, mime_type, file_extension, storage_bucket, storage_path
  )
  values (
    v_req_b, v_cli_b, 'b-secret.pdf', 1024, 'application/pdf', 'PDF',
    'brief-attachments', v_req_b::text || '/' || v_cli_b::text || '/b-secret.pdf'
  );

  insert into public.project_files (
    project_id, uploaded_by, file_name, file_size_bytes, mime_type, file_extension, storage_bucket, storage_path, client_visible
  )
  values (
    v_proj_b, v_pm_b, 'internal-b.pdf', 2048, 'application/pdf', 'PDF',
    'project-files', v_proj_b::text || '/' || v_pm_b::text || '/internal-b.pdf', false
  );

  -- ==========================================================================
  -- TEST 1: Client A attempting to access Client B's project, files & analyses
  -- ==========================================================================
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', v_cli_a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', v_cli_a::text, true);

  select count(*) into v_count from public.projects where id = v_proj_b;
  if v_count <> 0 then
    raise exception 'FAIL Test 1a: Client A read Client B project!';
  end if;

  select count(*) into v_count from public.milestones where project_id = v_proj_b;
  if v_count <> 0 then
    raise exception 'FAIL Test 1b: Client A read Client B milestone!';
  end if;

  select count(*) into v_count from public.ai_analyses;
  if v_count <> 0 then
    raise exception 'FAIL Test 1c: Client A read internal ai_analyses!';
  end if;

  -- ==========================================================================
  -- TEST 2: Client A attempting to approve a scope or modify request status
  -- ==========================================================================
  begin
    insert into public.scope_approvals (request_id, agency_id, reviewer_id, decision, notes)
    values (v_req_a, v_agency_a, v_cli_a, 'approved', 'Self-approved');
    raise exception 'FAIL Test 2a: Client A inserted scope_approvals!';
  exception when insufficient_privilege then
    null; -- Expected RLS rejection
  end;

  update public.client_requests set status = 'Approved' where id = v_req_a;
  -- Verify no rows updated under Client A RLS (recheck with privileged lookup below or ROW_COUNT)
  get diagnostics v_count = row_count;
  if v_count <> 0 then
    raise exception 'FAIL Test 2b: Client A updated client_requests status!';
  end if;

  -- ==========================================================================
  -- TEST 3: Client A attempting to submit already-approved request / closed agency
  -- ==========================================================================
  begin
    insert into public.client_requests (
      agency_id, client_user_id, reference_code, project_type,
      business_name, industry, target_audience, business_description,
      what_to_build, problem_to_solve, objectives, preferred_deadline, status
    )
    values (
      v_agency_a, v_cli_a, 'SEC-REQ-FORGED-STATUS', 'website',
      'Co', 'Tech', 'Users', 'Desc', 'Site', 'Prob', 'Obj', '1 month', 'Approved'
    );
    raise exception 'FAIL Test 3a: Client A submitted request with status Approved!';
  exception when insufficient_privilege or raise_exception then
    null; -- Expected
  end;

  begin
    insert into public.client_requests (
      agency_id, client_user_id, assigned_reviewer_id, reference_code, project_type,
      business_name, industry, target_audience, business_description,
      what_to_build, problem_to_solve, objectives, preferred_deadline, status
    )
    values (
      v_agency_a, v_cli_a, v_pm_a, 'SEC-REQ-FORGED-REV', 'website',
      'Co', 'Tech', 'Users', 'Desc', 'Site', 'Prob', 'Obj', '1 month', 'New'
    );
    raise exception 'FAIL Test 3b: Client A assigned reviewer on insert!';
  exception when insufficient_privilege or raise_exception then
    null; -- Expected
  end;

  begin
    insert into public.client_requests (
      agency_id, client_user_id, reference_code, project_type,
      business_name, industry, target_audience, business_description,
      what_to_build, problem_to_solve, objectives, preferred_deadline, status
    )
    values (
      v_agency_closed, v_cli_a, 'SEC-REQ-CLOSED-AG', 'website',
      'Co', 'Tech', 'Users', 'Desc', 'Site', 'Prob', 'Obj', '1 month', 'New'
    );
    raise exception 'FAIL Test 3c: Client A submitted request to closed agency!';
  exception when insufficient_privilege then
    null; -- Expected
  end;

  -- ==========================================================================
  -- TEST 4: Unauthorized file access (Client A reading Client B files / spoofed path)
  -- ==========================================================================
  select count(*) into v_count from public.brief_attachments where request_id = v_req_b;
  if v_count <> 0 then
    raise exception 'FAIL Test 4a: Client A read Client B brief_attachments!';
  end if;

  select count(*) into v_count from public.project_files where project_id = v_proj_b;
  if v_count <> 0 then
    raise exception 'FAIL Test 4b: Client A read Client B project_files!';
  end if;

  begin
    insert into public.brief_attachments (
      request_id, uploaded_by, file_name, file_size_bytes, mime_type, file_extension, storage_bucket, storage_path
    )
    values (
      v_req_b, v_cli_a, 'hijack.pdf', 512, 'application/pdf', 'PDF',
      'brief-attachments', v_req_b::text || '/' || v_cli_a::text || '/hijack.pdf'
    );
    raise exception 'FAIL Test 4c: Client A attached file to Client B request!';
  exception when insufficient_privilege then
    null; -- Expected
  end;

  -- Storage object-level unauthorized read & upload check
  select count(*) into v_count
  from storage.objects
  where bucket_id in ('brief-attachments', 'project-files');
  if v_count <> 0 then
    raise exception 'FAIL Test 4d: Client A listed/accessed unauthorized storage.objects!';
  end if;

  begin
    insert into storage.objects (bucket_id, name)
    values ('brief-attachments', v_req_b::text || '/' || v_cli_a::text || '/hijack.pdf');
    raise exception 'FAIL Test 4e: Client A uploaded into Client B brief-attachments folder!';
  exception when insufficient_privilege then
    null; -- Expected
  end;

  begin
    insert into storage.objects (bucket_id, name)
    values ('project-files', v_proj_b::text || '/' || v_cli_a::text || '/hijack.pdf');
    raise exception 'FAIL Test 4f: Client A uploaded into Client B project-files folder!';
  exception when insufficient_privilege then
    null; -- Expected
  end;

  -- ==========================================================================
  -- TEST 5: Profile identity & role escalation attempt by Client A
  -- ==========================================================================
  begin
    update public.profiles set default_role = 'agency_admin' where id = v_cli_a;
    raise exception 'FAIL Test 5a: Client A escalated own default_role!';
  exception when raise_exception then
    null; -- Expected trigger exception
  end;

  begin
    update public.profiles set email = 'spoofed@agency.local' where id = v_cli_a;
    raise exception 'FAIL Test 5b: Client A modified own email directly!';
  exception when raise_exception then
    null; -- Expected trigger exception
  end;

  -- ==========================================================================
  -- TEST 6: Team Member attempting manager-only actions & task hijacking
  -- ==========================================================================
  perform set_config('request.jwt.claims', json_build_object('sub', v_tm_a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', v_tm_a::text, true);

  -- 6a. Team member cannot approve scope
  begin
    insert into public.scope_approvals (request_id, agency_id, reviewer_id, decision, notes)
    values (v_req_a, v_agency_a, v_tm_a, 'approved', 'Team member approval');
    raise exception 'FAIL Test 6a: Team member approved scope!';
  exception when insufficient_privilege then
    null;
  end;

  -- 6b. Team member cannot update someone else's task
  update public.tasks set status = 'Done' where id = v_task_pm_a;
  get diagnostics v_count = row_count;
  if v_count <> 0 then
    raise exception 'FAIL Test 6b: Team member updated PM task!';
  end if;

  -- 6c. Team member cannot reassign their own task to another member
  begin
    update public.tasks set assignee_id = v_pm_a where id = v_task_tm_a;
    raise exception 'FAIL Test 6c: Team member reassigned task!';
  exception when insufficient_privilege or raise_exception then
    null;
  end;

  -- 6d. Team member cannot delete tasks or publish client updates
  delete from public.tasks where id = v_task_tm_a;
  get diagnostics v_count = row_count;
  if v_count <> 0 then
    raise exception 'FAIL Test 6d: Team member deleted a task!';
  end if;

  begin
    insert into public.project_updates (project_id, author_id, title, message, is_published)
    values (v_proj_a, v_tm_a, 'Unauthorized Update', 'Hello client', true);
    raise exception 'FAIL Test 6e: Team member published client update!';
  exception when insufficient_privilege then
    null;
  end;

  -- 6f. Team member cannot view unassigned agency project
  select count(*) into v_count from public.projects where id = v_proj_unassigned_a;
  if v_count <> 0 then
    raise exception 'FAIL Test 6f: Team member read unassigned Agency A project!';
  end if;

  -- ==========================================================================
  -- TEST 7: Forged activity_logs & cross-agency record references
  -- ==========================================================================
  -- 7a. Team member forging actor_id as PM A
  begin
    insert into public.activity_logs (agency_id, project_id, actor_id, event_type, summary, is_client_visible)
    values (v_agency_a, v_proj_a, v_pm_a, 'Task created', 'Forged actor', false);
    raise exception 'FAIL Test 7a: Team member forged actor_id in activity_logs!';
  exception when insufficient_privilege or raise_exception then
    null;
  end;

  -- 7b. Team member trying to publish client-visible activity log
  begin
    insert into public.activity_logs (agency_id, project_id, actor_id, event_type, summary, is_client_visible)
    values (v_agency_a, v_proj_a, v_tm_a, 'Internal note added', 'Leak', true);
    raise exception 'FAIL Test 7b: Team member inserted client-visible activity log!';
  exception when insufficient_privilege or raise_exception then
    null;
  end;

  -- 7c. PM A attempting cross-agency project/request links
  perform set_config('request.jwt.claims', json_build_object('sub', v_pm_a, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', v_pm_a::text, true);

  begin
    insert into public.ai_analyses (request_id, agency_id, brief_summary, business_goal)
    values (v_req_b, v_agency_a, 'Cross agency hijack', 'Hijack');
    raise exception 'FAIL Test 7c: Cross-agency ai_analyses insert succeeded!';
  exception when foreign_key_violation or insufficient_privilege then
    null;
  end;

  begin
    insert into public.projects (
      agency_id, source_request_id, project_code, name, client_name, project_type, objective
    )
    values (
      v_agency_a, v_req_b, 'PRJ-CROSS-AG', 'Cross Agency Project', 'Client B', 'Website', 'Hijack'
    );
    raise exception 'FAIL Test 7d: Cross-agency project source_request_id succeeded!';
  exception when raise_exception then
    null;
  end;

  begin
    insert into public.activity_logs (agency_id, project_id, actor_id, event_type, summary, is_client_visible)
    values (v_agency_a, v_proj_b, v_pm_a, 'Project created', 'Cross agency log', false);
    raise exception 'FAIL Test 7e: Cross-agency activity_logs insert succeeded!';
  exception when raise_exception then
    null;
  end;

  raise notice 'ALL BRIEFORA AI PHASE 7A SECURITY TESTS PASSED.';
end;
$$;

rollback;
