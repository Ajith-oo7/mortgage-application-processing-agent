export type EmploymentStatus =
  | 'Employed'
  | 'Self-Employed'
  | 'Retired'
  | 'Unemployed';

export type LoanType = 'Conventional' | 'FHA' | 'VA' | 'Jumbo';

export type DocumentKey = 'governmentId' | 'payStubs' | 'taxReturn' | 'bankStatements';

export type ApplicationOutcome =
  | 'Approved'
  | 'Conditional Approval'
  | 'Pending Internal Review'
  | 'Approved (by Officer)'
  | 'Denied (by Officer)'
  | 'Denied';

export interface ApplicantDetails {
  fullName: string;
  age: string;
  email: string;
  phone: string;
}

export interface EmploymentIncome {
  employmentStatus: EmploymentStatus | '';
  employerName: string;
  annualIncome: string;
  yearsAtJob: string;
}

export interface LoanDetails {
  loanAmount: string;
  loanType: LoanType | '';
  loanTermYears: string;
  propertyPrice: string;
  downPayment: string;
}

export interface CreditDebts {
  creditScore: string;
  totalMonthlyDebts: string;
}

export interface Documents {
  governmentId: string | null;
  payStubs: string | null;
  taxReturn: string | null;
  bankStatements: string | null;
}

export interface ApplicationData {
  applicant: ApplicantDetails;
  employment: EmploymentIncome;
  loan: LoanDetails;
  credit: CreditDebts;
  documents: Documents;
}

export interface RuleCheck {
  id: string;
  label: string;
  detail: string;
  passed: boolean;
}

export interface RuleResults {
  checks: RuleCheck[];
  monthlyIncome: number;
  estimatedMonthlyPayment: number;
  dtiPercent: number;
  ltvPercent: number;
  creditMinimum: number;
  creditBorderline: boolean;
  missingDocuments: DocumentKey[];
  requiresReview: boolean;
  reviewReasons: string[];
  denialReasons: string[];
  outcome: ApplicationOutcome;
}

export interface OfficerDecision {
  decision: 'approved' | 'denied';
  note: string;
  officerName: string;
  decidedAt: string;
}

export interface SubmittedApplication {
  id: string;
  reference: string;
  application: ApplicationData;
  ruleResults: RuleResults;
  status: 'pending_review' | 'approved' | 'conditional' | 'denied';
  officer_name: string | null;
  officer_note: string | null;
  decided_at: string | null;
  created_at: string;
}

export const DOCUMENT_LABELS: Record<DocumentKey, string> = {
  governmentId: 'Government ID',
  payStubs: 'Pay Stubs',
  taxReturn: 'Tax Return',
  bankStatements: 'Bank Statements',
};

export const LOAN_TYPE_MIN_CREDIT: Record<LoanType, number> = {
  Conventional: 620,
  FHA: 580,
  VA: 580,
  Jumbo: 620,
};

export function emptyApplication(): ApplicationData {
  return {
    applicant: { fullName: '', age: '', email: '', phone: '' },
    employment: {
      employmentStatus: '',
      employerName: '',
      annualIncome: '',
      yearsAtJob: '',
    },
    loan: {
      loanAmount: '',
      loanType: '',
      loanTermYears: '',
      propertyPrice: '',
      downPayment: '',
    },
    credit: { creditScore: '', totalMonthlyDebts: '' },
    documents: {
      governmentId: null,
      payStubs: null,
      taxReturn: null,
      bankStatements: null,
    },
  };
}
