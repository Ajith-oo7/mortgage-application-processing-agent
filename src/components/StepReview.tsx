import type { ApplicationData } from '@/lib/types';
import { DOCUMENT_LABELS } from '@/lib/types';

const money = (n: string | number) =>
  '$' + (Number(String(n).replace(/[, $]/g, '')) || 0).toLocaleString('en-US');

function Row({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: 'ok' | 'warn';
}) {
  return (
    <div className="flex justify-between gap-4 py-1.5 text-sm">
      <dt className="text-stone-500">{label}</dt>
      <dd
        className={`font-medium text-right ${
          tone === 'ok'
            ? 'text-sage-700'
            : tone === 'warn'
              ? 'text-champagne-800'
              : 'text-stone-800'
        }`}
      >
        {value || '—'}
      </dd>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-ivory-300 bg-white p-4">
      <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-champagne-700 border-b border-ivory-200 pb-2 mb-2">
        {title}
      </h3>
      <dl className="divide-y divide-ivory-100">{children}</dl>
    </div>
  );
}

export default function StepReview({ data }: { data: ApplicationData }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-500">
        Please confirm everything below is correct before submitting. Submitting
        runs the bank's automated rule checks.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Section title="Applicant">
          <Row label="Full name" value={data.applicant.fullName} />
          <Row label="Age" value={data.applicant.age} />
          <Row label="Email" value={data.applicant.email} />
          <Row label="Phone" value={data.applicant.phone} />
        </Section>

        <Section title="Employment & Income">
          <Row label="Status" value={data.employment.employmentStatus} />
          <Row label="Employer" value={data.employment.employerName} />
          <Row label="Annual income" value={money(data.employment.annualIncome)} />
          <Row
            label="Years at job"
            value={data.employment.yearsAtJob ? `${data.employment.yearsAtJob} yrs` : ''}
          />
        </Section>

        <Section title="Loan Details">
          <Row label="Loan type" value={data.loan.loanType} />
          <Row label="Loan amount" value={money(data.loan.loanAmount)} />
          <Row
            label="Term"
            value={data.loan.loanTermYears ? `${data.loan.loanTermYears} years` : ''}
          />
          <Row label="Property price" value={money(data.loan.propertyPrice)} />
          <Row label="Down payment" value={money(data.loan.downPayment)} />
        </Section>

        <Section title="Credit & Debts">
          <Row label="Credit score" value={data.credit.creditScore} />
          <Row
            label="Monthly debts"
            value={money(data.credit.totalMonthlyDebts)}
          />
        </Section>
      </div>

      <Section title="Documents">
        {(Object.keys(DOCUMENT_LABELS) as (keyof typeof DOCUMENT_LABELS)[]).map(
          (k) => {
            const doc = data.documents?.[k];
            const skipped = doc === 'Skipped';
            return (
              <Row
                key={k}
                label={DOCUMENT_LABELS[k]}
                value={
                  doc && doc !== 'Skipped'
                    ? `Uploaded: ${doc}`
                    : skipped
                      ? 'Skipped'
                      : 'Not provided'
                }
                tone={doc && doc !== 'Skipped' ? 'ok' : 'warn'}
              />
            );
          }
        )}
      </Section>
    </div>
  );
}
