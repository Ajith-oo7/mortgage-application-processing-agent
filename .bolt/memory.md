# Project memory

## Product intent & audience

- **Mortgage Application Processing Agent** — a bank-facing web app for processing loan applications end to end.
- Audience: bank applicants filling out applications plus internal loan officers reviewing flagged cases.
- Core flows: multi-step applicant wizard → business rules engine on submit → human-in-the-loop review panel → final outcome screen with downloadable report.

## Brand personality & voice

- Fictional bank branding: **"Meridian National Bank"** — clean, professional, trustworthy banking tone.
- Copy is precise and compliance-flavored (exact numbers, pass/fail reasons, exact decision labels: Approved / Denied / Conditional Approval / Pending Internal Review).

## Visual design & UX direction

- Professional banking style, not generic/cookie-cutter; production-quality feel.
- Step wizard with a **progress bar** showing current step across six screens: Applicant Details → Employment & Income → Loan Details → Credit & Debts → Document Upload → Review.
- Per-step validation before advancing; review screen surfaces all entered data before submit.
- Document upload step: four doc types (Government ID, Pay stubs, Tax return, Bank statements), shows uploaded file names, each doc optionally skippable.
- Internal review panel with officer name, note field, Approve/Deny actions; officer decision overrides to become final outcome.
- Rule results shown as pass/fail with exact computed numbers (DTI, LTV, credit margin).
- Outcome screen includes a **Download Report** button producing a text report (applicant summary, rule check results, final decision).
- Built with Tailwind + lucide-react icons; `@/` alias module imports.

## Decisions, constraints & rationale

- Rules engine implemented as a dedicated module (`src` logic files for types, rules, report generation) — testable and separate from UI.
- Credit minimums: 620 Conventional/Jumbo, 580 FHA/VA. Age 18–75. DTI ≤ 43% (monthly debts + estimated monthly mortgage payment ÷ monthly income; estimated payment shown on screen). LTV ≤ 97%.
- All 4 documents required for straight approval; missing-docs-only gap yields **Conditional Approval**.
- Human review triggers (any one): loan > $1,000,000; credit score within 20 pts above the loan-type minimum; DTI between 40–43%; any document missing.
- Denied outcome lists every failed rule as explicit reasons.
- Applications and officer decisions persisted to Supabase; uploaded files record **file names only** (files not stored), so state survives reloads without binary storage.

## Open questions & assumptions

- Estimated monthly mortgage payment calculation is heuristic (shown on screen) — actual amortization method not user-specified.
- Officer identity is self-entered (no auth); fine for demo, would need auth for production.
- "Download Report" produces a text file; printable/PDF variant not confirmed as needed.
- Assumed Jumbo follows the 620 Conventional minimum since no separate threshold was specified.