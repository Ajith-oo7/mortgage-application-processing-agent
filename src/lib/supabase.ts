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

export async function saveApplication(row: {
  reference: string;
  application: unknown;
  rule_results: unknown;
  status: SubmittedApplication['status'];
}): Promise<SubmittedApplication> {
  const { data, error } = await supabase
    .from('mortgage_applications')
    .insert(row)
    .select()
    .single();
  if (error) throw error;
  return toSubmittedApplication(data);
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
  const { data, error } = await supabase
    .from('mortgage_applications')
    .update(update)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return toSubmittedApplication(data);
}
