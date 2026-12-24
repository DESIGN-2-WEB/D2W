'use client';

import { useActionState } from 'react';
import { sendMessage } from '@/actions/contact';
import { Alert } from '@/components/forms/Alert';
import { Field } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import type { FormState } from '@/lib/types';

const initialState: FormState = { status: 'idle' };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(sendMessage, initialState);
  const v = state.values ?? {};
  const e = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="form" noValidate>
      <div className="form-row">
        <Field name="name" label="Name" autoComplete="name" required maxLength={100} defaultValue={v.name} error={e.name} />
        <Field name="email" label="Email" type="email" autoComplete="email" required defaultValue={v.email} error={e.email} />
      </div>
      <Field name="message" label="What do you need?" multiline rows={8} required maxLength={5000} defaultValue={v.message}
        error={e.message} placeholder="For example: we take cake orders on WhatsApp and lose track of pickup times." />
      {/* People never see this. Programs that fill in every box give themselves away. */}
      <div className="sr-only" aria-hidden="true">
        <input name="fax_number" tabIndex={-1} autoComplete="off" />
      </div>
      {state.status !== 'idle' && <Alert kind={state.status}>{state.message}</Alert>}
      <SubmitButton busy={pending} busyText="Sending…" className="btn-lg">Send message</SubmitButton>
    </form>
  );
}
