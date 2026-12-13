import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { useStore } from '../data/store';

export default function Toast() {
  const { toast } = useStore();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8">
      {toast && (
        <div key={toast.id} className="pointer-events-auto flex max-w-sm animate-rise items-center gap-3 rounded-md bg-asphalt-900 px-4 py-3 text-sm font-semibold text-white shadow-float">
          {toast.tone === 'error' ? <AlertTriangle className="h-5 w-5 shrink-0 text-bin-400" aria-hidden /> : <CheckCircle2 className="h-5 w-5 shrink-0 text-grass-300" aria-hidden />}
          {toast.msg}
        </div>
      )}
    </div>
  );
}
