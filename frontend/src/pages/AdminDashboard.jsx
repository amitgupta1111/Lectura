import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import AlertBanner from '../components/AlertBanner';
import BrutalCard from '../components/BrutalCard';
import BrutalButton from '../components/BrutalButton';
import BrutalBadge from '../components/BrutalBadge';
import StatCard from '../components/StatCard';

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
    <div className="min-h-screen bg-cream">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Bento Hero + Quick Actions */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <BrutalCard
            surface="purple"
            shadow="lg"
            className="flex flex-col justify-between gap-6 p-7 sm:flex-row sm:items-end lg:col-span-8"
          >
            <div>
              <BrutalBadge variant="yellow">Admin Control</BrutalBadge>
              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Admin Overview
              </h1>
              <p className="mt-2 max-w-xl text-sm font-medium text-white/90">
                Manage courses, instructors, and conflict-free lecture schedules
                from one structured dashboard.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <BrutalButton as={Link} to="/admin/courses" variant="secondary">
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                Add Course
              </BrutalButton>
              <BrutalButton as={Link} to="/admin/schedule" variant="white">
                <Calendar className="h-4 w-4" strokeWidth={2.5} />
                Assign Lecture
              </BrutalButton>
            </div>
          </BrutalCard>

          <BrutalCard
            surface="mint"
            shadow="lg"
            className="flex flex-col justify-between p-6 lg:col-span-4"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-brutal-black bg-white shadow-brutal-sm">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <div className="mt-5">
              <p className="font-display text-lg font-bold leading-snug">
                Zero Double-Bookings
              </p>
              <p className="mt-1 text-xs font-medium text-neutral-800">
                Every assignment is protected by backend validation and a unique
                instructor + date index.
              </p>
            </div>
          </BrutalCard>
        </div>

        <div className="mt-5">
          <AlertBanner type="error" message={error} onClose={() => setError('')} />
        </div>

        {loading ? (
          <Spinner label="Loading overview..." />
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* KPI Bento Tiles */}
            <StatCard
              as={Link}
              to="/admin/courses"
              surface="white"
              iconBg="bg-brutal-purple text-white"
              icon={BookOpen}
              value={courses.length}
              label="Total Courses"
              sublabel="Active catalog"
              interactive
              className="md:col-span-4"
            />

            <StatCard
              as={Link}
              to="/admin/instructors"
              surface="yellow"
              iconBg="bg-white"
              icon={Users}
              value={instructors.length}
              label="Instructors"
              sublabel="Registered faculty"
              interactive
              className="md:col-span-4"
            />

            <StatCard
              as={Link}
              to="/admin/schedule"
              surface="white"
              iconBg="bg-brutal-mint"
              icon={Calendar}
              value={lectures.length}
              label="Scheduled Lectures"
              sublabel="Across all batches"
              interactive
              className="md:col-span-4"
            />

            {/* Upcoming Lectures Bento Table */}
            <BrutalCard shadow="lg" className="overflow-hidden md:col-span-8">
              <div className="flex items-center justify-between border-b-2 border-brutal-black bg-brutal-yellow px-6 py-4">
                <h2 className="font-display text-base font-bold uppercase tracking-wide">
                  Scheduled Lectures
                </h2>
                <Link
                  to="/admin/schedule"
                  className="inline-flex items-center gap-1 rounded-lg border-2 border-brutal-black bg-white px-2.5 py-1 font-display text-xs font-bold shadow-brutal-sm transition hover:-translate-y-0.5"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
                </Link>
              </div>

              {upcomingLectures.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border-2 border-brutal-black bg-cream">
                    <Calendar className="h-6 w-6 text-brutal-black" strokeWidth={2.5} />
                  </div>
                  <p className="mt-4 font-display text-sm font-bold">
                    No lectures scheduled yet
                  </p>
                  <p className="mt-1 text-xs font-medium text-neutral-600">
                    Create a course and assign batches to instructors.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b-2 border-brutal-black bg-cream font-display text-xs font-bold uppercase tracking-wider">
                      <tr>
                        <th className="px-5 py-3">Course</th>
                        <th className="px-5 py-3">Batch</th>
                        <th className="px-5 py-3">Instructor</th>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Level</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-brutal-black/15">
                      {upcomingLectures.map((lecture) => (
                        <tr key={lecture._id} className="transition hover:bg-cream/60">
                          <td className="px-5 py-3.5 font-display font-bold">
                            {lecture.courseId?.name || '—'}
                          </td>
                          <td className="px-5 py-3.5 font-medium text-neutral-700">
                            {lecture.batchName || 'Batch 1'}
                          </td>
                          <td className="px-5 py-3.5 font-medium">
                            {lecture.instructorId?.name || '—'}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="rounded-md border border-brutal-black bg-cream px-2 py-0.5 font-mono text-xs font-semibold">
                              {lecture.date}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            {lecture.courseId?.level ? (
                              <BrutalBadge variant={lecture.courseId.level}>
                                {lecture.courseId.level}
                              </BrutalBadge>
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
            </BrutalCard>

            {/* Quick Links Bento Stack */}
            <div className="flex flex-col gap-4 md:col-span-4">
              <BrutalCard surface="white" className="p-5">
                <h3 className="font-display text-sm font-bold uppercase tracking-wide">
                  Quick Jump
                </h3>
                <div className="mt-4 space-y-2.5">
                  <Link
                    to="/admin/courses"
                    className="flex items-center justify-between rounded-xl border-2 border-brutal-black bg-cream px-4 py-3 font-display text-sm font-bold transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brutal-yellow hover:shadow-brutal-sm"
                  >
                    Manage Courses
                    <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                  </Link>
                  <Link
                    to="/admin/instructors"
                    className="flex items-center justify-between rounded-xl border-2 border-brutal-black bg-cream px-4 py-3 font-display text-sm font-bold transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brutal-mint hover:shadow-brutal-sm"
                  >
                    Manage Instructors
                    <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                  </Link>
                  <Link
                    to="/admin/schedule"
                    className="flex items-center justify-between rounded-xl border-2 border-brutal-black bg-cream px-4 py-3 font-display text-sm font-bold transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-brutal-purple hover:text-white hover:shadow-brutal-sm"
                  >
                    Full Schedule Board
                    <ArrowRight className="h-4 w-4" strokeWidth={2.5} />
                  </Link>
                </div>
              </BrutalCard>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
