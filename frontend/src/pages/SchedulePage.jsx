import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Calendar, Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import AlertBanner from '../components/AlertBanner';
import BrutalCard from '../components/BrutalCard';
import BrutalButton from '../components/BrutalButton';
import BrutalBadge from '../components/BrutalBadge';

const SchedulePage = () => {
  const [lectures, setLectures] = useState([]);
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Quick assign form
  const [courseId, setCourseId] = useState('');
  const [instructorId, setInstructorId] = useState('');
  const [batchName, setBatchName] = useState('Batch 1');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Filters
  const [filterInstructor, setFilterInstructor] = useState('');
  const [filterDate, setFilterDate] = useState('');

  const fetchAll = async () => {
    try {
      const [lecturesRes, coursesRes, instructorsRes] = await Promise.all([
        api.get('/lectures'),
        api.get('/courses'),
        api.get('/instructors'),
      ]);
      setLectures(lecturesRes.data.lectures || []);
      setCourses(coursesRes.data.courses || []);
      setInstructors(instructorsRes.data.instructors || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load schedule.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const selectedConflict = useMemo(() => {
    if (!instructorId || !date) return null;
    return lectures.find(
      (l) => String(l.instructorId?._id) === String(instructorId) && l.date === date
    );
  }, [lectures, instructorId, date]);

  const filteredLectures = useMemo(() => {
    return lectures.filter((l) => {
      if (
        filterInstructor &&
        String(l.instructorId?._id) !== String(filterInstructor)
      ) {
        return false;
      }
      if (filterDate && l.date !== filterDate) return false;
      return true;
    });
  }, [lectures, filterInstructor, filterDate]);

  const handleAssign = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.post('/lectures', {
        courseId,
        instructorId,
        batchName,
        topic,
        date,
      });
      setSuccess('Lecture assigned successfully.');
      setTopic('');
      setDate('');
      await fetchAll();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not assign lecture.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (lectureId) => {
    if (!window.confirm('Remove this lecture from the schedule?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/lectures/${lectureId}`);
      setSuccess('Lecture removed from schedule.');
      setLectures((prev) => prev.filter((l) => l._id !== lectureId));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not remove lecture.'));
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Bento Header */}
        <BrutalCard
          surface="purple"
          shadow="lg"
          className="mb-6 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-7"
        >
          <div>
            <BrutalBadge variant="yellow">
              {lectures.length} Scheduled
            </BrutalBadge>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white">
              Lecture Schedule
            </h1>
            <p className="mt-1 text-sm font-medium text-white/90">
              Assign lectures to instructors on specific dates without clashes.
            </p>
          </div>
        </BrutalCard>

        <div className="space-y-3">
          <AlertBanner type="error" message={error} onClose={() => setError('')} />
          <AlertBanner
            type="success"
            message={success}
            onClose={() => setSuccess('')}
          />
        </div>

        {loading ? (
          <Spinner label="Loading schedule..." />
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Assign form */}
            <BrutalCard shadow="lg" className="h-fit p-6 lg:col-span-4 lg:sticky lg:top-24">
              <h2 className="font-display text-lg font-bold">Assign Lecture</h2>
              <p className="mt-1 text-xs font-medium text-neutral-600">
                One instructor can teach only one lecture per date.
              </p>

              <form onSubmit={handleAssign} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                    Course
                  </label>
                  <select
                    required
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="brutal-select"
                  >
                    <option value="">Select course</option>
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>
                        {course.name} ({course.level})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                    Instructor
                  </label>
                  <select
                    required
                    value={instructorId}
                    onChange={(e) => setInstructorId(e.target.value)}
                    className="brutal-select"
                  >
                    <option value="">Select instructor</option>
                    {instructors.map((inst) => (
                      <option key={inst._id} value={inst._id}>
                        {inst.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                      Batch
                    </label>
                    <input
                      type="text"
                      value={batchName}
                      onChange={(e) => setBatchName(e.target.value)}
                      placeholder="Batch 1"
                      className="brutal-input"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="brutal-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                    Topic{' '}
                    <span className="font-normal normal-case text-neutral-500">
                      (optional)
                    </span>
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Module 1: Fundamentals"
                    className="brutal-input"
                  />
                </div>

                {selectedConflict && (
                  <div className="flex items-start gap-2 rounded-xl border-2 border-brutal-black bg-brutal-yellow p-3 text-xs font-semibold text-brutal-black shadow-brutal-sm">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
                    <p>
                      Conflict: already assigned to{' '}
                      <strong>
                        {selectedConflict.courseId?.name || 'another course'}
                      </strong>{' '}
                      on <strong>{date}</strong>.
                    </p>
                  </div>
                )}

                <BrutalButton
                  type="submit"
                  variant="primary"
                  disabled={submitting || Boolean(selectedConflict)}
                  className="w-full"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.5} />
                  {submitting ? 'Assigning...' : 'Assign Lecture'}
                </BrutalButton>
              </form>
            </BrutalCard>

            {/* Lectures Table */}
            <BrutalCard shadow="lg" className="overflow-hidden lg:col-span-8">
              <div className="flex flex-col justify-between gap-3 border-b-2 border-brutal-black bg-brutal-yellow px-6 py-4 sm:flex-row sm:items-center">
                <h2 className="font-display text-base font-bold uppercase tracking-wide">
                  All Scheduled Lectures ({filteredLectures.length})
                </h2>

                <div className="flex flex-wrap gap-2">
                  <select
                    value={filterInstructor}
                    onChange={(e) => setFilterInstructor(e.target.value)}
                    className="rounded-lg border-2 border-brutal-black bg-white px-2.5 py-1.5 text-xs font-bold outline-none shadow-brutal-sm"
                  >
                    <option value="">All instructors</option>
                    {instructors.map((inst) => (
                      <option key={inst._id} value={inst._id}>
                        {inst.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    className="rounded-lg border-2 border-brutal-black bg-white px-2.5 py-1.5 text-xs font-bold outline-none shadow-brutal-sm"
                  />
                  {(filterInstructor || filterDate) && (
                    <button
                      type="button"
                      onClick={() => {
                        setFilterInstructor('');
                        setFilterDate('');
                      }}
                      className="rounded-lg border-2 border-brutal-black bg-white px-2.5 py-1.5 font-display text-xs font-bold shadow-brutal-sm hover:bg-brutal-coral"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {filteredLectures.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border-2 border-brutal-black bg-cream">
                    <Calendar className="h-6 w-6" strokeWidth={2.5} />
                  </div>
                  <p className="mt-4 font-display text-sm font-bold">
                    No matching lectures found
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b-2 border-brutal-black bg-cream font-display text-xs font-bold uppercase tracking-wider">
                      <tr>
                        <th className="px-5 py-3">Course</th>
                        <th className="px-5 py-3">Instructor</th>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Level</th>
                        <th className="px-5 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-brutal-black/15">
                      {filteredLectures.map((lecture) => (
                        <tr key={lecture._id} className="transition hover:bg-cream/60">
                          <td className="px-5 py-3.5">
                            <p className="font-display font-bold">
                              {lecture.courseId?.name || '—'}
                            </p>
                            <p className="text-xs font-medium text-neutral-600">
                              {lecture.batchName || 'Batch 1'}
                              {lecture.topic ? ` · ${lecture.topic}` : ''}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 font-semibold">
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
                          <td className="px-5 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleDelete(lecture._id)}
                              title="Remove lecture"
                              className="rounded-lg border-2 border-brutal-black bg-white p-1.5 shadow-brutal-sm transition hover:bg-brutal-coral"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </BrutalCard>
          </div>
        )}
      </main>
    </div>
  );
};

export default SchedulePage;
