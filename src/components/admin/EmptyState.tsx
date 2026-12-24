import type { LucideIcon } from 'lucide-react';

type Props = { icon: LucideIcon; title: string; text: string; children?: React.ReactNode };

/** Shown in place of a list with nothing in it. */
export function EmptyState({ icon: Icon, title, text, children }: Props) {
  return (
    <div className="empty-state">
      <Icon size={40} strokeWidth={1.5} aria-hidden="true" />
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
