import type { LoanDetails, LoanType } from '@/lib/types';
import { estimateMonthlyPayment } from '@/lib/rules';

interface Props {
  value: LoanDetails;
  onChange: (v: LoanDetails) => void;
  fieldError: (field: string) => string | undefined;
}

const inputCls = (error?: string) =>
  `w-full rounded-md border px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 transition bg-white ${
    error
      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
      : 'border-stone-300 focus:border-champagne-500 focus:ring-champagne-100'
  }`;

const LOAN_TYPES: LoanType[] = ['Conventional', 'FHA', 'VA', 'Jumbo'];
const LOAN_TYPE_HINTS: Record<LoanType, string> = {
  Conventional: 'min. credit 620',
  FHA: 'min. credit 580',
  VA: 'min. credit 580',
  Jumbo: 'min. credit 620',
};

export default function StepLoan({ value, onChange, fieldError }: Props) {
  const set = (k: keyof LoanDetails, v: string) => onChange({ ...value, [k]: v });

  const amount = Number(value.loanAmount) || 0;
  const term = Number(value.loanTermYears) || 0;
  const estimated = estimateMonthlyPayment(amount, term);

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          Loan type
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          {LOAN_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => set('loanType', t)}
              className={`rounded-md border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 focus:ring-champagne-100 ${
                value.loanType === t
                  ? 'border-stone-800 bg-stone-800 text-ivory-100 shadow-sm'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-champagne-400'
              }`}
            >
              <span className="font-medium">{t}</span>
              <span
                className={`block text-[11px] font-normal ${
                  value.loanType === t ? 'text-champagne-200' : 'text-stone-400'
                }`}
              >
                {LOAN_TYPE_HINTS[t]}
              </span>
            </button>
          ))}
        </div>
        {fieldError('loanType') && (
          <p className="mt-1.5 text-xs text-rose-600">{fieldError('loanType')}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Loan amount (USD)
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-3.5 flex items-center text-sm text-stone-400">
              $
            </span>
            <input
              type="number"
              min={0}
              className={`${inputCls(fieldError('loanAmount'))} pl-7`}
              placeholder="e.g. 420000"
              value={value.loanAmount}
              onChange={(e) => set('loanAmount', e.target.value)}
            />
          </div>
          {fieldError('loanAmount') && (
            <p className="mt-1.5 text-xs text-rose-600">
              {fieldError('loanAmount')}
            </p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Loan term (years)
          </label>
          <select
            className={inputCls(fieldError('loanTermYears'))}
            value={value.loanTermYears}
            onChange={(e) => set('loanTermYears', e.target.value)}
          >
            <option value="">Select term</option>
            {[10, 15, 20, 25, 30].map((y) => (
              <option key={y} value={y}>
                {y} years
              </option>
            ))}
          </select>
          {fieldError('loanTermYears') && (
            <p className="mt-1.5 text-xs text-rose-600">
              {fieldError('loanTermYears')}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Property price (USD)
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-3.5 flex items-center text-sm text-stone-400">
              $
            </span>
            <input
              type="number"
              min={0}
              className={`${inputCls(fieldError('propertyPrice'))} pl-7`}
              placeholder="e.g. 450000"
              value={value.propertyPrice}
              onChange={(e) => set('propertyPrice', e.target.value)}
            />
          </div>
          {fieldError('propertyPrice') && (
            <p className="mt-1.5 text-xs text-rose-600">
              {fieldError('propertyPrice')}
            </p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Down payment (USD)
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-3.5 flex items-center text-sm text-stone-400">
              $
            </span>
            <input
              type="number"
              min={0}
              className={`${inputCls(fieldError('downPayment'))} pl-7`}
              placeholder="e.g. 30000"
              value={value.downPayment}
              onChange={(e) => set('downPayment', e.target.value)}
            />
          </div>
          {fieldError('downPayment') && (
            <p className="mt-1.5 text-xs text-rose-600">
              {fieldError('downPayment')}
            </p>
          )}
        </div>
      </div>

      {amount > 0 && term > 0 && (
        <div className="rounded-md border border-champagne-200 bg-champagne-50 px-4 py-3 text-sm text-stone-700">
          Estimated monthly payment (principal &amp; interest at a 6.5% sample
          rate): <strong>${estimated.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong>. This
          estimate feeds the debt-to-income check.
        </div>
      )}
    </div>
  );
}
