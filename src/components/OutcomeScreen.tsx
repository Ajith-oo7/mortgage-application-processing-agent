import type { SubmittedApplication } from '@/lib/types';
import { DOCUMENT_LABELS } from '@/lib/types';
import { downloadReport } from '@/lib/report';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  Download,
  RotateCcw,
} from 'lucide-react';

interface Props {
  submission: SubmittedApplication;
  onRestart: () => void;
}

export default function OutcomeScreen({ submission, onRestart }: Props) {
  const r = submission.ruleResults;
  const a = submission.application;

  const isDenied = submission.status === 'denied';
  const isApproved = submission.status === 'approved';
  const isConditional = submission.status === 'conditional';

  const title = isDenied
    ? submission.officer_name
      ? 'Denied (by Officer)'
      : 'Denied'
    : isApproved
      ? submission.officer_name
        ? 'Approved (by Officer)'
        : 'Approved'
      : isConditional
        ? 'Conditional Approval'
        : 'Pending Internal Review';

  const decisionText = title;

  const BannerIcon = isDenied ? XCircle : isApproved || isConditional ? CheckCircle2 : Clock;
  const bannerCls = isDenied
    ? 'border-rose-200 bg-rose-50/70 text-rose-900'
    : isApproved || isConditional
      ? 'border-sage-300 bg-sage-50 text-sage-900'
      : 'border-champagne-300 bg-champagne-50 text-champagne-900';
  const iconCls = isDenied
    ? 'bg-rose-100 text-rose-700'
    : isApproved || isConditional
      ? 'bg-sage-100 text-sage-700'
      : 'bg-champagne-100 text-champagne-700';

  return (
    <div className="space-y-6">
      <div className="text-center pb-2">
        <p className="text-[11px] uppercase tracking-[0.2em] text-champagne-600 font-medium">
          Avila Bank
        </p>
        <h2 className="font-serif text-2xl font-semibold text-stone-800 mt-1">
          Application Outcome
        </h2>
        <div className="mx-auto mt-3 h-px w-16 bg-champagne-400" />
      </div>

      <div className={`rounded-lg border p-5 ${bannerCls}`}>
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${iconCls}`}
          >
            <BannerIcon className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-serif text-xl font-semibold">{title}</h3>
            <p className="mt-1 text-sm">
              Application{' '}
              <span className="font-semibold">{submission.reference}</span> for{' '}
              <span className="font-semibold">{a.applicant.fullName}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Rule check results */}
      <div className="rounded-lg border border-ivory-300 bg-white p-5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-champagne-700 border-b border-ivory-200 pb-2 mb-3">
          Automated Rule Check Results
        </h3>
        <ul className="space-y-3">
          {r.checks.map((c) => (
            <li key={c.id} className="flex items-start gap-3">
              {c.passed ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-sage-600 mt-0.5" />
              ) : (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
              )}
              <div>
                <p
                  className={`text-sm font-medium ${
                    c.passed ? 'text-stone-800' : 'text-rose-900'
                  }`}
                >
                  {c.label}
                </p>
                <p className="text-xs text-stone-500 mt-0.5">{c.detail}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t border-ivory-200 pt-4 text-center">
          {[
            ['Est. monthly payment', '$' + Math.round(r.estimatedMonthlyPayment).toLocaleString()],
            ['DTI ratio', Number.isFinite(r.dtiPercent) ? r.dtiPercent.toFixed(1) + '%' : 'n/a'],
            ['LTV ratio', Number.isFinite(r.ltvPercent) ? r.ltvPercent.toFixed(1) + '%' : 'n/a'],
            ['Credit minimum', String(r.creditMinimum)],
          ].map(([label, val]) => (
            <div key={label} className="rounded-md bg-ivory-100 px-2 py-2">
              <p className="text-[11px] text-stone-500">{label}</p>
              <p className="text-sm font-semibold text-stone-800">{val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Denial reasons */}
      {isDenied && r.denialReasons.length > 0 && (
        <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-5">
          <h3 className="font-semibold text-rose-900 mb-2">
            Reasons for denial
          </h3>
          <ul className="space-y-1.5">
            {r.denialReasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2 text-sm text-rose-900">
                <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                {reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Conditional approval reasons */}
      {isConditional && (
        <div className="rounded-lg border border-champagne-300 bg-champagne-50 p-5">
          <h3 className="font-semibold text-champagne-900 mb-2">
            Approval conditions
          </h3>
          <ul className="space-y-1.5 text-sm text-champagne-900">
            <li>
              Approval is contingent on receipt of:{' '}
              <strong>
                {r.missingDocuments.map((k) => DOCUMENT_LABELS[k]).join(', ')}
              </strong>
              .
            </li>
            <li>
              The loan officer must verify the outstanding items before final
              commitment.
            </li>
          </ul>
        </div>
      )}

      {/* Human review */}
      {submission.status === 'pending_review' && (
        <div className="rounded-lg border border-champagne-300 bg-champagne-50 p-5">
          <h3 className="font-semibold text-champagne-900 mb-2">
            Pending Internal Review — awaiting human decision
          </h3>
          <ul className="space-y-1.5 text-sm text-champagne-900">
            {r.reviewReasons.map((reason) => (
              <li key={reason} className="flex items-start gap-2">
                <Clock className="h-4 w-4 shrink-0 mt-0.5 text-champagne-600" />
                {reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      {submission.officer_name && (
        <div className="rounded-lg border border-ivory-300 bg-ivory-100 p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-champagne-300 bg-white text-champagne-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-stone-900">
                Human Officer Decision
              </h3>
              <p className="text-sm text-stone-600 mt-1">
                Decided by <strong>{submission.officer_name}</strong>
                {submission.decided_at
                  ? ` on ${new Date(submission.decided_at).toLocaleString()}`
                  : ''}
              </p>
              {submission.officer_note && (
                <p className="mt-2 rounded-md border border-ivory-300 bg-white p-3 text-sm text-stone-700 italic">
                  “{submission.officer_note}”
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button
          type="button"
          onClick={() => downloadReport(submission, decisionText)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-stone-800 px-5 py-3 text-sm font-semibold tracking-wide text-ivory-100 hover:bg-stone-700 transition"
        >
          <Download className="h-4 w-4" />
          Download Report
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-700 hover:border-champagne-400 hover:text-champagne-800 transition"
        >
          <RotateCcw className="h-4 w-4" />
          New Application
        </button>
      </div>
    </div>
  );
}
