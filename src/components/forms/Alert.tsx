import { CircleAlert, CircleCheck } from 'lucide-react';

type Props = {
  kind?: 'error' | 'success';
  children: React.ReactNode;
  /** A button at the end, such as "Try again". */
  action?: React.ReactNode;
};

export function Alert({ kind = 'error', children, action }: Props) {
  const Icon = kind === 'error' ? CircleAlert : CircleCheck;
  return (
    <div className={`alert alert-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <Icon size={18} aria-hidden="true" />
      <span>{children}</span>
      {action}
    </div>
  );
}
