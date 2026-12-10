import type { SubmittedApplication } from './types';
import { DOCUMENT_LABELS } from './types';

const money = (n: number) =>
  '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });

export function buildReport(sub: SubmittedApplication, officerDecision: string): string {
  const a = sub.application;
  const r = sub.ruleResults;
  const line = '='.repeat(64);
  const docs = (Object.keys(DOCUMENT_LABELS) as (keyof typeof DOCUMENT_LABELS)[])
    .map(
      (k) =>
        `  - ${DOCUMENT_LABELS[k]}: ${a.documents[k] ? a.documents[k] : 'NOT PROVIDED (skipped)'}`
    )
    .join('\n');

  const checks = r.checks
    .map(
      (c) =>
        `  [${c.passed ? 'PASS' : 'FAIL'}] ${c.label}\n        ${c.detail}`
    )
    .join('\n');

  return [
    line,
    'AVILA BANK',
    'MORTGAGE APPLICATION DECISION REPORT',
    line,
    '',
    `Reference:  ${sub.reference}`,
    `Submitted:  ${new Date(sub.created_at).toLocaleString()}`,
    `Status:     ${sub.status.replace('_', ' ').toUpperCase()}`,
    '',
    line,
    'APPLICANT SUMMARY',
    line,
    `  Full name:          ${a.applicant.fullName}`,
    `  Age:                ${a.applicant.age}`,
    `  Email:              ${a.applicant.email}`,
    `  Phone:              ${a.applicant.phone}`,
    '',
    'EMPLOYMENT & INCOME',
    '',
    `  Employment status:  ${a.employment.employmentStatus || '—'}`,
    `  Employer:           ${a.employment.employerName || '—'}`,
    `  Annual income:      ${money(Number(a.employment.annualIncome) || 0)}`,
    `  Years at job:       ${a.employment.yearsAtJob || '—'}`,
    '',
    'LOAN DETAILS',
    '',
    `  Loan type:          ${a.loan.loanType}`,
    `  Loan amount:        ${money(Number(a.loan.loanAmount) || 0)}`,
    `  Loan term:          ${a.loan.loanTermYears} years`,
    `  Property price:     ${money(Number(a.loan.propertyPrice) || 0)}`,
    `  Down payment:       ${money(Number(a.loan.downPayment) || 0)}`,
    '',
    'CREDIT & DEBTS',
    '',
    `  Credit score:       ${a.credit.creditScore}`,
    `  Total monthly debts:${money(Number(a.credit.totalMonthlyDebts) || 0)}`,
    '',
    'DOCUMENTS',
    '',
    docs,
    '',
    line,
    'RULE CHECK RESULTS',
    line,
    `  Estimated monthly payment: ${money(r.estimatedMonthlyPayment)}`,
    `  Debt-to-income ratio:      ${Number.isFinite(r.dtiPercent) ? r.dtiPercent.toFixed(1) + '%' : 'n/a'}`,
    `  Loan-to-value ratio:       ${Number.isFinite(r.ltvPercent) ? r.ltvPercent.toFixed(1) + '%' : 'n/a'}`,
    `  Credit score minimum:      ${r.creditMinimum} (${a.loan.loanType})`,
    '',
    checks,
    '',
    r.reviewReasons.length > 0
      ? '  FLAGGED FOR INTERNAL REVIEW:\n' +
        r.reviewReasons.map((s) => `    - ${s}`).join('\n')
      : '  Not flagged for internal review.',
    '',
    line,
    'FINAL DECISION',
    line,
    `  ${officerDecision.toUpperCase()}`,
    '',
    sub.officer_name
      ? `  Decided by:  ${sub.officer_name}\n  Officer note: ${sub.officer_note || '—'}\n  Decided at:  ${
          sub.decided_at ? new Date(sub.decided_at).toLocaleString() : '—'
        }`
      : '  (Automated decision — no human officer involvement.)',
    '',
    line,
    'This report was generated automatically by the Mortgage',
    'Application Processing Agent. Decisions on applications flagged',
    'for internal review were made by a human loan officer.',
    line,
  ].join('\n');
}

export function downloadReport(sub: SubmittedApplication, officerDecision: string) {
  const text = buildReport(sub, officerDecision);
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sub.reference}-decision-report.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
