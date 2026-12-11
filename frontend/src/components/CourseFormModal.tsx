import { LoaderCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Course, CoursePayload } from '../types';
import { getErrorMessage, getFieldErrors } from '../api/client';
import { Field } from './Field';

interface CourseFormModalProps {
  open: boolean;
  course?: Course | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (payload: CoursePayload) => Promise<void>;
}

const emptyForm: CoursePayload = {
  name: '',
  code: '',
  description: '',
  durationMonths: 12,
  status: 'ACTIVE',
};

export function CourseFormModal({ open, course, saving, onClose, onSubmit }: CourseFormModalProps) {
  const [form, setForm] = useState<CoursePayload>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError('');
    setForm(
      course
        ? {
            name: course.name,
            code: course.code,
            description: course.description,
            durationMonths: course.durationMonths,
            status: course.status,
          }
        : emptyForm,
    );
  }, [open, course]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  const update = <K extends keyof CoursePayload>(key: K, value: CoursePayload[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = 'Enter a course name with at least 3 characters.';
    if (!/^[A-Za-z0-9-]{2,20}$/.test(form.code.trim())) next.code = 'Use 2-20 letters, numbers or hyphens.';
    if (form.description.trim().length < 10) next.description = 'Add a description of at least 10 characters.';
    if (!form.durationMonths || form.durationMonths < 1 || form.durationMonths > 72) {
      next.durationMonths = 'Duration must be between 1 and 72 months.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    if (!validate()) return;
    try {
      await onSubmit({
        ...form,
        name: form.name.trim(),
        code: form.code.trim(),
        description: form.description.trim(),
      });
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-navy-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white p-6 shadow-pop sm:rounded-2xl">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 id="course-modal-title" className="text-lg font-semibold text-ink-900">
              {course ? 'Edit course' : 'Create course'}
            </h2>
            <p className="mt-1 text-sm text-ink-500">Courses group students and drive enrollment reports.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-400 hover:bg-slate-100 hover:text-ink-700"
            aria-label="Close dialog"
            disabled={saving}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <Field id="course-name" label="Course name" error={errors.name} required className="sm:col-span-2">
              <input
                id="course-name"
                className={`input ${errors.name ? 'input-error' : ''}`}
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                placeholder="e.g. Computer Science"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'course-name-error' : undefined}
              />
            </Field>
            <Field id="course-code" label="Code" error={errors.code} required>
              <input
                id="course-code"
                className={`input uppercase ${errors.code ? 'input-error' : ''}`}
                value={form.code}
                onChange={(event) => update('code', event.target.value.toUpperCase())}
                placeholder="CS-101"
                aria-invalid={Boolean(errors.code)}
                aria-describedby={errors.code ? 'course-code-error' : undefined}
              />
            </Field>
          </div>

          <Field id="course-description" label="Description" error={errors.description} required>
            <textarea
              id="course-description"
              className={`input min-h-24 resize-y ${errors.description ? 'input-error' : ''}`}
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
              placeholder="What will students learn in this course?"
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'course-description-error' : undefined}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="course-duration" label="Duration (months)" error={errors.durationMonths} required>
              <input
                id="course-duration"
                type="number"
                min={1}
                max={72}
                className={`input ${errors.durationMonths ? 'input-error' : ''}`}
                value={form.durationMonths}
                onChange={(event) => update('durationMonths', Number(event.target.value))}
                aria-invalid={Boolean(errors.durationMonths)}
                aria-describedby={errors.durationMonths ? 'course-duration-error' : undefined}
              />
            </Field>
            <Field id="course-status" label="Status" required>
              <select
                id="course-status"
                className="input"
                value={form.status}
                onChange={(event) => update('status', event.target.value as CoursePayload['status'])}
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </Field>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {course ? 'Save changes' : 'Create course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
