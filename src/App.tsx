import { useState } from 'react';
import type { ApplicationData, SubmittedApplication } from '@/lib/types';
import { emptyApplication } from '@/lib/types';
import { runRules } from '@/lib/rules';
import { saveApplication } from '@/lib/supabase';
import ProgressBar from '@/components/ProgressBar';
import StepApplicant from '@/components/StepApplicant';
import StepEmployment from '@/components/StepEmployment';
import StepLoan from '@/components/StepLoan';
import StepCredit from '@/components/StepCredit';
import StepDocuments from '@/components/StepDocuments';
import StepReview from '@/components/StepReview';
import InternalReviewPanel from '@/components/InternalReviewPanel';
import OutcomeScreen from '@/components/OutcomeScreen';
import {
  Landmark,
  ArrowRight,
  ArrowLeft,
  Loader2,
  AlertTriangle,
} from 'lucide-react';

const TOTAL_STEPS = 5; // wizard steps before review; index 5 = review screen

export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<ApplicationData>(emptyApplication);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submission, setSubmission] = useState<SubmittedApplication | null>(null);

  const fieldError = (field: string) => errors[field];

  const validateStep = (s: number): boolean => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!data.applicant.fullName.trim())
        e.fullName = 'Full name is required.';
      const age = Number(data.applicant.age);
      if (!data.applicant.age) e.age = 'Age is required.';
      else if (!Number.isInteger(age) || age <= 0)
        e.age = 'Enter a valid age.';
      if (!/^\S+@\S+\.\S+$/.test(data.applicant.email))
        e.email = 'Enter a valid email address.';
      if (!data.applicant.phone.trim()) e.phone = 'Phone number is required.';
    }
    if (s === 1) {
      if (!data.employment.employmentStatus)
        e.employmentStatus = 'Select an employment status.';
      if (!data.employment.employerName.trim())
        e.employerName = 'Employer name is required.';
      const income = Number(data.employment.annualIncome);
      if (!data.employment.annualIncome || income <= 0)
        e.annualIncome = 'Enter a valid annual income.';
      if (
        data.employment.yearsAtJob === '' ||
        Number(data.employment.yearsAtJob) < 0
      )
        e.yearsAtJob = 'Enter years at current job.';
    }
    if (s === 2) {
      if (!data.loan.loanType) e.loanType = 'Select a loan type.';
      if (!Number(data.loan.loanAmount)) e.loanAmount = 'Enter a loan amount.';
      if (!Number(data.loan.loanTermYears))
        e.loanTermYears = 'Select a loan term.';
      if (!Number(data.loan.propertyPrice))
        e.propertyPrice = 'Enter the property price.';
      if (data.loan.downPayment === '')
        e.downPayment = 'Enter the down payment (0 if none).';
    }
    if (s === 3) {
      const score = Number(data.credit.creditScore);
      if (!data.credit.creditScore || score < 300 || score > 850)
        e.creditScore = 'Enter a credit score between 300 and 850.';
      if (
        data.credit.totalMonthlyDebts === '' ||
        Number(data.credit.totalMonthlyDebts) < 0
      )
        e.totalMonthlyDebts = 'Enter total monthly debts (0 if none).';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  };

  const back = () => setStep((s) => Math.max(s - 1, 0));

  const submit = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const ruleResults = runRules(data);
      const status =
        ruleResults.outcome === 'Approved'
          ? 'approved'
          : ruleResults.outcome === 'Denied'
            ? 'denied'
            : 'pending_review';
      const reference = `APP-${new Date().getFullYear()}-${String(
        Math.floor(Math.random() * 9000) + 1000
      )}`;
      const row = await saveApplication({
        reference,
        application: data,
        rule_results: ruleResults,
        status,
      });
      setSubmission(row);
    } catch {
      setSubmitError(
        'We could not save the application. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const restart = () => {
    setData(emptyApplication());
    setErrors({});
    setSubmission(null);
    setStep(0);
  };

  const stepTitles = [
    'Applicant Details',
    'Employment & Income',
    'Loan Details',
    'Credit & Debts',
    'Document Upload',
    'Review & Submit',
  ];
  const stepSubtitle = [
    'Tell us who is applying for the mortgage.',
    'Your employment situation and earnings.',
    'The mortgage you are requesting.',
    'Your credit profile and existing obligations.',
    'Supporting documents for underwriting.',
    'Confirm your information and submit.',
  ];

  const currentStep = submission ? null : (
    <>
      <div className="mb-8 text-center">
        <p className="text-[11px] uppercase tracking-[0.2em] text-champagne-600 font-medium">
          Avila Bank
        </p>
        <h2 className="font-serif text-3xl font-semibold text-stone-800 mt-1">
          {stepTitles[step]}
        </h2>
        <div className="mx-auto mt-3 h-px w-16 bg-champagne-400" />
        <p className="text-sm text-stone-500 mt-3">{stepSubtitle[step]}</p>
      </div>

        {step === 0 && (
          <StepApplicant
            value={data.applicant}
            onChange={(v) => setData({ ...data, applicant: v })}
            fieldError={fieldError}
          />
        )}
        {step === 1 && (
          <StepEmployment
            value={data.employment}
            onChange={(v) => setData({ ...data, employment: v })}
            fieldError={fieldError}
          />
        )}
        {step === 2 && (
          <StepLoan
            value={data.loan}
            onChange={(v) => setData({ ...data, loan: v })}
            fieldError={fieldError}
          />
        )}
        {step === 3 && (
          <StepCredit
            value={data.credit}
            onChange={(v) => setData({ ...data, credit: v })}
            fieldError={fieldError}
          />
        )}
        {step === 4 && (
          <StepDocuments
            value={data.documents}
            onChange={(v) => setData({ ...data, documents: v })}
          />
        )}
        {step === 5 && <StepReview data={data} />}

        {submitError && (
          <div className="mt-5 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
            <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
            {submitError}
          </div>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-ivory-300 pt-5">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className="inline-flex items-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:border-champagne-400 hover:text-champagne-800 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          {step < TOTAL_STEPS ? (
            <button
              type="button"
              onClick={next}
              className="inline-flex items-center gap-2 rounded-md bg-stone-800 px-5 py-2.5 text-sm font-semibold tracking-wide text-ivory-100 hover:bg-stone-700 transition"
            >
              Continue <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-md bg-sage-700 px-5 py-2.5 text-sm font-semibold tracking-wide text-ivory-50 hover:bg-sage-800 transition disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4" />
              )}
              Submit Application
            </button>
          )}
        </div>
      </>
    );

  return (
    <div className="min-h-screen bg-ivory-100">
      <header className="border-b border-ivory-300 bg-ivory-50">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-champagne-400 bg-white text-champagne-600">
              <Landmark className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="font-serif text-lg font-semibold leading-tight tracking-wide text-stone-800">
                Avila Bank
              </p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-stone-500">
                Private Mortgage Services
              </p>
            </div>
          </div>
          <span className="hidden sm:inline rounded-full border border-champagne-200 bg-champagne-50 px-3 py-1 text-xs font-medium text-champagne-800">
            Secure Application Portal
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        {submission ? (
          <div className="rounded-xl border border-ivory-300 bg-white p-6 shadow-sm sm:p-8">
            <OutcomeScreen
              submission={submission}
              onRestart={restart}
            />
            {submission.status === 'pending_review' && (
              <div className="mt-8 border-t border-ivory-300 pt-6">
                <InternalReviewPanel
                  submission={submission}
                  onDecided={setSubmission}
                />
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-ivory-300 bg-white p-6 shadow-sm sm:p-8">
            <ProgressBar current={step} />
            <div className="mt-8">{currentStep}</div>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-stone-400">
          All applications are evaluated under Avila Bank lending
          policy. Automated checks assist but do not replace officer judgment.
        </p>
      </main>
    </div>
  );
}
