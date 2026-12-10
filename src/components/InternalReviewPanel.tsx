import { useState } from 'react';
import type { SubmittedApplication } from '@/lib/types';
import { saveOfficerDecision } from '@/lib/supabase';
import { ShieldCheck, ShieldX, Loader2, ClipboardList } from 'lucide-react';

interface Props {
  submission: SubmittedApplication;
  onDecided: (updated: SubmittedApplication) => void;
}

export default function InternalReviewPanel({ submission, onDecided }: Props) {
  const [officerName, setOfficerName] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState<'approved' | 'denied' | null>(null);

  const decide = async (decision: 'approved' | 'denied') => {
    if (!officerName.trim()) {
      setError('Please enter the reviewing officer\u2019s name.');
      return;
    }
    setError('');
    setSaving(decision);
    try {
      const updated = await saveOfficerDecision(submission.id, {
        status: decision === 'approved' ? 'approved' : 'denied',
        officer_name: officerName.trim(),
        officer_note: note.trim(),
        decided_at: new Date().toISOString(),
      });
      onDecided(updated);
    } catch {
      setError('Could not save the decision. Please try again.');
      setSaving(null);
    }
  };

  return (
    <div className="rounded-lg border border-champagne-300 bg-champagne-50 p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-champagne-400 bg-white text-champagne-700">
          <ClipboardList className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-serif text-lg font-semibold text-stone-800">
            Internal Review Panel
          </h3>
          <p className="text-sm text-stone-600 mt-0.5">
            This application was flagged for manual review. A loan officer must
            review the file and record a final decision below.
          </p>
        </div>
      </div>

      <ul className="mb-4 space-y-1.5">
        {submission.ruleResults.reviewReasons.map((reason) => (
          <li
            key={reason}
            className="flex items-start gap-2 text-sm text-stone-700"
          >
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-champagne-500" />
            {reason}
          </li>
        ))}
      </ul>

      <div className="space-y-4 rounded-md border border-champagne-200 bg-white p-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Reviewing officer (required)
          </label>
          <input
            className="w-full rounded-md border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-champagne-500 focus:outline-none focus:ring-2 focus:ring-champagne-100 transition"
            placeholder="Officer name, e.g. D. Alvarez"
            value={officerName}
            onChange={(e) => setOfficerName(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">
            Officer note
          </label>
          <textarea
            rows={3}
            className="w-full rounded-md border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 focus:border-champagne-500 focus:outline-none focus:ring-2 focus:ring-champagne-100 transition"
            placeholder="Explain the reasoning for the decision (e.g. compensating factors, verification calls, exceptions granted)…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        {error && <p className="text-sm text-rose-700">{error}</p>}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={saving !== null}
            onClick={() => decide('approved')}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-sage-700 px-4 py-2.5 text-sm font-semibold tracking-wide text-ivory-50 hover:bg-sage-800 transition disabled:opacity-60"
          >
            {saving === 'approved' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            Approve
          </button>
          <button
            type="button"
            disabled={saving !== null}
            onClick={() => decide('denied')}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-rose-800 px-4 py-2.5 text-sm font-semibold tracking-wide text-ivory-50 hover:bg-rose-900 transition disabled:opacity-60"
          >
            {saving === 'denied' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldX className="h-4 w-4" />
            )}
            Deny
          </button>
        </div>
      </div>
    </div>
  );
}
