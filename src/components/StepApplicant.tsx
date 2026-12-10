import type { ApplicantDetails } from '@/lib/types';

interface Props {
  value: ApplicantDetails;
  onChange: (v: ApplicantDetails) => void;
  fieldError: (field: string) => string | undefined;
}

const inputCls = (error?: string) =>
  `w-full rounded-md border px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 transition bg-white ${
    error
      ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-100'
      : 'border-stone-300 focus:border-champagne-500 focus:ring-champagne-100'
  }`;

export default function StepApplicant({ value, onChange, fieldError }: Props) {
  const set = (k: keyof ApplicantDetails, v: string) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          Full legal name
        </label>
        <input
          className={inputCls(fieldError('fullName'))}
          placeholder="e.g. Sarah Elizabeth Mitchell"
          value={value.fullName}
          onChange={(e) => set('fullName', e.target.value)}
        />
        {fieldError('fullName') && (
          <p className="mt-1.5 text-xs text-rose-600">{fieldError('fullName')}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Age
          </label>
          <input
            type="number"
            min={0}
            className={inputCls(fieldError('age'))}
            placeholder="e.g. 34"
            value={value.age}
            onChange={(e) => set('age', e.target.value)}
          />
          {fieldError('age') && (
            <p className="mt-1.5 text-xs text-rose-600">{fieldError('age')}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Phone number
          </label>
          <input
            type="tel"
            className={inputCls(fieldError('phone'))}
            placeholder="e.g. (555) 201-8890"
            value={value.phone}
            onChange={(e) => set('phone', e.target.value)}
          />
          {fieldError('phone') && (
            <p className="mt-1.5 text-xs text-rose-600">{fieldError('phone')}</p>
          )}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          Email address
        </label>
        <input
          type="email"
          className={inputCls(fieldError('email'))}
          placeholder="e.g. s.mitchell@email.com"
          value={value.email}
          onChange={(e) => set('email', e.target.value)}
        />
        {fieldError('email') && (
          <p className="mt-1.5 text-xs text-rose-600">{fieldError('email')}</p>
        )}
      </div>
    </div>
  );
}
