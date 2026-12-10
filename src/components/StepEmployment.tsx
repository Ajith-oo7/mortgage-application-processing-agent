import type { EmploymentIncome, EmploymentStatus } from '@/lib/types';

interface Props {
  value: EmploymentIncome;
  onChange: (v: EmploymentIncome) => void;
  fieldError: (field: string) => string | undefined;
}

const inputCls = (error?: string) =>
  `w-full rounded-md border px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 transition bg-white ${
    error
      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
      : 'border-stone-300 focus:border-champagne-500 focus:ring-champagne-100'
  }`;

const STATUSES: EmploymentStatus[] = [
  'Employed',
  'Self-Employed',
  'Retired',
  'Unemployed',
];

export default function StepEmployment({ value, onChange, fieldError }: Props) {
  const set = (k: keyof EmploymentIncome, v: string) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          Employment status
        </label>
        <div className="grid grid-cols-2 gap-2.5">
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => set('employmentStatus', s)}
              className={`rounded-md border px-3.5 py-2.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-champagne-100 ${
                value.employmentStatus === s
                  ? 'border-stone-800 bg-stone-800 text-ivory-100 shadow-sm'
                  : 'border-stone-300 bg-white text-stone-700 hover:border-champagne-400 hover:text-champagne-800'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        {fieldError('employmentStatus') && (
          <p className="mt-1.5 text-xs text-rose-600">
            {fieldError('employmentStatus')}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          Employer name
        </label>
        <input
          className={inputCls(fieldError('employerName'))}
          placeholder="e.g. Northgate Engineering Group"
          value={value.employerName}
          onChange={(e) => set('employerName', e.target.value)}
        />
        {fieldError('employerName') && (
          <p className="mt-1.5 text-xs text-rose-600">
            {fieldError('employerName')}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Annual income (USD)
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-3.5 flex items-center text-sm text-stone-400">
              $
            </span>
            <input
              type="number"
              min={0}
              className={`${inputCls(fieldError('annualIncome'))} pl-7`}
              placeholder="e.g. 96000"
              value={value.annualIncome}
              onChange={(e) => set('annualIncome', e.target.value)}
            />
          </div>
          {fieldError('annualIncome') && (
            <p className="mt-1.5 text-xs text-rose-600">
              {fieldError('annualIncome')}
            </p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Years at current job
          </label>
          <input
            type="number"
            min={0}
            step="0.5"
            className={inputCls(fieldError('yearsAtJob'))}
            placeholder="e.g. 4"
            value={value.yearsAtJob}
            onChange={(e) => set('yearsAtJob', e.target.value)}
          />
          {fieldError('yearsAtJob') && (
            <p className="mt-1.5 text-xs text-rose-600">
              {fieldError('yearsAtJob')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
