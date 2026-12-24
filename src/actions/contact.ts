'use server';

import { siteConfig } from '@/lib/config';
import { createServerSupabase } from '@/lib/supabase/server';
import type { FormState } from '@/lib/types';
import { isEmail, pickFields } from '@/lib/validation';

const emailHint = `, or email us at ${siteConfig.contactEmail}`;
const SENT: FormState = {
  status: 'success',
  message: `We’ve received your message and will reply in ${siteConfig.policies.replyTime}.`,
};

/** Sent by the database when too many messages arrive within an hour. See check_message in supabase/schema.sql. */
const TOO_MANY = 'PT429';

export async function sendMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  // Filled in by a program, not a person: drop it without saying so.
  if (formData.get('fax_number')) return SENT;

  const values = pickFields(formData, ['name', 'email', 'message'] as const);

  const fieldErrors: Record<string, string> = {};
  if (!values.name || values.name.length > 100) fieldErrors.name = 'Enter your name (up to 100 characters).';
  if (!isEmail(values.email)) fieldErrors.email = 'Enter a valid email address.';
  if (values.message.length < 10 || values.message.length > 5000) {
    fieldErrors.message = 'Your message must be between 10 and 5,000 characters.';
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { status: 'error', message: 'Check the highlighted fields.', fieldErrors, values };
  }

  const supabase = createServerSupabase();
  if (!supabase) {
    return {
      status: 'error',
      message: `The contact form is offline right now. Try again later${emailHint}.`,
      values,
    };
  }

  const { error } = await supabase.from('messages').insert(values);
  if (error) {
    console.error('[contact] Failed to save message:', error.message);
    return {
      status: 'error',
      message: `Your message wasn’t sent. Try again in ${error.code === TOO_MANY ? 'an hour' : 'a minute'}${emailHint}.`,
      values,
    };
  }

  return SENT;
}
