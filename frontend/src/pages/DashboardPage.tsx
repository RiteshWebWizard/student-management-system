import {
  ArrowUpRight,
  BookOpen,
  CalendarClock,
  GraduationCap,
  UserPlus,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchCourseDistribution, fetchDashboardStats, fetchEnrollmentTrend } from '../api/dashboard';
import { getErrorMessage } from '../api/client';
import { Avatar } from '../components/Avatar';
import { CardSkeleton, ChartSkeleton } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import type { CourseDistribution, DashboardStats, EnrollmentPoint } from '../types';
import { formatDate, formatMonth, timeAgo } from '../utils/format';

const chartColors = ['#3568f4', '#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#f43f5e'];

const activityColors: Record<string, string> = {
  STUDENT_CREATED: 'bg-emerald-500',
  STUDENT_UPDATED: 'bg-brand-500',
  STUDENT_DELETED: 'bg-rose-500',
  COURSE_CREATED: 'bg-violet-500',
  COURSE_UPDATED: 'bg-cyan-500',
  COURSE_DELETED: 'bg-amber-500',
  ACCOUNT_UPDATED: 'bg-slate-400',
};

export default function DashboardPage() {
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [enrollment, setEnrollment] = useState<EnrollmentPoint[]>([]);
  const [distribution, setDistribution] = useState<CourseDistribution[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, enrollmentData, distributionData] = await Promise.all([
        fetchDashboardStats(),
        fetchEnrollmentTrend(),
        fetchCourseDistribution(),
      ]);
      setStats(statsData);
      setEnrollment(enrollmentData);
      setDistribution(distributionData);
    } catch (error) {
      toast(getErrorMessage(error), 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const cards = stats
    ? [
        {
          label: 'Total students',
          value: stats.totalStudents,
          icon: Users,
          tone: 'bg-brand-50 text-brand-600',
          note: `${stats.newStudentsThisMonth} enrolled this month`,
        },
        {
          label: 'Active students',
          value: stats.activeStudents,
          icon: CalendarClock,
          tone: 'bg-emerald-50 text-emerald-600',
          note: stats.totalStudents
            ? `${Math.round((stats.activeStudents / stats.totalStudents) * 100)}% of all students`
            : 'No students yet',
        },
        {
          label: 'Total courses',
          value: stats.totalCourses,
          icon: BookOpen,
          tone: 'bg-violet-50 text-violet-600',
          note: `${stats.activeCourses} active courses`,
        },
        {
          label: 'Graduated',
          value: stats.graduatedStudents,
          icon: GraduationCap,
          tone: 'bg-amber-50 text-amber-600',
          note: 'Completed programs',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink-900 sm:text-2xl">Dashboard overview</h2>
          <p className="mt-1 text-sm text-ink-500">
            A real-time summary of student records and course enrollment.
          </p>
        </div>
        <Link to="/students" className="btn-secondary self-start text-sm sm:self-auto">
          View all students
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Key statistics">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => <CardSkeleton key={index} />)
          : cards.map((card) => (
              <div key={card.label} className="card p-5 transition-shadow hover:shadow-pop">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-ink-500">{card.label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-ink-900">{card.value}</p>
                  </div>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.tone}`}>
                    <card.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-4 text-xs text-ink-400">{card.note}</p>
              </div>
            ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-5">
        <div className="card xl:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-ink-900">Student enrollment</h3>
              <p className="text-xs text-ink-400">New registrations in the last 6 months</p>
            </div>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">6 months</span>
          </div>
          <div className="h-72 px-2 py-4">
            {loading ? (
              <ChartSkeleton height="h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={enrollment} margin={{ top: 8, right: 16, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="enrollmentFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3568f4" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#3568f4" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tick={{ fill: '#94a3b8', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    labelFormatter={(value) => `Month: ${formatMonth(String(value))}`}
                    formatter={(value) => [`${value} students`, 'Enrolled']}
                    contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="students"
                    stroke="#3568f4"
                    strokeWidth={2.5}
                    fill="url(#enrollmentFill)"
                    activeDot={{ r: 5, strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card xl:col-span-2">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-ink-900">Course distribution</h3>
            <p className="text-xs text-ink-400">Students per course</p>
          </div>
          <div className="h-72 px-2 py-4">
            {loading ? (
              <ChartSkeleton height="h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={distribution}
                    dataKey="students"
                    nameKey="code"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {distribution.map((entry, index) => (
                      <Cell key={entry.code} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => [`${value} students`, name]}
                    contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 13 }}
                  />
                  <Legend
                    layout="vertical"
                    align="right"
                    verticalAlign="middle"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => <span className="text-xs text-ink-500">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-5">
        <div className="card xl:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-ink-900">Recently registered students</h3>
              <p className="text-xs text-ink-400">Latest additions to the student directory</p>
            </div>
            <Link to="/students" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="skeleton h-9 w-9 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3 w-36" />
                    <div className="skeleton h-2.5 w-52" />
                  </div>
                </div>
              ))}
            </div>
          ) : stats?.recentStudents.length ? (
            <ul className="divide-y divide-slate-100">
              {stats.recentStudents.map((student) => (
                <li key={student.id}>
                  <Link
                    to={`/students/${student.id}`}
                    className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-slate-50/70"
                  >
                    <Avatar name={student.fullName} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink-900">{student.fullName}</p>
                      <p className="truncate text-xs text-ink-400">
                        {student.studentId} · {student.course?.name ?? 'No course'}
                      </p>
                    </div>
                    <div className="hidden text-right sm:block">
                      <p className="text-xs text-ink-500">{formatDate(student.enrollmentDate)}</p>
                      <div className="mt-1 flex justify-end">
                        <StatusBadge status={student.status} />
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 py-10 text-center text-sm text-ink-500">
              No students yet.{' '}
              <Link to="/students/new" className="font-semibold text-brand-600">
                Add the first student
              </Link>
              .
            </div>
          )}
        </div>

        <div className="card xl:col-span-2">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-ink-900">Recent activity</h3>
            <p className="text-xs text-ink-400">Changes made by administrators</p>
          </div>
          {loading ? (
            <div className="space-y-4 p-5">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="skeleton h-3 w-44" />
                  <div className="skeleton h-2.5 w-24" />
                </div>
              ))}
            </div>
          ) : stats?.recentActivity.length ? (
            <ul className="space-y-4 p-5">
              {stats.recentActivity.map((activity) => (
                <li key={activity.id} className="flex gap-3">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${activityColors[activity.type] ?? 'bg-slate-400'}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-sm leading-snug text-ink-700">{activity.message}</p>
                    <p className="mt-0.5 text-xs text-ink-400">
                      {activity.performedBy === 'system' ? 'System setup' : activity.performedBy} ·{' '}
                      {timeAgo(activity.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-ink-500">No activity recorded yet.</p>
          )}
        </div>
      </section>

      <section className="card flex flex-col items-start justify-between gap-4 bg-gradient-to-r from-navy-900 to-navy-800 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-semibold">Ready to enroll a new student?</h3>
          <p className="mt-1 text-sm text-slate-400">
            Add a complete student record and assign a course in under a minute.
          </p>
        </div>
        <Link
          to="/students/new"
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-slate-100"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Add student
        </Link>
      </section>
    </div>
  );
}
