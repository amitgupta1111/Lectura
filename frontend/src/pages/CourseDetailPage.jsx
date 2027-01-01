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
import BrutalCard from '../components/BrutalCard';
import BrutalButton from '../components/BrutalButton';
import BrutalBadge from '../components/BrutalBadge';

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
    <div className="min-h-screen bg-cream">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <BrutalButton
          as={Link}
          to="/admin/courses"
          variant="white"
          size="sm"
          className="mb-6"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2.5} />
          Back to Courses
        </BrutalButton>

        {loading ? (
          <Spinner label="Loading course..." />
        ) : !course ? (
          <AlertBanner type="error" message={error || 'Course not found.'} />
        ) : (
          <div className="space-y-6">
            <BrutalCard shadow="lg" className="overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-3">
                <div className="h-56 border-b-2 border-brutal-black bg-cream md:h-auto md:border-b-0 md:border-r-2">
                  {course.imageUrl ? (
                    <img
                      src={course.imageUrl}
                      alt={course.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-[220px] w-full items-center justify-center bg-brutal-purple/15 text-brutal-black">
                      <BookOpen className="h-14 w-14" strokeWidth={2} />
                    </div>
                  )}
                </div>
                <div className="p-6 md:col-span-2 md:p-8">
                  <BrutalBadge variant={course.level}>{course.level}</BrutalBadge>
                  <h1 className="mt-4 font-display text-3xl font-bold tracking-tight">
                    {course.name}
                  </h1>
                  <p className="mt-3 text-sm font-medium leading-relaxed text-neutral-700">
                    {course.description}
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 rounded-lg border-2 border-brutal-black bg-brutal-yellow px-3 py-1.5 font-display text-xs font-bold shadow-brutal-sm">
                    <Calendar className="h-4 w-4" strokeWidth={2.5} />
                    {lectures.length} scheduled{' '}
                    {lectures.length === 1 ? 'batch' : 'batches'}
                  </div>
                </div>
              </div>
            </BrutalCard>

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
              <BrutalCard shadow="lg" className="h-fit p-6">
                <h2 className="font-display text-lg font-bold">
                  Add Lecture Batch
                </h2>
                <p className="mt-1 text-xs font-medium text-neutral-600">
                  Assign an instructor on a date. Conflicts are blocked automatically.
                </p>

                <form onSubmit={handleAssignLecture} className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                      Batch name
                    </label>
                    <input
                      type="text"
                      required
                      value={batchName}
                      onChange={(e) => setBatchName(e.target.value)}
                      placeholder="Batch 1"
                      className="brutal-input"
                    />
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
                      placeholder="Intro to React Hooks"
                      className="brutal-input"
                    />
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
                          {inst.name} ({inst.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                      Lecture date
                    </label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="brutal-input"
                    />
                  </div>

                  {selectedConflict && (
                    <div className="flex items-start gap-2 rounded-xl border-2 border-brutal-black bg-brutal-yellow p-3 text-xs font-semibold text-brutal-black shadow-brutal-sm">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} />
                      <p>
                        Already booked on <strong>{date}</strong> for{' '}
                        <strong>
                          {selectedConflict.courseId?.name || 'another course'}
                        </strong>
                        . Choose another date or instructor.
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
                    {submitting ? 'Scheduling...' : 'Assign Lecture'}
                  </BrutalButton>
                </form>
              </BrutalCard>

              {/* Scheduled Batches List */}
              <BrutalCard shadow="lg" className="overflow-hidden lg:col-span-2">
                <div className="border-b-2 border-brutal-black bg-brutal-mint px-6 py-4">
                  <h2 className="font-display text-base font-bold uppercase tracking-wide">
                    Scheduled Batches ({lectures.length})
                  </h2>
                </div>

                {lectures.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border-2 border-brutal-black bg-cream">
                      <Calendar className="h-6 w-6" strokeWidth={2.5} />
                    </div>
                    <p className="mt-4 font-display text-sm font-bold">
                      No batches added yet
                    </p>
                    <p className="mt-1 text-xs font-medium text-neutral-600">
                      Use the form on the left to assign a lecture batch.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b-2 border-brutal-black bg-cream font-display text-xs font-bold uppercase tracking-wider">
                        <tr>
                          <th className="px-6 py-3">Batch</th>
                          <th className="px-6 py-3">Instructor</th>
                          <th className="px-6 py-3">Date</th>
                          <th className="px-6 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y-2 divide-brutal-black/15">
                        {lectures.map((lecture) => (
                          <tr key={lecture._id} className="transition hover:bg-cream/60">
                            <td className="px-6 py-3.5">
                              <p className="font-display font-bold">
                                {lecture.batchName || 'Batch 1'}
                              </p>
                              {lecture.topic && (
                                <p className="text-xs font-medium text-neutral-600">
                                  {lecture.topic}
                                </p>
                              )}
                            </td>
                            <td className="px-6 py-3.5">
                              <p className="font-semibold">
                                {lecture.instructorId?.name || '—'}
                              </p>
                              <p className="text-xs font-medium text-neutral-600">
                                {lecture.instructorId?.email || ''}
                              </p>
                            </td>
                            <td className="px-6 py-3.5">
                              <span className="rounded-md border border-brutal-black bg-cream px-2 py-0.5 font-mono text-xs font-semibold">
                                {lecture.date}
                              </span>
                            </td>
                            <td className="px-6 py-3.5 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteLecture(lecture._id)}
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
          </div>
        )}
      </main>
    </div>
  );
};

export default CourseDetailPage;
