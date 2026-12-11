import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="card mx-auto max-w-lg px-6 py-16 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-ink-500">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-ink-900">Page not found</h2>
      <p className="mt-2 text-sm text-ink-500">The page you requested does not exist or has moved.</p>
      <Link to="/" className="btn-primary mt-6">
        Back to dashboard
      </Link>
    </div>
  );
}
