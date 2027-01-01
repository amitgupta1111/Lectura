import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calendar,
  Plus,
  Trash2,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import AlertBanner from '../components/AlertBanner';
import Badge from '../components/Badge';

const CourseDetailPage = () => {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [allLectures, setAllLectures] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [batchName, setBatchName] = useState('');
  const [topic, setTopic] = useState('');
  const [instructorId, setInstructorId] = useState('');
  const [date, setDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      const [courseRes, instructorsRes, allLecturesRes] = await Promise.all([
        api.get(`/courses/${id}`),
        api.get('/instructors'),
        api.get('/lectures'),
      ]);
      setCourse(courseRes.data.course);
      setLectures(courseRes.data.lectures || []);
      setInstructors(instructorsRes.data.instructors || []);
      setAllLectures(allLecturesRes.data.lectures || []);
      setBatchName(`Batch ${(courseRes.data.lectures?.length || 0) + 1}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load course details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  // Show an immediate UI hint if the chosen instructor already has a lecture on that date
  const selectedConflict = useMemo(() => {
    if (!instructorId || !date) return null;
    return allLectures.find(
      (l) => String(l.instructorId?._id) === String(instructorId) && l.date === date
    );
  }, [allLectures, instructorId, date]);

  const handleAssignLecture = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.post('/lectures', {
        courseId: id,
        instructorId,
        date,
        batchName: batchName || `Batch ${lectures.length + 1}`,
        topic,
      });
      setSuccess('Lecture batch scheduled successfully.');
      setTopic('');
      setDate('');
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not assign lecture.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteLecture = async (lectureId) => {
    if (!window.confirm('Remove this lecture from the schedule?')) return;
    setError('');
    setSuccess('');

    try {
      await api.delete(`/lectures/${lectureId}`);
      setSuccess('Lecture removed.');
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete lecture.'));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/admin/courses"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Courses
        </Link>

        {loading ? (
          <Spinner label="Loading course..." />
        ) : !course ? (
          <AlertBanner type="error" message={error || 'Course not found.'} />
        ) : (
          <div className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-3">
                <div className="h-56 bg-slate-100 md:h-auto">
                  {course.imageUrl ? (
                    <img
                      src={course.imageUrl}
                      alt={course.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-[200px] w-full items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 text-indigo-300">
                      <BookOpen className="h-14 w-14" />
                    </div>
                  )}
                </div>
                <div className="p-6 md:col-span-2 md:p-8">
                  <Badge variant={course.level}>{course.level}</Badge>
                  <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                    {course.name}
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {course.description}
                  </p>
                  <div className="mt-5 flex items-center gap-2 text-xs font-medium text-slate-500">
                    <Calendar className="h-4 w-4" />
                    {lectures.length} scheduled{' '}
                    {lectures.length === 1 ? 'batch' : 'batches'}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <AlertBanner
                type="error"
                message={error}
                onClose={() => setError('')}
              />
              <AlertBanner
                type="success"
                message={success}
                onClose={() => setSuccess('')}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Add Lecture Batch Form */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-base font-semibold text-slate-900">
                  Add Lecture Batch
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Assign an instructor on a date. Conflicts are blocked automatically.
                </p>

                <form onSubmit={handleAssignLecture} className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Batch name
                    </label>
                    <input
                      type="text"
                      required
                      value={batchName}
                      onChange={(e) => setBatchName(e.target.value)}
                      placeholder="Batch 1"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Topic <span className="text-slate-400">(optional)</span>
                    </label>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="Intro to React Hooks"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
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
                          {inst.name} ({inst.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Lecture date
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>

                  {selectedConflict && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <p>
                        Already booked on <strong>{date}</strong> for{' '}
                        <strong>
                          {selectedConflict.courseId?.name || 'another course'}
                        </strong>
                        . Choose another date or instructor.
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || Boolean(selectedConflict)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" />
                    {submitting ? 'Scheduling...' : 'Assign Lecture'}
                  </button>
                </form>
              </div>

              {/* Scheduled Batches List */}
              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
                <div className="border-b border-slate-100 px-6 py-4">
                  <h2 className="text-base font-semibold text-slate-900">
                    Scheduled Batches
                  </h2>
                </div>

                {lectures.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <Calendar className="mx-auto h-9 w-9 text-slate-300" />
                    <p className="mt-3 text-sm font-medium text-slate-700">
                      No batches added yet
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Use the form on the left to assign a lecture batch.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-6 py-3 font-medium">Batch</th>
                          <th className="px-6 py-3 font-medium">Instructor</th>
                          <th className="px-6 py-3 font-medium">Date</th>
                          <th className="px-6 py-3 text-right font-medium">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {lectures.map((lecture) => (
                          <tr key={lecture._id} className="hover:bg-slate-50/70">
                            <td className="px-6 py-3.5">
                              <p className="font-medium text-slate-900">
                                {lecture.batchName || 'Batch 1'}
                              </p>
                              {lecture.topic && (
                                <p className="text-xs text-slate-500">
                                  {lecture.topic}
                                </p>
                              )}
                            </td>
                            <td className="px-6 py-3.5">
                              <p className="text-slate-800">
                                {lecture.instructorId?.name || '—'}
                              </p>
                              <p className="text-xs text-slate-500">
                                {lecture.instructorId?.email || ''}
                              </p>
                            </td>
                            <td className="px-6 py-3.5 font-mono text-xs text-slate-600">
                              {lecture.date}
                            </td>
                            <td className="px-6 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteLecture(lecture._id)}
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
          </div>
        )}
      </main>
    </div>
  );
};

export default CourseDetailPage;
