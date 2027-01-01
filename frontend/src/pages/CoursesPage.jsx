import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import AlertBanner from '../components/AlertBanner';
import Badge from '../components/Badge';

const CoursesPage = () => {
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [level, setLevel] = useState('Beginner');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [initialLectures, setInitialLectures] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchData = async () => {
    try {
      const [coursesRes, instructorsRes] = await Promise.all([
        api.get('/courses'),
        api.get('/instructors'),
      ]);
      setCourses(coursesRes.data.courses || []);
      setInstructors(instructorsRes.data.instructors || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load courses.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setName('');
    setLevel('Beginner');
    setDescription('');
    setImageFile(null);
    setImagePreview('');
    setInitialLectures([]);
    setModalError('');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const addInitialLectureRow = () => {
    setInitialLectures((prev) => [
      ...prev,
      {
        batchName: `Batch ${prev.length + 1}`,
        instructorId: instructors[0]?._id || '',
        date: '',
        topic: '',
      },
    ]);
  };

  const updateLectureRow = (index, field, value) => {
    setInitialLectures((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const removeLectureRow = (index) => {
    setInitialLectures((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setModalError('');
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('level', level);
      formData.append('description', description);
      if (imageFile) {
        formData.append('image', imageFile);
      }
      if (initialLectures.length > 0) {
        formData.append('initialLectures', JSON.stringify(initialLectures));
      }

      const { data } = await api.post('/courses', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess(
        `Course "${data.course.name}" created${
          data.lecturesCreated
            ? ` with ${data.lecturesCreated} scheduled lecture(s)`
            : ''
        }.`
      );
      resetForm();
      setShowModal(false);
      await fetchData();
    } catch (err) {
      setModalError(getErrorMessage(err, 'Failed to create course.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCourse = async (course) => {
    if (
      !window.confirm(
        `Delete "${course.name}" and all of its scheduled lectures?`
      )
    ) {
      return;
    }

    setError('');
    setSuccess('');
    try {
      await api.delete(`/courses/${course._id}`);
      setSuccess(`Course "${course.name}" deleted.`);
      setCourses((prev) => prev.filter((item) => item._id !== course._id));
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete course.'));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Courses
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Add courses with details and images, then manage multiple lecture batches.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Course
          </button>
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
          <Spinner label="Loading courses..." />
        ) : courses.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              No courses yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Click &ldquo;Add Course&rdquo; to create your first course.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <div
                key={course._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-44 w-full bg-slate-100">
                  {course.imageUrl ? (
                    <img
                      src={course.imageUrl}
                      alt={course.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 text-indigo-300">
                      <BookOpen className="h-12 w-12" />
                    </div>
                  )}
                  <div className="absolute right-3 top-3">
                    <Badge variant={course.level}>{course.level}</Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-base font-semibold text-slate-900">
                    {course.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-slate-500">
                    {course.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {course.lectureCount}{' '}
                      {course.lectureCount === 1 ? 'lecture' : 'lectures'}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(course)}
                        title="Delete course"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <Link
                        to={`/admin/courses/${course._id}`}
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                      >
                        Manage Batches
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4 py-10 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Add New Course
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="mt-5 space-y-4">
              <AlertBanner
                type="error"
                message={modalError}
                onClose={() => setModalError('')}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Course name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full-Stack MERN Development"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Level
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what students will learn in this course..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Course image <span className="text-slate-400">(optional, uploaded to Cloudinary)</span>
                </label>
                <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-slate-300 p-4 transition hover:border-indigo-400 hover:bg-indigo-50/30">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-16 w-24 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-24 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                      <ImagePlus className="h-6 w-6" />
                    </div>
                  )}
                  <div className="text-sm">
                    <p className="font-medium text-slate-700">
                      {imageFile ? imageFile.name : 'Click to upload course image'}
                    </p>
                    <p className="text-xs text-slate-500">
                      PNG, JPG, WebP up to 5 MB
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Optional initial lecture assignments */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Initial Lectures / Batches{' '}
                      <span className="font-normal text-slate-500">(optional)</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Assign dates now, or add batches later from Manage Batches.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addInitialLectureRow}
                    disabled={instructors.length === 0}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Batch
                  </button>
                </div>

                {instructors.length === 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    Add an instructor first to assign lectures during course creation.
                  </p>
                )}

                {initialLectures.length > 0 && (
                  <div className="mt-3 space-y-2.5">
                    {initialLectures.map((row, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-12"
                      >
                        <input
                          type="text"
                          value={row.batchName}
                          onChange={(e) =>
                            updateLectureRow(idx, 'batchName', e.target.value)
                          }
                          placeholder="Batch 1"
                          className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs outline-none focus:border-indigo-500 sm:col-span-3"
                        />
                        <select
                          required
                          value={row.instructorId}
                          onChange={(e) =>
                            updateLectureRow(idx, 'instructorId', e.target.value)
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none focus:border-indigo-500 sm:col-span-4"
                        >
                          <option value="">Select instructor</option>
                          {instructors.map((inst) => (
                            <option key={inst._id} value={inst._id}>
                              {inst.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="date"
                          required
                          value={row.date}
                          onChange={(e) =>
                            updateLectureRow(idx, 'date', e.target.value)
                          }
                          className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs outline-none focus:border-indigo-500 sm:col-span-4"
                        />
                        <button
                          type="button"
                          onClick={() => removeLectureRow(idx)}
                          className="flex items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 sm:col-span-1"
                          aria-label="Remove batch"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submitting ? 'Creating...' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoursesPage;
