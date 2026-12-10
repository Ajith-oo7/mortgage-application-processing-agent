/*
# Create mortgage_applications table

1. Plain-English summary
This table stores every mortgage application submitted through the bank's
Mortgage Application Processing Agent: the applicant's answers, the automated
rule-check results, the current status, and the human officer's final
decision and note.

2. New Tables
- `mortgage_applications`
  - `id` (uuid, primary key, auto-generated)
  - `reference` (text, unique, human-readable reference like APP-2026-0001)
  - `application` (jsonb) — all answers collected in the wizard (applicant, employment, loan, credit/debts, documents)
  - `rule_results` (jsonb) — output of the business rules engine (each check, pass/fail, computed ratios)
  - `status` (text) — 'pending_review' | 'approved' | 'conditional' | 'denied'
  - `officer_name` (text, nullable) — name of the reviewing officer
  - `officer_note` (text, nullable) — note typed by the officer
  - `decided_at` (timestamptz, nullable) — when the officer decided
  - `created_at` (timestamp)

3. Modified Tables
- None.

4. Security
- Enable RLS on `mortgage_applications`.
- Grant SELECT/INSERT/UPDATE to `anon` and `authenticated` (single-tenant tool with no sign-in).
- Policies allow anon + authenticated CRUD because this is an intentionally
  shared internal banking tool with no user accounts.

5. Notes
- No destructive operations. Safe to re-run (IF NOT EXISTS / DROP POLICY IF EXISTS).
*/

CREATE TABLE IF NOT EXISTS mortgage_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text UNIQUE NOT NULL,
  application jsonb NOT NULL,
  rule_results jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending_review',
  officer_name text,
  officer_note text,
  decided_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE mortgage_applications ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON mortgage_applications TO anon, authenticated;

DROP POLICY IF EXISTS "apps_select" ON mortgage_applications;
CREATE POLICY "apps_select" ON mortgage_applications
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "apps_insert" ON mortgage_applications;
CREATE POLICY "apps_insert" ON mortgage_applications
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "apps_update" ON mortgage_applications;
CREATE POLICY "apps_update" ON mortgage_applications
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
