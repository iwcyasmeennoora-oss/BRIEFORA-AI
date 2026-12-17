# BRIEFORA AI — Supabase Database Foundation (Phase 7A)

This directory contains the PostgreSQL relational schema, cross-agency integrity triggers, private storage policies, and security verification suite for **BRIEFORA AI**.

> **Phase 7A Scope Notice**: No SQL has been executed automatically, no service-role keys are exposed or requested, and the existing React frontend (Phases 1–6) continues running in temporary in-session demo mode until Phase 7B begins.

---

## 1. Environment Configuration

Your Supabase Project URL and publishable/anon key belong in client environment configuration (`.env` locally, never committed to git):

- `VITE_SUPABASE_URL` — Project URL (`https://<your-project-ref>.supabase.co`)
- `VITE_SUPABASE_ANON_KEY` — Public publishable / anon key (safe for browser use with PostgreSQL RLS enforced)

> Never expose, commit, or request service-role/admin keys in frontend code or documentation, and never connect to unrelated projects (such as VIRELEO Assist).

---

## 2. Database & Private Storage Setup (Manual Execution)

1. Open your dedicated **BRIEFORA AI** Supabase project dashboard.
2. In **Authentication → Providers**, verify **Email** authentication is enabled.
3. Open **SQL Editor → New Query**.
4. Paste the entire contents of `supabase/schema.sql` and run it once (requires Supabase PostgreSQL 15+ for column-targeted `ON DELETE SET NULL (analysis_id)` / `(milestone_id)` on composite foreign keys).
   - This creates all **16 tables** in `public` with RLS enabled, security triggers, hardened `SECURITY DEFINER` helpers (with explicit `REVOKE`/`GRANT`), and the two **private** Storage buckets (`brief-attachments`, `project-files`) with `storage.objects` RLS policies.
5. Verify in **Table Editor** that all **16 tables** exist in `public` with RLS enabled:
   1. `profiles`
   2. `agencies`
   3. `agency_members`
   4. `client_requests`
   5. `brief_attachments`
   6. `ai_analyses`
   7. `scope_approvals`
   8. `projects`
   9. `milestones`
   10. `tasks`
   11. `task_comments`
   12. `project_updates`
   13. `clarifications`
   14. `project_comments`
   15. `project_files`
   16. `activity_logs`
6. Verify in **Storage → Buckets** that both `brief-attachments` and `project-files` show **Public = false** (Private), 5 MB file size limit, and allowed MIME types (`PDF`, `DOCX`, `PNG`, `JPG`, `JPEG`).

---

## 3. Private Storage Path & Ownership Rules

Both `brief-attachments` and `project-files` are strictly private (`public = false`) and enforce `<parent_uuid>/<uploader_uuid>/<filename>` storage paths:

- **`brief-attachments`**: `<request_id>/<auth.uid()>/<filename>`
  - Only the owning client or an agency manager for that request can upload.
  - Only the owning client, agency manager, or active assigned reviewer can read/download.
  - Metadata row in `public.brief_attachments` is required for download authorization.
- **`project-files`**: `<project_id>/<auth.uid()>/<filename>`
  - Only authorized project staff or the owning project client can upload (`client_visible = true` for client uploads; team members upload `client_visible = false` unless managed by a PM/Admin).
  - Clients can read/download only files where `client_visible = true` on their own projects.

---

## 4. Role & Permission Matrix

| Role | Scope & Requests | Projects & Tasks | Client Portal, Logs & Files |
| :--- | :--- | :--- | :--- |
| **Agency Admin** (`agency_admin`) | Full access to agency requests, AI analyses, scope approvals/rejections, and `agency_members` management. | Full access to all agency projects, milestones, tasks, updates, and deletions. | Full access to publish updates, toggle client visibility, log client-visible activity, and moderate files/comments. |
| **Project Manager** (`project_manager`) | Review/manage requests, edit AI analyses, add internal notes, and record `approved`/`rejected` scope decisions. | Create/manage agency projects, milestones, tasks (including assignment), and publish client updates. | Post client-visible comments/updates, log client-visible activity, ask clarifications, and manage shared files. |
| **Team Member** (`team_member`) | View only requests assigned to them (`assigned_reviewer_id`), add internal notes or clarification requests; **cannot** approve/reject scopes. | Access **only authorized projects** (owner or task assignee). Can update **only tasks assigned to themselves** without reassigning `assignee_id` or deleting tasks. | Post internal comments/activity logs (`is_client_visible = false`) on authorized projects/requests; **cannot** publish client-visible updates, comments, or logs. |
| **Client** (`client`) | Submit requests strictly with `status = 'New'`, `assigned_reviewer_id = null`, `rejection_reason = null`, into agencies accepting requests; view only their own briefs/attachments. **Never** sees `ai_analyses` or `scope_approvals`. | View only their own `projects` and `milestones` where `client_visible = true`. **Never** sees internal `tasks` or `task_comments`. | View only `is_published = true` updates, `client_visible = true` files, `is_client_visible = true` comments/logs, and answer their own `clarifications` (question text locked). |

---

## 5. Running the SQL Security Tests

After applying `supabase/schema.sql`, verify all security boundaries in **SQL Editor → New Query**:

1. Copy the entire contents of `supabase/security_tests.sql` and run it.
2. The script executes inside `BEGIN; ... ROLLBACK;` so **zero test rows remain** in your database.
3. Confirm the query succeeds with the notice:
   `ALL BRIEFORA AI PHASE 7A SECURITY TESTS PASSED.`

Tested attack scenarios:
- Client A reading Client B's project, milestones, or internal `ai_analyses`.
- Client A attempting to insert a scope approval or update `client_requests.status`.
- Client A attempting to submit a request with pre-set `'Approved'` status, `assigned_reviewer_id`, or into a closed agency (`accepts_client_requests = false`).
- Client A attempting cross-user file reads or hijacked attachment inserts.
- Client A attempting to modify protected `profiles.default_role` or `profiles.email`.
- Team member attempting manager-only scope approvals, updating/reassigning another member's task, deleting tasks, publishing client updates, or viewing unassigned agency projects.
- Forged `activity_logs.actor_id`, unauthorized `is_client_visible = true` logs, and cross-agency foreign-key links across `ai_analyses`, `projects`, and `activity_logs`.
