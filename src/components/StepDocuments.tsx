import { useRef, useState } from 'react';
import type { DocumentKey, Documents } from '@/lib/types';
import { DOCUMENT_LABELS } from '@/lib/types';
import { FileUp, FileText, X, CheckCircle2 } from 'lucide-react';

interface Props {
  value: Documents;
  onChange: (v: Documents) => void;
}

const ORDER: DocumentKey[] = [
  'governmentId',
  'payStubs',
  'taxReturn',
  'bankStatements',
];

export default function StepDocuments({ value, onChange }: Props) {
  const [errors, setErrors] = useState<Partial<Record<DocumentKey, string>>>({});
  const inputs = useRef<Partial<Record<DocumentKey, HTMLInputElement | null>>>({});

  const setFile = (key: DocumentKey, file: File | null) => {
    setErrors((e) => ({ ...e, [key]: undefined }));
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrors((e) => ({
          ...e,
          [key]: 'File is too large (maximum 10 MB).',
        }));
        return;
      }
      onChange({ ...value, [key]: file.name });
    }
  };

  const clearFile = (key: DocumentKey) => {
    onChange({ ...value, [key]: null });
    const input = inputs.current[key];
    if (input) input.value = '';
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-500">
        Upload each supporting document as a file. A document can be skipped,
        but missing documents will send the application to internal review
        instead of a straight approval.
      </p>

      {ORDER.map((key) => {
        const fileName = value[key];
        // 'Skipped' is a marker for a skipped document, not an uploaded file.
        const isSkipped = fileName === 'Skipped';
        const inputId = `doc-${key}`;
        return (
          <div
            key={key}
            className={`rounded-lg border p-4 transition ${
              fileName
                ? 'border-sage-300 bg-sage-50'
                : 'border-stone-300 bg-white'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                    fileName
                      ? 'border-sage-300 bg-sage-100 text-sage-700'
                      : 'border-ivory-300 bg-ivory-100 text-stone-500'
                  }`}
                >
                  {fileName ? (
                    <FileText className="h-5 w-5" />
                  ) : (
                    <FileUp className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-stone-800">
                    {DOCUMENT_LABELS[key]}
                  </p>
                  {fileName ? (
                    <p
                      className={`truncate text-xs font-medium ${
                        isSkipped ? 'text-amber-700' : 'text-sage-700'
                      }`}
                    >
                      {isSkipped ? 'Skipped' : fileName}
                    </p>
                  ) : (
                    <p className="text-xs text-stone-400">No file selected</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {fileName ? (
                  <>
                    {isSkipped ? (
                      <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                        Skipped
                      </span>
                    ) : (
                      <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-sage-700">
                        <CheckCircle2 className="h-4 w-4" /> Uploaded
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => clearFile(key)}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:border-rose-300 hover:text-rose-600 transition"
                    >
                      <X className="h-3.5 w-3.5" /> Remove
                    </button>
                  </>
                ) : (
                  <>
                    <label
                      htmlFor={inputId}
                      className="cursor-pointer rounded-md bg-stone-800 px-3.5 py-1.5 text-xs font-medium tracking-wide text-ivory-100 hover:bg-stone-700 transition"
                    >
                      Choose file
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setErrors((e) => ({ ...e, [key]: undefined }));
                        onChange({ ...value, [key]: 'Skipped' });
                      }}
                      className="rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 hover:border-champagne-400 hover:text-champagne-800 transition"
                    >
                      Skip
                    </button>
                  </>
                )}
              </div>
            </div>

            <input
              id={inputId}
              ref={(el) => {
                inputs.current[key] = el;
              }}
              type="file"
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              onChange={(e) => setFile(key, e.target.files?.[0] ?? null)}
            />

            {errors[key] && (
              <p className="mt-2 text-xs text-rose-600">{errors[key]}</p>
            )}
          </div>
        );
      })}
    </div>
  );
}
