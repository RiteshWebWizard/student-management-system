import type { CourseStatus, StudentStatus } from '../types';

const studentStyles: Record<StudentStatus, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  INACTIVE: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  GRADUATED: 'bg-brand-50 text-brand-700 ring-brand-600/20',
  SUSPENDED: 'bg-amber-50 text-amber-700 ring-amber-600/20',
};

const courseStyles: Record<CourseStatus, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  INACTIVE: 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

const labels: Record<string, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  GRADUATED: 'Graduated',
  SUSPENDED: 'Suspended',
};

interface StatusBadgeProps {
  status: StudentStatus | CourseStatus;
  kind?: 'student' | 'course';
}

export function StatusBadge({ status, kind = 'student' }: StatusBadgeProps) {
  const style = kind === 'course' ? courseStyles[status as CourseStatus] : studentStyles[status as StudentStatus];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {labels[status] ?? status}
    </span>
  );
}
