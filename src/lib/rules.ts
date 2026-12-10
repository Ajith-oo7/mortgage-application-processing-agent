import type { ApplicationData, RuleResults, RuleCheck, ApplicationOutcome } from './types';
import { DOCUMENT_LABELS, LOAN_TYPE_MIN_CREDIT } from './types';

const num = (v: string): number => {
  const n = parseFloat(String(v).replace(/[, $]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export function estimateMonthlyPayment(
  loanAmount: number,
  termYears: number,
  annualRate = 0.065
): number {
  if (loanAmount <= 0 || termYears <= 0) return 0;
  const n = termYears * 12;
  const r = annualRate / 12;
  return (loanAmount * r) / (1 - Math.pow(1 + r, -n));
}

export function runRules(app: ApplicationData): RuleResults {
  const age = num(app.applicant.age);
  const annualIncome = num(app.employment.annualIncome);
  const monthlyIncome = annualIncome / 12;
  const loanAmount = num(app.loan.loanAmount);
  const termYears = num(app.loan.loanTermYears);
  const propertyPrice = num(app.loan.propertyPrice);
  const downPayment = num(app.loan.downPayment);
  const creditScore = num(app.credit.creditScore);
  const monthlyDebts = num(app.credit.totalMonthlyDebts);

  const estimatedMonthlyPayment = estimateMonthlyPayment(loanAmount, termYears);
  const dtiPercent =
    monthlyIncome > 0
      ? ((monthlyDebts + estimatedMonthlyPayment) / monthlyIncome) * 100
      : Infinity;
  const loanType = app.loan.loanType || 'Conventional';
  const creditMinimum = LOAN_TYPE_MIN_CREDIT[loanType];
  const ltvPercent =
    propertyPrice > 0 ? ((loanAmount / propertyPrice) * 100) : Infinity;
  // The documents step stores the string 'Skipped' when a document is
  // skipped; that counts as missing, not as an uploaded file.
  const missingDocuments = (
    Object.keys(DOCUMENT_LABELS) as (keyof typeof DOCUMENT_LABELS)[]
  ).filter((k) => !app.documents[k] || app.documents[k] === 'Skipped');
  const creditBorderline =
    creditScore >= creditMinimum && creditScore < creditMinimum + 20;

  const checks: RuleCheck[] = [
    {
      id: 'age',
      label: 'Applicant age between 18 and 75',
      detail: `Reported age: ${age || '—'}`,
      passed: age >= 18 && age <= 75,
    },
    {
      id: 'credit',
      label: `Credit score at least ${creditMinimum} (${loanType} requirement)`,
      detail: `Credit score: ${creditScore || '—'} (minimum ${creditMinimum})`,
      passed: creditScore >= creditMinimum,
    },
    {
      id: 'dti',
      label: 'Debt-to-income ratio 43% or less',
      detail: `DTI: ${Number.isFinite(dtiPercent) ? dtiPercent.toFixed(1) + '%' : 'n/a'} — monthly debts $${monthlyDebts.toLocaleString()} + est. mortgage $${estimatedMonthlyPayment.toLocaleString(undefined, { maximumFractionDigits: 0 })} against monthly income $${monthlyIncome.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      passed: dtiPercent <= 43,
    },
    {
      id: 'ltv',
      label: 'Loan-to-value ratio 97% or less',
      detail: `LTV: ${Number.isFinite(ltvPercent) ? ltvPercent.toFixed(1) + '%' : 'n/a'} — loan $${loanAmount.toLocaleString()} against property $${propertyPrice.toLocaleString()}`,
      passed: ltvPercent <= 97,
    },
    {
      id: 'documents',
      label: 'All 4 documents uploaded for straight approval',
      detail:
        missingDocuments.length === 0
          ? 'All documents received.'
          : `Missing: ${missingDocuments.map((k) => DOCUMENT_LABELS[k]).join(', ')}`,
      passed: missingDocuments.length === 0,
    },
  ];

  // Missing documents are not a denial; they go to human review below.
  const denialReasons = checks
    .filter((c) => !c.passed && c.id !== 'documents')
    .map((c) => c.label);

  const reviewReasons: string[] = [];
  if (loanAmount > 1_000_000) {
    reviewReasons.push(`Loan amount of $${loanAmount.toLocaleString()} exceeds $1,000,000`);
  }
  if (creditBorderline) {
    reviewReasons.push(
      `Credit score ${creditScore} is borderline (within 20 points above the ${loanType} minimum of ${creditMinimum})`
    );
  }
  if (dtiPercent > 40 && dtiPercent <= 43) {
    reviewReasons.push(
      `Debt-to-income ratio of ${dtiPercent.toFixed(1)}% is between 40% and 43%`
    );
  }
  if (missingDocuments.length > 0) {
    reviewReasons.push(
      `Missing documents: ${missingDocuments.map((k) => DOCUMENT_LABELS[k]).join(', ')}`
    );
  }
  const requiresReview = reviewReasons.length > 0;

  let outcome: ApplicationOutcome;
  if (denialReasons.length > 0) {
    outcome = 'Denied';
  } else if (requiresReview) {
    outcome = 'Pending Internal Review';
  } else {
    outcome = 'Approved';
  }

  return {
    checks,
    monthlyIncome,
    estimatedMonthlyPayment,
    dtiPercent,
    ltvPercent,
    creditMinimum,
    creditBorderline,
    missingDocuments,
    requiresReview,
    reviewReasons,
    denialReasons,
    outcome,
  };
}
