import { BadgeCheck, Database, LoaderCircle, LockKeyhole, Server, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { changePassword } from '../api/auth';
import { getErrorMessage, getFieldErrors } from '../api/client';
import { Field } from '../components/Field';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    const next: Record<string, string> = {};
    if (!currentPassword) next.currentPassword = 'Enter your current password.';
    if (newPassword.length < 8) next.newPassword = 'Use at least 8 characters.';
    if (newPassword && newPassword === currentPassword) {
      next.newPassword = 'Choose a password different from the current one.';
    }
    if (confirmPassword !== newPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const message = await changePassword(currentPassword, newPassword);
      toast(message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">Settings</h2>
        <p className="mt-1 text-sm text-ink-500">Manage your administrator account and review the system setup.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card">
          <div className="border-b border-slate-100 px-6 py-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
              <UserRound className="h-4 w-4 text-ink-400" aria-hidden="true" />
              Account information
            </h3>
          </div>
          <dl className="divide-y divide-slate-100 px-6">
            <div className="flex items-center justify-between py-4">
              <dt className="text-sm text-ink-500">Full name</dt>
              <dd className="text-sm font-medium text-ink-900">{user?.fullName}</dd>
            </div>
            <div className="flex items-center justify-between py-4">
              <dt className="text-sm text-ink-500">Username</dt>
              <dd className="font-mono text-sm font-medium text-ink-900">{user?.username}</dd>
            </div>
            <div className="flex items-center justify-between py-4">
              <dt className="text-sm text-ink-500">Role</dt>
              <dd className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {user?.role}
              </dd>
            </div>
            <div className="flex items-center justify-between py-4">
              <dt className="text-sm text-ink-500">Session</dt>
              <dd className="text-sm font-medium text-ink-900">Server session · 60 minutes</dd>
            </div>
          </dl>
          <div className="mx-6 mb-6 flex gap-3 rounded-xl bg-slate-50 p-4">
            <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-ink-500">
              All administrator routes are protected by Spring Security. Passwords are hashed with BCrypt and
              never stored in plain text.
            </p>
          </div>
        </section>

        <section className="card">
          <div className="border-b border-slate-100 px-6 py-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
              <LockKeyhole className="h-4 w-4 text-ink-400" aria-hidden="true" />
              Change password
            </h3>
          </div>
          <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6">
            {formError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
                {formError}
              </div>
            )}

            <Field id="currentPassword" label="Current password" error={errors.currentPassword} required>
              <input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                className={`input ${errors.currentPassword ? 'input-error' : ''}`}
                value={currentPassword}
                onChange={(event) => {
                  setCurrentPassword(event.target.value);
                  setErrors((current) => ({ ...current, currentPassword: '' }));
                }}
                aria-invalid={Boolean(errors.currentPassword)}
                aria-describedby={errors.currentPassword ? 'currentPassword-error' : undefined}
              />
            </Field>

            <Field
              id="newPassword"
              label="New password"
              error={errors.newPassword}
              hint="Use at least 8 characters."
              required
            >
              <input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                className={`input ${errors.newPassword ? 'input-error' : ''}`}
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value);
                  setErrors((current) => ({ ...current, newPassword: '' }));
                }}
                aria-invalid={Boolean(errors.newPassword)}
                aria-describedby={errors.newPassword ? 'newPassword-error' : 'newPassword-hint'}
              />
            </Field>

            <Field id="confirmPassword" label="Confirm new password" error={errors.confirmPassword} required>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                className={`input ${errors.confirmPassword ? 'input-error' : ''}`}
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  setErrors((current) => ({ ...current, confirmPassword: '' }));
                }}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={errors.confirmPassword ? 'confirmPassword-error' : undefined}
              />
            </Field>

            <button type="submit" className="btn-primary w-full" disabled={saving}>
              {saving && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Update password
            </button>
          </form>
        </section>
      </div>

      <section className="card">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
            <Server className="h-4 w-4 text-ink-400" aria-hidden="true" />
            System information
          </h3>
        </div>
        <div className="grid gap-4 p-6 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="flex items-center gap-1.5 text-xs text-ink-400">
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              Primary database
            </p>
            <p className="mt-1.5 text-sm font-semibold text-ink-900">MySQL 8 + Hibernate ORM</p>
            <p className="mt-1 text-xs text-ink-400">H2 file database available as a local fallback.</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-ink-400">Backend</p>
            <p className="mt-1.5 text-sm font-semibold text-ink-900">Spring Boot 3 · Java 17</p>
            <p className="mt-1 text-xs text-ink-400">REST API, Spring Security, Spring Data JPA.</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-ink-400">Frontend</p>
            <p className="mt-1.5 text-sm font-semibold text-ink-900">React · TypeScript · Vite</p>
            <p className="mt-1 text-xs text-ink-400">Tailwind CSS, Recharts and Lucide icons.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
