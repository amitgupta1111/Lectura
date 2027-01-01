import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Plus,
  Users,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import AlertBanner from '../components/AlertBanner';
import Badge from '../components/Badge';

const AdminDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const [coursesRes, instructorsRes, lecturesRes] = await Promise.all([
          api.get('/courses'),
          api.get('/instructors'),
          api.get('/lectures'),
        ]);
        setCourses(coursesRes.data.courses || []);
        setInstructors(instructorsRes.data.instructors || []);
        setLectures(lecturesRes.data.lectures || []);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load dashboard data.'));
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  const upcomingLectures = lectures.slice(0, 6);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Admin Overview
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage courses, instructors, and conflict-free lecture schedules.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/admin/courses"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Add Course
            </Link>
            <Link
              to="/admin/schedule"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <Calendar className="h-4 w-4" />
              Assign Lecture
            </Link>
          </div>
        </div>

        <AlertBanner type="error" message={error} onClose={() => setError('')} />

        {loading ? (
          <Spinner label="Loading overview..." />
        ) : (
          <>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Link
                to="/admin/courses"
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                </div>
                <p className="mt-5 text-3xl font-bold text-slate-900">
                  {courses.length}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-500">
                  Total Courses
                </p>
              </Link>

              <Link
                to="/admin/instructors"
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Users className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                </div>
                <p className="mt-5 text-3xl font-bold text-slate-900">
                  {instructors.length}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-500">
                  Registered Instructors
                </p>
              </Link>

              <Link
                to="/admin/schedule"
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                </div>
                <p className="mt-5 text-3xl font-bold text-slate-900">
                  {lectures.length}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-500">
                  Scheduled Lectures
                </p>
              </Link>
            </div>

            <div className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <h2 className="text-base font-semibold text-slate-900">
                  Scheduled Lectures
                </h2>
                <Link
                  to="/admin/schedule"
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View all
                </Link>
              </div>

              {upcomingLectures.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <Calendar className="mx-auto h-9 w-9 text-slate-300" />
                  <p className="mt-3 text-sm font-medium text-slate-700">
                    No lectures scheduled yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Create a course and assign batches to instructors.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-medium">Course</th>
                        <th className="px-6 py-3 font-medium">Batch</th>
                        <th className="px-6 py-3 font-medium">Instructor</th>
                        <th className="px-6 py-3 font-medium">Date</th>
                        <th className="px-6 py-3 font-medium">Level</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {upcomingLectures.map((lecture) => (
                        <tr key={lecture._id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3.5 font-medium text-slate-900">
                            {lecture.courseId?.name || '—'}
                          </td>
                          <td className="px-6 py-3.5 text-slate-600">
                            {lecture.batchName || 'Batch 1'}
                          </td>
                          <td className="px-6 py-3.5 text-slate-700">
                            {lecture.instructorId?.name || '—'}
                          </td>
                          <td className="px-6 py-3.5 font-mono text-xs text-slate-600">
                            {lecture.date}
                          </td>
                          <td className="px-6 py-3.5">
                            {lecture.courseId?.level ? (
                              <Badge variant={lecture.courseId.level}>
                                {lecture.courseId.level}
                              </Badge>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
