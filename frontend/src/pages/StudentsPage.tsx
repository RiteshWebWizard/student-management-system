import {
  ArrowDownUp,
  Eye,
  Filter,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { fetchCourses } from '../api/courses';
import { deleteStudent, fetchStudents } from '../api/students';
import { Avatar } from '../components/Avatar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Pagination } from '../components/Pagination';
import { TableSkeleton } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import type { Course, PageResponse, Student, StudentStatus } from '../types';
import { formatDate } from '../utils/format';

const PAGE_SIZE = 8;

const sortOptions = [
  { value: 'createdAt', label: 'Newest registered' },
  { value: 'studentId', label: 'Student ID' },
  { value: 'name', label: 'Name' },
  { value: 'enrollmentDate', label: 'Enrollment date' },
];

export default function StudentsPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState('');
  const search = useDebounce(searchInput, 350);
  const [courseId, setCourseId] = useState<number | ''>('');
  const [status, setStatus] = useState<StudentStatus | ''>('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);
  const [data, setData] = useState<PageResponse<Student> | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCourses()
      .then(setCourses)
      .catch((courseError) => toast(getErrorMessage(courseError), 'error'));
  }, [toast]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchStudents({ search, courseId, status, page, size: PAGE_SIZE, sortBy, direction });
      setData(result);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, [search, courseId, status, page, sortBy, direction]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(0);
  }, [search, courseId, status]);

  useEffect(() => {
    const success = searchParams.get('created');
    if (success) {
      toast('Student registered successfully.');
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, toast]);

  const hasFilters = Boolean(search.trim() || courseId || status);

  const clearFilters = () => {
    setSearchInput('');
    setCourseId('');
    setStatus('');
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteStudent(deleteTarget.id);
      toast(`${deleteTarget.fullName} was removed.`);
      setDeleteTarget(null);
      if (data && data.content.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        void load();
      }
    } catch (deleteError) {
      toast(getErrorMessage(deleteError), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">Student directory</h2>
          <p className="mt-1 text-sm text-ink-500">
            Search, filter and manage every student record in the system.
          </p>
        </div>
        <Link to="/students/new" className="btn-primary self-start sm:self-auto">
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Add student
        </Link>
      </div>

      <div className="card">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 xl:flex-row xl:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-400"
              aria-hidden="true"
            />
            <input
              type="search"
              className="input pl-10"
              placeholder="Search by name, student ID or email…"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              aria-label="Search students"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:flex">
            <div className="relative">
              <Filter
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-400"
                aria-hidden="true"
              />
              <select
                className="input py-2.5 pl-8 text-sm"
                value={courseId}
                onChange={(event) => setCourseId(event.target.value ? Number(event.target.value) : '')}
                aria-label="Filter by course"
              >
                <option value="">All courses</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.code}
                  </option>
                ))}
              </select>
            </div>

            <select
              className="input py-2.5 text-sm"
              value={status}
              onChange={(event) => setStatus(event.target.value as StudentStatus | '')}
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="GRADUATED">Graduated</option>
              <option value="SUSPENDED">Suspended</option>
            </select>

            <div className="relative">
              <ArrowDownUp
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-400"
                aria-hidden="true"
              />
              <select
                className="input py-2.5 pl-8 text-sm"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                aria-label="Sort students"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn-secondary px-3 py-2.5 text-sm"
              onClick={() => setDirection((current) => (current === 'asc' ? 'desc' : 'asc'))}
              title={direction === 'asc' ? 'Ascending order' : 'Descending order'}
              aria-label={`Sort ${direction === 'asc' ? 'ascending' : 'descending'}`}
            >
              <ArrowDownUp
                className={`h-4 w-4 transition-transform ${direction === 'asc' ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
              {direction === 'asc' ? 'ASC' : 'DESC'}
            </button>
          </div>
        </div>

        {hasFilters && (
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-2.5">
            <p className="text-xs font-medium text-ink-500">
              Filters applied
              {data ? ` · ${data.totalElements} matching student${data.totalElements === 1 ? '' : 's'}` : ''}
            </p>
            <button
              type="button"
              className="inline-flex items-center gap-1 text-xs font-semibold text-ink-500 hover:text-ink-900"
              onClick={clearFilters}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Clear filters
            </button>
          </div>
        )}

        {loading ? (
          <TableSkeleton rows={PAGE_SIZE} />
        ) : error ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-rose-600">{error}</p>
            <button type="button" className="btn-secondary mt-4" onClick={() => void load()}>
              Try again
            </button>
          </div>
        ) : !data || data.content.length === 0 ? (
          <EmptyState
            icon={Users}
            title={hasFilters ? 'No students match your filters' : 'No students yet'}
            description={
              hasFilters
                ? 'Try a different name, course or status, or clear the filters to see all records.'
                : 'Add the first student record to start building your directory.'
            }
            action={
              hasFilters ? (
                <button type="button" className="btn-secondary" onClick={clearFilters}>
                  Clear filters
                </button>
              ) : (
                <Link to="/students/new" className="btn-primary">
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Add student
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/70">
                  <tr>
                    <th scope="col" className="table-th">
                      Student
                    </th>
                    <th scope="col" className="table-th hidden md:table-cell">
                      Student ID
                    </th>
                    <th scope="col" className="table-th hidden lg:table-cell">
                      Course
                    </th>
                    <th scope="col" className="table-th hidden sm:table-cell">
                      Enrolled
                    </th>
                    <th scope="col" className="table-th">
                      Status
                    </th>
                    <th scope="col" className="table-th text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.content.map((student) => (
                    <tr key={student.id} className="group transition-colors hover:bg-slate-50/70">
                      <td className="table-td">
                        <div className="flex items-center gap-3">
                          <Avatar name={student.fullName} />
                          <div className="min-w-0">
                            <Link
                              to={`/students/${student.id}`}
                              className="block truncate font-medium text-ink-900 hover:text-brand-600"
                            >
                              {student.fullName}
                            </Link>
                            <p className="truncate text-xs text-ink-400">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="table-td hidden font-mono text-xs md:table-cell">{student.studentId}</td>
                      <td className="table-td hidden lg:table-cell">
                        {student.course ? (
                          <span className="inline-flex items-center rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-ink-700">
                            {student.course.code}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="table-td hidden whitespace-nowrap sm:table-cell">
                        {formatDate(student.enrollmentDate)}
                      </td>
                      <td className="table-td">
                        <StatusBadge status={student.status} />
                      </td>
                      <td className="table-td">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            to={`/students/${student.id}`}
                            className="rounded-lg p-2 text-ink-400 transition-colors hover:bg-slate-100 hover:text-ink-700"
                            aria-label={`View ${student.fullName}`}
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/students/${student.id}/edit`}
                            className="rounded-lg p-2 text-ink-400 transition-colors hover:bg-slate-100 hover:text-brand-600"
                            aria-label={`Edit ${student.fullName}`}
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(student)}
                            className="rounded-lg p-2 text-ink-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            aria-label={`Delete ${student.fullName}`}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              size={data.size}
              onPageChange={(nextPage) => {
                setPage(nextPage);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete student record?"
        description={`This permanently removes ${deleteTarget?.fullName ?? 'this student'} (${deleteTarget?.studentId ?? ''}) and cannot be undone.`}
        confirmLabel="Delete student"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
