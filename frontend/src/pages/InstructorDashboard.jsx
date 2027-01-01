import { useEffect, useState } from 'react';
import { BookOpen, Calendar, Sparkles } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import AlertBanner from '../components/AlertBanner';
import BrutalCard from '../components/BrutalCard';
import BrutalBadge from '../components/BrutalBadge';
import StatCard from '../components/StatCard';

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
    <div className="min-h-screen bg-cream">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Bento Hero */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          <BrutalCard
            surface="purple"
            shadow="lg"
            className="flex flex-col justify-between p-7 md:col-span-8"
          >
            <div className="inline-flex w-fit items-center gap-1.5 rounded-lg border-2 border-brutal-black bg-brutal-yellow px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wide text-brutal-black">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2.5} />
              Instructor Panel
            </div>
            <div className="mt-6">
              <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                My Assigned Lectures
              </h1>
              <p className="mt-2 text-sm font-medium text-white/90">
                Welcome back, <span className="font-bold text-brutal-yellow">{user?.name}</span>.
                Every lecture date assigned to you is listed below.
              </p>
            </div>
          </BrutalCard>

          <StatCard
            surface="mint"
            iconBg="bg-white"
            icon={Calendar}
            value={lectures.length}
            label="Assigned Lectures"
            sublabel="Your personal schedule"
            className="md:col-span-4"
          />
        </div>

        <div className="mt-5">
          <AlertBanner type="error" message={error} onClose={() => setError('')} />
        </div>

        {loading ? (
          <Spinner label="Loading your schedule..." />
        ) : lectures.length === 0 ? (
          <BrutalCard className="mt-6 px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border-2 border-brutal-black bg-brutal-yellow shadow-brutal-sm">
              <Calendar className="h-7 w-7" strokeWidth={2.5} />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">
              No lectures assigned yet
            </h3>
            <p className="mt-1 text-sm font-medium text-neutral-600">
              Once an admin assigns lectures to you, they will appear here.
            </p>
          </BrutalCard>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {lectures.map((lecture) => (
              <BrutalCard
                key={lecture._id}
                interactive
                className="flex flex-col overflow-hidden"
              >
                <div className="relative h-40 border-b-2 border-brutal-black bg-cream">
                  {lecture.courseId?.imageUrl ? (
                    <img
                      src={lecture.courseId.imageUrl}
                      alt={lecture.courseId.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-brutal-mint/40 text-brutal-black">
                      <BookOpen className="h-11 w-11" strokeWidth={2} />
                    </div>
                  )}
                  {lecture.courseId?.level && (
                    <div className="absolute right-3 top-3">
                      <BrutalBadge variant={lecture.courseId.level}>
                        {lecture.courseId.level}
                      </BrutalBadge>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="inline-flex w-fit items-center gap-1.5 rounded-lg border-2 border-brutal-black bg-brutal-yellow px-2.5 py-1 font-display text-xs font-bold shadow-[2px_2px_0px_#171717]">
                    <Calendar className="h-3.5 w-3.5" strokeWidth={2.5} />
                    {formatReadableDate(lecture.date)}
                  </div>

                  <h3 className="mt-3.5 font-display text-lg font-bold leading-snug">
                    {lecture.courseId?.name || 'Course'}
                  </h3>

                  <p className="mt-1.5 text-xs font-semibold text-neutral-600">
                    {lecture.batchName || 'Batch 1'}
                    {lecture.topic ? ` · ${lecture.topic}` : ''}
                  </p>
                </div>
              </BrutalCard>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default InstructorDashboard;
