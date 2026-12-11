import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Cake,
  Mail,
  Pencil,
  Phone,
  Trash2,
  UserRound,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { deleteStudent, fetchStudent } from '../api/students';
import { Avatar } from '../components/Avatar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import type { Student } from '../types';
import { formatDate, formatDateTime } from '../utils/format';

export default function StudentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setStudent(await fetchStudent(Number(id)));
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = async () => {
    if (!student) return;
    setDeleting(true);
    try {
      await deleteStudent(student.id);
      toast(`${student.fullName} was removed from the directory.`);
      navigate('/students', { replace: true });
    } catch (deleteError) {
      toast(getErrorMessage(deleteError), 'error');
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-5" aria-label="Loading student profile">
        <div className="skeleton h-8 w-40" />
        <div className="card p-6">
          <div className="flex gap-5">
            <div className="skeleton h-16 w-16 rounded-full" />
            <div className="space-y-3">
              <div className="skeleton h-5 w-52" />
              <div className="skeleton h-3.5 w-64" />
            </div>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card h-28 p-5" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="card mx-auto max-w-lg p-8 text-center">
        <p className="text-sm font-medium text-rose-600">{error || 'Student not found.'}</p>
        <div className="mt-5 flex justify-center gap-3">
          <button type="button" className="btn-secondary" onClick={() => void load()}>
            Try again
          </button>
          <Link to="/students" className="btn-primary">
            Back to students
          </Link>
        </div>
      </div>
    );
  }

  const details = [
    { icon: Mail, label: 'Email address', value: student.email },
    { icon: Phone, label: 'Phone number', value: student.phone },
    { icon: Cake, label: 'Age', value: `${student.age} years` },
    { icon: UserRound, label: 'Gender', value: student.gender.charAt(0) + student.gender.slice(1).toLowerCase() },
    { icon: BookOpen, label: 'Course', value: student.course ? `${student.course.name} (${student.course.code})` : '—' },
    { icon: CalendarDays, label: 'Enrollment date', value: formatDate(student.enrollmentDate) },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link
        to="/students"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to students
      </Link>

      <div className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-navy-900 via-navy-800 to-brand-700" />
        <div className="px-6 pb-6">
          <div className="-mt-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="rounded-full ring-4 ring-white">
                <Avatar name={student.fullName} size="lg" />
              </div>
              <div className="pb-1">
                <h2 className="text-xl font-bold tracking-tight text-ink-900">{student.fullName}</h2>
                <p className="font-mono text-xs text-ink-500">{student.studentId}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 sm:pb-1">
              <Link to={`/students/${student.id}/edit`} className="btn-secondary">
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Edit
              </Link>
              <button type="button" className="btn-danger" onClick={() => setConfirmOpen(true)}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </button>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <StatusBadge status={student.status} />
            <span className="text-xs text-ink-400">Registered {formatDateTime(student.createdAt)}</span>
            <span className="hidden text-xs text-ink-400 sm:inline">
              · Last updated {formatDateTime(student.updatedAt)}
            </span>
          </div>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Student details">
        {details.map((detail) => (
          <div key={detail.label} className="card p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-ink-400">
              <detail.icon className="h-4 w-4" aria-hidden="true" />
              {detail.label}
            </div>
            <p className="mt-2 text-sm font-semibold break-words text-ink-900">{detail.value}</p>
          </div>
        ))}
      </section>

      <section className="card p-6">
        <h3 className="text-sm font-semibold text-ink-900">Enrollment summary</h3>
        <div className="mt-4 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-ink-400">Course</p>
            <p className="mt-1 text-sm font-medium text-ink-900">{student.course?.name ?? '—'}</p>
          </div>
          <div>
            <p className="text-xs text-ink-400">Course code</p>
            <p className="mt-1 font-mono text-sm font-medium text-ink-900">{student.course?.code ?? '—'}</p>
          </div>
          <div>
            <p className="text-xs text-ink-400">Current status</p>
            <div className="mt-1">
              <StatusBadge status={student.status} />
            </div>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete student record?"
        description={`This permanently removes ${student.fullName} (${student.studentId}) and cannot be undone.`}
        confirmLabel="Delete student"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
}
