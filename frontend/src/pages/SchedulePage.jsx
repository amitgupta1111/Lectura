import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Calendar, Plus, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import AlertBanner from '../components/AlertBanner';
import Badge from '../components/Badge';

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
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Lecture Schedule
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Assign lectures to instructors on specific dates without clashes.
          </p>
        </div>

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
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Assign form */}
            <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-slate-900">
                Assign Lecture
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                One instructor can teach only one lecture per date.
              </p>

              <form onSubmit={handleAssign} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Course
                  </label>
                  <select
                    required
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Instructor
                  </label>
                  <select
                    required
                    value={instructorId}
                    onChange={(e) => setInstructorId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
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
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Batch
                    </label>
                    <input
                      type="text"
                      value={batchName}
                      onChange={(e) => setBatchName(e.target.value)}
                      placeholder="Batch 1"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Topic <span className="text-slate-400">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Module 1: Fundamentals"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                {selectedConflict && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <p>
                      Conflict: already assigned to{' '}
                      <strong>
                        {selectedConflict.courseId?.name || 'another course'}
                      </strong>{' '}
                      on <strong>{date}</strong>.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || Boolean(selectedConflict)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {submitting ? 'Assigning...' : 'Assign Lecture'}
                </button>
              </form>
            </div>

            {/* Lectures Table */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-4 sm:flex-row sm:items-center">
                <h2 className="text-base font-semibold text-slate-900">
                  All Scheduled Lectures ({filteredLectures.length})
                </h2>

                <div className="flex flex-wrap gap-2">
                  <select
                    value={filterInstructor}
                    onChange={(e) => setFilterInstructor(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500"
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
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500"
                  />
                  {(filterInstructor || filterDate) && (
                    <button
                      type="button"
                      onClick={() => {
                        setFilterInstructor('');
                        setFilterDate('');
                      }}
                      className="rounded-lg px-2 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {filteredLectures.length === 0 ? (
                <div className="px-6 py-14 text-center">
                  <Calendar className="mx-auto h-9 w-9 text-slate-300" />
                  <p className="mt-3 text-sm font-medium text-slate-700">
                    No matching lectures found
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-6 py-3 font-medium">Course</th>
                        <th className="px-6 py-3 font-medium">Instructor</th>
                        <th className="px-6 py-3 font-medium">Date</th>
                        <th className="px-6 py-3 font-medium">Level</th>
                        <th className="px-6 py-3 text-right font-medium">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredLectures.map((lecture) => (
                        <tr key={lecture._id} className="hover:bg-slate-50/70">
                          <td className="px-6 py-3.5">
                            <p className="font-medium text-slate-900">
                              {lecture.courseId?.name || '—'}
                            </p>
                            <p className="text-xs text-slate-500">
                              {lecture.batchName || 'Batch 1'}
                              {lecture.topic ? ` · ${lecture.topic}` : ''}
                            </p>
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
                          <td className="px-6 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => handleDelete(lecture._id)}
                              title="Remove lecture"
                              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default SchedulePage;
