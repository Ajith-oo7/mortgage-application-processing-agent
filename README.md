# Avila Bank — Mortgage Application Processing Agent

Proof of concept built for AI 600 (Intro to Artificial Intelligence) at Avila University, using vibe coding on the Bolt.new AI app-building platform.

**Live app:** https://mortgage-application-wf1h.bolt.host
**Coding environment:** https://bolt.new/~/sb1-aym3mil4

## What it does

An autonomous mortgage application processing agent for a fictional bank, Avila Bank:

1. **Interactive collection (5 steps + review):** applicant details, employment and income, loan details, credit and debts, and document uploads (Government ID, Pay Stubs, Tax Return, Bank Statements), each with the option to skip.
2. **Business rules engine:** applicant age 18–75; credit score at least 620 (Conventional/Jumbo) or 580 (FHA/VA); debt-to-income ratio 43% or less; loan-to-value ratio 97% or less; all 4 documents required for straight approval.
3. **Human-in-the-loop review:** loan amount over $1,000,000, borderline credit score, DTI between 40% and 43%, or missing documents send the application to an internal review panel where an officer adds a note and approves or denies.
4. **Final outcome and report:** Approved, Denied (with reasons), or Pending Internal Review on screen, with a downloadable decision report.

## Tech

React + TypeScript + Vite + Tailwind CSS, with Supabase for application storage. The rules engine lives in `src/lib/rules.ts`; the outcome screen is `src/components/OutcomeScreen.tsx`; the officer panel is `src/components/InternalReviewPanel.tsx`.

## Run locally

```bash
npm install
npm run dev
```

Requires `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in a `.env` file for saving applications.
