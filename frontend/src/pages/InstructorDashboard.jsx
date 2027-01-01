import { useEffect, useState } from 'react';
import { BookOpen, Calendar } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import AlertBanner from '../components/AlertBanner';
import Badge from '../components/Badge';

const InstructorDashboard = () => {
  const { user } = useAuth();
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyLectures = async () => {
      try {
        const { data } = await api.get('/lectures/my');
        setLectures(data.lectures || []);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load your lectures.'));
      } finally {
        setLoading(false);
      }
    };

    fetchMyLectures();
  }, []);

  const formatReadableDate = (dateStr) => {
    if (!dateStr) return '—';
    const [year, month, day] = dateStr.split('-').map(Number);
    const d = new Date(Date.UTC(year, month - 1, day));
    return d.toLocaleDateString('en-IN', {
      timeZone: 'UTC',
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              My Assigned Lectures
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Welcome back, <span className="font-medium text-slate-700">{user?.name}</span>. Here are all lectures assigned to you.
            </p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm">
            <Calendar className="h-4 w-4 text-indigo-600" />
            {lectures.length} {lectures.length === 1 ? 'lecture' : 'lectures'} assigned
          </div>
        </div>

        <AlertBanner type="error" message={error} onClose={() => setError('')} />

        {loading ? (
          <Spinner label="Loading your schedule..." />
        ) : lectures.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <Calendar className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              No lectures assigned yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Once an admin assigns lectures to you, they will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lectures.map((lecture) => (
              <div
                key={lecture._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-36 bg-slate-100">
                  {lecture.courseId?.imageUrl ? (
                    <img
                      src={lecture.courseId.imageUrl}
                      alt={lecture.courseId.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 text-indigo-300">
                      <BookOpen className="h-10 w-10" />
                    </div>
                  )}
                  {lecture.courseId?.level && (
                    <div className="absolute right-3 top-3">
                      <Badge variant={lecture.courseId.level}>
                        {lecture.courseId.level}
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="inline-flex w-fit items-center gap-1.5 rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatReadableDate(lecture.date)}
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-slate-900">
                    {lecture.courseId?.name || 'Course'}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-slate-500">
                    {lecture.batchName || 'Batch 1'}
                    {lecture.topic ? ` · ${lecture.topic}` : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default InstructorDashboard;
