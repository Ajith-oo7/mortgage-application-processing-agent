import { Check } from 'lucide-react';

const STEPS = [
  'Applicant',
  'Employment',
  'Loan Details',
  'Credit & Debts',
  'Documents',
  'Review',
];

interface Props {
  current: number; // 0-based index; 5 = review screen
}

export default function ProgressBar({ current }: Props) {
  const percent = ((current + 1) / STEPS.length) * 100;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {STEPS.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <div key={label} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold border transition-colors ${
                    done
                      ? 'bg-champagne-500 border-champagne-500 text-white'
                      : active
                        ? 'bg-white border-champagne-600 text-champagne-800 ring-4 ring-champagne-100'
                        : 'bg-white border-stone-300 text-stone-400'
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <span
                  className={`mt-1.5 hidden sm:block text-[11px] font-medium whitespace-nowrap ${
                    active
                      ? 'text-stone-800'
                      : done
                        ? 'text-champagne-800'
                        : 'text-stone-400'
                  }`}
                >
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div
                  className={`h-px flex-1 mx-1 sm:mx-2 mb-0 sm:mb-5 transition-colors ${
                    i < current ? 'bg-champagne-500' : 'bg-ivory-300'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 h-1 w-full rounded-full bg-ivory-200 sm:hidden">
        <div
          className="h-1 rounded-full bg-champagne-500 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="mt-1 text-center text-[11px] text-stone-400 sm:hidden">
        Step {current + 1} of {STEPS.length}: {STEPS[current]}
      </div>
    </div>
  );
}
