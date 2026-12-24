import { Loader2 } from 'lucide-react';

type Props = { busy: boolean; busyText: string; className?: string; children: React.ReactNode };

/** A form's main button. While busy it can't be pressed again. */
export function SubmitButton({ busy, busyText, className = '', children }: Props) {
  return (
    <button type="submit" className={`btn btn-primary ${className}`} disabled={busy}>
      {busy ? <><Loader2 size={18} className="spin" aria-hidden="true" /> {busyText}</> : children}
    </button>
  );
}
