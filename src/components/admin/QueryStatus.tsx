import { Loader2 } from 'lucide-react';
import { Alert } from '@/components/forms/Alert';

/** Loading spinner or error message for admin data; renders nothing once data is ready. */
export function QueryStatus({ loading, error, onRetry }: { loading: boolean; error?: string; onRetry: () => void }) {
  if (error) {
    return (
      <Alert action={<button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>Try again</button>}>
        Couldn’t load this: {error}
      </Alert>
    );
  }
  if (!loading) return null;
  return (
    <div className="empty-state borderless" aria-busy="true">
      <Loader2 size={28} className="spin" />
    </div>
  );
}
