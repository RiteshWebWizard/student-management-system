import {
  BookOpen,
  Clock3,
  LoaderCircle,
  Pencil,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../api/client';
import { createCourse, deleteCourse, fetchCourses, updateCourse } from '../api/courses';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CourseFormModal } from '../components/CourseFormModal';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import type { Course, CoursePayload } from '../types';
import { formatDuration } from '../utils/format';

export default function CoursesPage() {
  const { toast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setCourses(await fetchCourses());
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (course: Course) => {
    setEditing(course);
    setModalOpen(true);
  };

  const handleSubmit = async (payload: CoursePayload) => {
    setSaving(true);
    try {
      if (editing) {
        await updateCourse(editing.id, payload);
        toast(`${payload.name} was updated.`);
      } else {
        await createCourse(payload);
        toast(`${payload.name} was created.`);
      }
      setModalOpen(false);
      setEditing(null);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCourse(deleteTarget.id);
      toast(`${deleteTarget.name} was deleted.`);
      setDeleteTarget(null);
      await load();
    } catch (deleteError) {
      toast(getErrorMessage(deleteError), 'error');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const totalStudents = courses.reduce((sum, course) => sum + course.studentCount, 0);
  const activeCourses = courses.filter((course) => course.status === 'ACTIVE').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">Courses</h2>
          <p className="mt-1 text-sm text-ink-500">
            Manage the course catalogue and track enrollment for each program.
          </p>
        </div>
        <button type="button" className="btn-primary self-start sm:self-auto" onClick={openCreate}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add course
        </button>
      </div>

      {!loading && courses.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <p className="text-sm text-ink-500">Total courses</p>
            <p className="mt-1.5 text-2xl font-bold text-ink-900">{courses.length}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-ink-500">Active courses</p>
            <p className="mt-1.5 text-2xl font-bold text-ink-900">{activeCourses}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-ink-500">Total enrollments</p>
            <p className="mt-1.5 text-2xl font-bold text-ink-900">{totalStudents}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-label="Loading courses">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="card space-y-4 p-5">
              <div className="skeleton h-4 w-40" />
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-3/4" />
              <div className="skeleton h-8 w-28 rounded-lg" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="card px-6 py-14 text-center">
          <p className="text-sm font-medium text-rose-600">{error}</p>
          <button type="button" className="btn-secondary mt-4" onClick={() => void load()}>
            Try again
          </button>
        </div>
      ) : courses.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={BookOpen}
            title="No courses yet"
            description="Create a course so students can be assigned to it."
            action={
              <button type="button" className="btn-primary" onClick={openCreate}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add course
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <article key={course.id} className="card flex flex-col p-5 transition-shadow hover:shadow-pop">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-ink-900">{course.name}</h3>
                    <p className="font-mono text-xs text-ink-400">{course.code}</p>
                  </div>
                </div>
                <StatusBadge status={course.status} kind="course" />
              </div>

              <p className="mt-4 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-500">
                {course.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4 text-xs text-ink-500">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {course.studentCount} student{course.studentCount === 1 ? '' : 's'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatDuration(course.durationMonths)}
                </span>
                <div className="ml-auto flex items-center gap-1">
                  <Link
                    to={`/students?course=${course.id}`}
                    className="rounded-lg px-2 py-1.5 text-xs font-semibold text-brand-600 hover:bg-brand-50"
                  >
                    View students
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEdit(course)}
                    className="rounded-lg p-1.5 text-ink-400 hover:bg-slate-100 hover:text-ink-700"
                    aria-label={`Edit ${course.name}`}
                    title="Edit course"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(course)}
                    className="rounded-lg p-1.5 text-ink-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${course.name}`}
                    title="Delete course"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <CourseFormModal
        open={modalOpen}
        course={editing}
        saving={saving}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete course?"
        description={
          deleteTarget && deleteTarget.studentCount > 0
            ? `${deleteTarget.name} has ${deleteTarget.studentCount} enrolled student(s). Move them to another course first.`
            : `This permanently removes ${deleteTarget?.name ?? 'this course'}. This action cannot be undone.`
        }
        confirmLabel="Delete course"
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />

      {saving && (
        <div className="sr-only" role="status">
          <LoaderCircle className="animate-spin" /> Saving course
        </div>
      )}
    </div>
  );
}
