import { ArrowLeft, LoaderCircle, Save, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../api/client';
import { fetchCourses } from '../api/courses';
import { createStudent, fetchStudent, updateStudent } from '../api/students';
import { Field } from '../components/Field';
import { useToast } from '../context/ToastContext';
import type { Course, StudentPayload } from '../types';

const emptyForm: StudentPayload = {
  studentId: '',
  fullName: '',
  email: '',
  phone: '',
  age: 18,
  gender: '',
  courseId: '',
  enrollmentDate: new Date().toISOString().slice(0, 10),
  status: 'ACTIVE',
};

export default function StudentFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [form, setForm] = useState<StudentPayload>(emptyForm);
  const [courses, setCourses] = useState<Course[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCourses()
      .then(setCourses)
      .catch((error) => toast(getErrorMessage(error), 'error'));
  }, [toast]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    fetchStudent(Number(id))
      .then((student) => {
        if (!active) return;
        setForm({
          studentId: student.studentId,
          fullName: student.fullName,
          email: student.email,
          phone: student.phone,
          age: student.age,
          gender: student.gender,
          courseId: student.course?.id ?? '',
          enrollmentDate: student.enrollmentDate,
          status: student.status,
        });
      })
      .catch((error) => {
        toast(getErrorMessage(error), 'error');
        navigate('/students', { replace: true });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, navigate, toast]);

  const update = <K extends keyof StudentPayload>(key: K, value: StudentPayload[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!/^[A-Za-z0-9-]{4,20}$/.test(form.studentId.trim())) {
      next.studentId = 'Use 4-20 letters, numbers or hyphens.';
    }
    if (form.fullName.trim().length < 3) next.fullName = 'Enter the full name (at least 3 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!/^[0-9+()\-\s]{7,20}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number.';
    if (!form.age || form.age < 15 || form.age > 100) next.age = 'Age must be between 15 and 100.';
    if (!form.gender) next.gender = 'Select a gender.';
    if (!form.courseId) next.courseId = 'Select a course.';
    if (!form.enrollmentDate) next.enrollmentDate = 'Choose an enrollment date.';
    else if (form.enrollmentDate > new Date().toISOString().slice(0, 10)) {
      next.enrollmentDate = 'Enrollment date cannot be in the future.';
    }
    if (!form.status) next.status = 'Select a status.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    if (!validate()) {
      setFormError('Please fix the highlighted fields before saving.');
      return;
    }

    const payload: StudentPayload = {
      ...form,
      studentId: form.studentId.trim().toUpperCase(),
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      courseId: Number(form.courseId),
      age: Number(form.age),
    };

    setSaving(true);
    try {
      if (isEdit) {
        await updateStudent(Number(id), payload);
        toast(`${payload.fullName}'s record was updated.`);
        navigate(`/students/${id}`);
      } else {
        const created = await createStudent(payload);
        toast(`${created.fullName} was registered successfully.`);
        navigate(`/students/${created.id}`);
      }
    } catch (error) {
      setErrors(getFieldErrors(error));
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4" aria-label="Loading student form">
        <div className="skeleton h-8 w-52" />
        <div className="card space-y-4 p-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="skeleton h-10 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <Link
          to={isEdit ? `/students/${id}` : '/students'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {isEdit ? 'Back to profile' : 'Back to students'}
        </Link>
        <h2 className="mt-3 text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">
          {isEdit ? 'Edit student' : 'Add a new student'}
        </h2>
        <p className="mt-1 text-sm text-ink-500">
          {isEdit
            ? 'Update the student record. Changes are saved to the database immediately.'
            : 'Enter the student details and assign a course to enroll them.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-sm font-semibold text-ink-900">Personal information</h3>
          <p className="text-xs text-ink-400">Fields marked with * are required.</p>
        </div>

        <div className="space-y-6 p-6">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
              {formError}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              id="fullName"
              label="Full name"
              error={errors.fullName}
              required
              hint="Use the name shown on official records."
            >
              <input
                id="fullName"
                className={`input ${errors.fullName ? 'input-error' : ''}`}
                value={form.fullName}
                onChange={(event) => update('fullName', event.target.value)}
                placeholder="e.g. Ada Lovelace"
                autoComplete="name"
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'fullName-error' : 'fullName-hint'}
              />
            </Field>

            <Field id="studentId" label="Student ID" error={errors.studentId} required hint="Example: STU-2026-001">
              <input
                id="studentId"
                className={`input font-mono uppercase ${errors.studentId ? 'input-error' : ''}`}
                value={form.studentId}
                onChange={(event) => update('studentId', event.target.value)}
                placeholder="STU-2026-001"
                aria-invalid={Boolean(errors.studentId)}
                aria-describedby={errors.studentId ? 'studentId-error' : 'studentId-hint'}
              />
            </Field>

            <Field id="email" label="Email address" error={errors.email} required>
              <input
                id="email"
                type="email"
                className={`input ${errors.email ? 'input-error' : ''}`}
                value={form.email}
                onChange={(event) => update('email', event.target.value)}
                placeholder="student@example.com"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
              />
            </Field>

            <Field id="phone" label="Phone number" error={errors.phone} required>
              <input
                id="phone"
                type="tel"
                className={`input ${errors.phone ? 'input-error' : ''}`}
                value={form.phone}
                onChange={(event) => update('phone', event.target.value)}
                placeholder="+1 555 0100"
                autoComplete="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'phone-error' : undefined}
              />
            </Field>

            <Field id="age" label="Age" error={errors.age} required>
              <input
                id="age"
                type="number"
                min={15}
                max={100}
                className={`input ${errors.age ? 'input-error' : ''}`}
                value={form.age}
                onChange={(event) => update('age', Number(event.target.value))}
                aria-invalid={Boolean(errors.age)}
                aria-describedby={errors.age ? 'age-error' : undefined}
              />
            </Field>

            <Field id="gender" label="Gender" error={errors.gender} required>
              <select
                id="gender"
                className={`input ${errors.gender ? 'input-error' : ''}`}
                value={form.gender}
                onChange={(event) => update('gender', event.target.value as StudentPayload['gender'])}
                aria-invalid={Boolean(errors.gender)}
                aria-describedby={errors.gender ? 'gender-error' : undefined}
              >
                <option value="">Select gender</option>
                <option value="FEMALE">Female</option>
                <option value="MALE">Male</option>
                <option value="OTHER">Other</option>
              </select>
            </Field>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <h3 className="mb-4 text-sm font-semibold text-ink-900">Enrollment details</h3>
            <div className="grid gap-5 sm:grid-cols-3">
              <Field id="courseId" label="Course" error={errors.courseId} required>
                <select
                  id="courseId"
                  className={`input ${errors.courseId ? 'input-error' : ''}`}
                  value={form.courseId}
                  onChange={(event) =>
                    update('courseId', event.target.value ? Number(event.target.value) : '')
                  }
                  aria-invalid={Boolean(errors.courseId)}
                  aria-describedby={errors.courseId ? 'courseId-error' : undefined}
                >
                  <option value="">Select course</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.id} disabled={course.status === 'INACTIVE'}>
                      {course.name} ({course.code}){course.status === 'INACTIVE' ? ' — inactive' : ''}
                    </option>
                  ))}
                </select>
              </Field>

              <Field id="enrollmentDate" label="Enrollment date" error={errors.enrollmentDate} required>
                <input
                  id="enrollmentDate"
                  type="date"
                  className={`input ${errors.enrollmentDate ? 'input-error' : ''}`}
                  value={form.enrollmentDate}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={(event) => update('enrollmentDate', event.target.value)}
                  aria-invalid={Boolean(errors.enrollmentDate)}
                  aria-describedby={errors.enrollmentDate ? 'enrollmentDate-error' : undefined}
                />
              </Field>

              <Field id="status" label="Status" error={errors.status} required>
                <select
                  id="status"
                  className={`input ${errors.status ? 'input-error' : ''}`}
                  value={form.status}
                  onChange={(event) => update('status', event.target.value as StudentPayload['status'])}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="GRADUATED">Graduated</option>
                  <option value="SUSPENDED">Suspended</option>
                </select>
              </Field>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:flex-row sm:justify-end">
          <Link to={isEdit ? `/students/${id}` : '/students'} className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : isEdit ? (
              <Save className="h-4 w-4" aria-hidden="true" />
            ) : (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            )}
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Register student'}
          </button>
        </div>
      </form>
    </div>
  );
}
