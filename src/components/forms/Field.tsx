import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

type NativeProps = InputHTMLAttributes<HTMLInputElement> & TextareaHTMLAttributes<HTMLTextAreaElement>;

type Props = Omit<NativeProps, 'name' | 'id' | 'className'> & {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  multiline?: boolean;
};

/** Labelled input/textarea with hint and error text wired up for screen readers. */
export function Field({ name, label, error, hint, multiline, ...rest }: Props) {
  const id = `field-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  const common = {
    ...rest,
    id,
    name,
    className: 'input',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  };

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {multiline ? <textarea {...common} /> : <input {...common} />}
      {hint && <span id={`${id}-hint`} className="hint">{hint}</span>}
      {error && <span id={`${id}-error`} className="error">{error}</span>}
    </div>
  );
}
