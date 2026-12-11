import { ArrowRight, BarChart3, GraduationCap, LoaderCircle, LockKeyhole, ShieldCheck, Users } from 'lucide-react';
import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const { user, login } = useAuth();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    const nextErrors: Record<string, string> = {};
    if (!username.trim()) nextErrors.username = 'Enter your username.';
    if (!password) nextErrors.password = 'Enter your password.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      toast('Welcome back to the dashboard.');
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-navy-900 p-12 text-white lg:flex lg:flex-col">
        <div
          className="pointer-events-none absolute -top-40 -right-32 h-[480px] w-[480px] rounded-full bg-brand-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-48 -left-24 h-[420px] w-[420px] rounded-full bg-indigo-400/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 shadow-lg shadow-brand-500/30">
            <GraduationCap className="h-5.5 w-5.5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold tracking-wide">Campus Admin</p>
            <p className="text-xs text-slate-400">Student Management System</p>
          </div>
        </div>

        <div className="relative mt-auto max-w-lg">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-brand-200 ring-1 ring-white/10">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Secure administrator workspace
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Every student,
            <br />
            every course,
            <br />
            in one place.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-slate-400">
            Track enrollment, manage student records and see how your courses are performing from a single
            professional dashboard.
          </p>

          <div className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
            {[
              { icon: Users, label: 'Student records' },
              { icon: BarChart3, label: 'Live insights' },
              { icon: LockKeyhole, label: 'Protected access' },
            ].map((feature) => (
              <div key={feature.label}>
                <feature.icon className="mb-2 h-5 w-5 text-brand-300" aria-hidden="true" />
                <p className="text-xs text-slate-400">{feature.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink-900">Campus Admin</p>
              <p className="text-xs text-ink-500">Student Management System</p>
            </div>
          </div>

          <h2 className="text-2xl font-bold tracking-tight text-ink-900">Sign in to your account</h2>
          <p className="mt-2 text-sm text-ink-500">Use your administrator credentials to continue.</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {formError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
                {formError}
              </div>
            )}

            <div>
              <label htmlFor="username" className="label">
                Username
              </label>
              <input
                id="username"
                name="username"
                autoComplete="username"
                className={`input py-3 ${errors.username ? 'input-error' : ''}`}
                placeholder="admin"
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setErrors((current) => ({ ...current, username: '' }));
                }}
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? 'username-error' : undefined}
              />
              {errors.username && (
                <p id="username-error" className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.username}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                className={`input py-3 ${errors.password ? 'input-error' : ''}`}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setErrors((current) => ({ ...current, password: '' }));
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'password-error' : undefined}
              />
              {errors.password && (
                <p id="password-error" className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.password}
                </p>
              )}
            </div>

            <button type="submit" className="btn-primary w-full py-3" disabled={submitting}>
              {submitting ? (
                <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              )}
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
            <button
              type="button"
              className="flex w-full items-center justify-between text-left text-sm font-medium text-ink-700"
              onClick={() => setShowDemo((current) => !current)}
              aria-expanded={showDemo}
            >
              Demo account
              <span className="text-xs text-ink-400">{showDemo ? 'Hide' : 'Show'}</span>
            </button>
            {showDemo && (
              <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-sm text-ink-500">
                <p>
                  Username: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">admin</code>
                </p>
                <p>
                  Password:{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">Admin@12345</code>
                </p>
                <p className="pt-1 text-xs text-ink-400">
                  Created from environment settings on first start. Change it in Settings.
                </p>
              </div>
            )}
          </div>

          <p className="mt-8 text-center text-xs text-ink-400">
            Student Management System · Built with Spring Boot and React
          </p>
        </div>
      </section>
    </div>
  );
}
