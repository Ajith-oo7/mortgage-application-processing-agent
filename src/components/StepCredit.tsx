import type { CreditDebts } from '@/lib/types';

interface Props {
  value: CreditDebts;
  onChange: (v: CreditDebts) => void;
  fieldError: (field: string) => string | undefined;
}

const inputCls = (error?: string) =>
  `w-full rounded-md border px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 transition bg-white ${
    error
      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
      : 'border-stone-300 focus:border-champagne-500 focus:ring-champagne-100'
  }`;

export default function StepCredit({ value, onChange, fieldError }: Props) {
  const set = (k: keyof CreditDebts, v: string) => onChange({ ...value, [k]: v });

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          Credit score
        </label>
        <input
          type="number"
          min={300}
          max={850}
          className={inputCls(fieldError('creditScore'))}
          placeholder="e.g. 705"
          value={value.creditScore}
          onChange={(e) => set('creditScore', e.target.value)}
        />
        {fieldError('creditScore') ? (
          <p className="mt-1.5 text-xs text-rose-600">
            {fieldError('creditScore')}
          </p>
        ) : (
          <p className="mt-1.5 text-xs text-stone-400">
            Standard FICO range: 300 – 850
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          Total monthly debt payments (USD)
        </label>
        <div className="relative">
          <span className="absolute inset-y-0 left-3.5 flex items-center text-sm text-stone-400">
            $
          </span>
          <input
            type="number"
            min={0}
            className={`${inputCls(fieldError('totalMonthlyDebts'))} pl-7`}
            placeholder="e.g. 1250"
            value={value.totalMonthlyDebts}
            onChange={(e) => set('totalMonthlyDebts', e.target.value)}
          />
        </div>
        {fieldError('totalMonthlyDebts') ? (
          <p className="mt-1.5 text-xs text-rose-600">
            {fieldError('totalMonthlyDebts')}
          </p>
        ) : (
          <p className="mt-1.5 text-xs text-stone-400">
            Include car loans, student loans, credit cards, and other recurring
            debt — not the future mortgage payment.
          </p>
        )}
      </div>
    </div>
  );
}
