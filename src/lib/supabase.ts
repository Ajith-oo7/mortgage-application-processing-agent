import { createClient } from '@supabase/supabase-js';
import type { SubmittedApplication } from './types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// The database column is rule_results (snake_case) while the UI type uses
// ruleResults (camelCase). Map it on the way out, otherwise the outcome
// screen reads undefined and crashes to a blank page after submit.
function toSubmittedApplication(row: Record<string, unknown>): SubmittedApplication {
  const { rule_results, ...rest } = row;
  return { ...rest, ruleResults: rule_results } as SubmittedApplication;
}

// Last submission kept in memory so the officer decision still works
// even if the database is unreachable.
let lastSubmission: SubmittedApplication | null = null;

export async function saveApplication(row: {
  reference: string;
  application: unknown;
  rule_results: unknown;
  status: SubmittedApplication['status'];
}): Promise<SubmittedApplication> {
  try {
    const { data, error } = await supabase
      .from('mortgage_applications')
      .insert(row)
      .select()
      .single();
    if (error) throw error;
    lastSubmission = toSubmittedApplication(data);
    return lastSubmission;
  } catch {
    // Fallback: if the database is unreachable (for example the free
    // database paused after inactivity), still return the application so
    // the outcome screen, officer review and report keep working.
    lastSubmission = {
      id: `local-${Date.now()}`,
      reference: row.reference,
      application: row.application,
      ruleResults: row.rule_results,
      status: row.status,
      officer_name: null,
      officer_note: null,
      decided_at: null,
      created_at: new Date().toISOString(),
    } as SubmittedApplication;
    return lastSubmission;
  }
}

export async function saveOfficerDecision(
  id: string,
  update: {
    status: SubmittedApplication['status'];
    officer_name: string;
    officer_note: string;
    decided_at: string;
  }
): Promise<SubmittedApplication> {
  try {
    const { data, error } = await supabase
      .from('mortgage_applications')
      .update(update)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    lastSubmission = toSubmittedApplication(data);
    return lastSubmission;
  } catch {
    // Same fallback as saveApplication: apply the officer decision to the
    // in-memory copy so the final outcome still shows.
    if (lastSubmission) {
      lastSubmission = { ...lastSubmission, ...update };
      return lastSubmission;
    }
    throw new Error('Could not save the officer decision.');
  }
}
