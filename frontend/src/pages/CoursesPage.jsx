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
import BrutalCard from '../components/BrutalCard';
import BrutalButton from '../components/BrutalButton';
import BrutalBadge from '../components/BrutalBadge';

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
    <div className="min-h-screen bg-cream">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Bento Header */}
        <BrutalCard
          surface="yellow"
          shadow="lg"
          className="mb-6 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-7"
        >
          <div>
            <BrutalBadge variant="white">{courses.length} Courses</BrutalBadge>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">
              Courses
            </h1>
            <p className="mt-1 text-sm font-medium text-neutral-800">
              Add courses with details and images, then manage multiple lecture batches.
            </p>
          </div>
          <BrutalButton
            type="button"
            variant="primary"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add Course
          </BrutalButton>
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
          <Spinner label="Loading courses..." />
        ) : courses.length === 0 ? (
          <BrutalCard className="mt-6 px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border-2 border-brutal-black bg-brutal-mint shadow-brutal-sm">
              <BookOpen className="h-7 w-7" strokeWidth={2.5} />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">
              No courses yet
            </h3>
            <p className="mt-1 text-sm font-medium text-neutral-600">
              Click &ldquo;Add Course&rdquo; to create your first course.
            </p>
          </BrutalCard>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <BrutalCard
                key={course._id}
                interactive
                className="flex flex-col overflow-hidden"
              >
                <div className="relative h-44 w-full border-b-2 border-brutal-black bg-cream">
                  {course.imageUrl ? (
                    <img
                      src={course.imageUrl}
                      alt={course.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-brutal-purple/15 text-brutal-black">
                      <BookOpen className="h-12 w-12" strokeWidth={2} />
                    </div>
                  )}
                  <div className="absolute right-3 top-3">
                    <BrutalBadge variant={course.level}>{course.level}</BrutalBadge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold leading-snug">
                    {course.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 flex-1 text-sm font-medium text-neutral-600">
                    {course.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-brutal-black/20 pt-4">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-brutal-black bg-cream px-2.5 py-1 font-display text-xs font-bold">
                      <Calendar className="h-3.5 w-3.5" strokeWidth={2.5} />
                      {course.lectureCount}{' '}
                      {course.lectureCount === 1 ? 'lecture' : 'lectures'}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(course)}
                        title="Delete course"
                        className="rounded-lg border-2 border-brutal-black bg-white p-1.5 text-brutal-black shadow-brutal-sm transition hover:bg-brutal-coral"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                      </button>
                      <BrutalButton
                        as={Link}
                        to={`/admin/courses/${course._id}`}
                        variant="accent"
                        size="sm"
                      >
                        Manage Batches
                      </BrutalButton>
                    </div>
                  </div>
                </div>
              </BrutalCard>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-brutal-black/60 p-4 py-10 backdrop-blur-[2px]">
          <BrutalCard shadow="lg" className="w-full max-w-2xl p-6 sm:p-7">
            <div className="flex items-center justify-between border-b-2 border-brutal-black pb-4">
              <h2 className="font-display text-xl font-bold">Add New Course</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg border-2 border-brutal-black bg-cream p-1.5 transition hover:bg-brutal-coral"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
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
                  <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                    Course name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full-Stack MERN Development"
                    className="brutal-input"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                    Level
                  </label>
                  <select
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="brutal-select"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what students will learn in this course..."
                  className="brutal-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                  Course image{' '}
                  <span className="font-normal normal-case text-neutral-500">
                    (optional, uploaded to Cloudinary)
                  </span>
                </label>
                <label className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-brutal-black bg-cream p-4 transition hover:bg-brutal-yellow/40">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-16 w-24 rounded-lg border-2 border-brutal-black object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-24 items-center justify-center rounded-lg border-2 border-brutal-black bg-white">
                      <ImagePlus className="h-6 w-6" strokeWidth={2.5} />
                    </div>
                  )}
                  <div className="text-sm">
                    <p className="font-display font-bold">
                      {imageFile ? imageFile.name : 'Click to upload course image'}
                    </p>
                    <p className="text-xs font-medium text-neutral-600">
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
              <div className="rounded-xl border-2 border-brutal-black bg-cream p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold">
                      Initial Lectures / Batches{' '}
                      <span className="font-normal text-neutral-600">(optional)</span>
                    </h3>
                    <p className="text-xs font-medium text-neutral-600">
                      Assign dates now, or add batches later from Manage Batches.
                    </p>
                  </div>
                  <BrutalButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={addInitialLectureRow}
                    disabled={instructors.length === 0}
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                    Add Batch
                  </BrutalButton>
                </div>

                {instructors.length === 0 && (
                  <p className="mt-2 text-xs font-semibold text-brutal-black">
                    Add an instructor first to assign lectures during course creation.
                  </p>
                )}

                {initialLectures.length > 0 && (
                  <div className="mt-3 space-y-2.5">
                    {initialLectures.map((row, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 gap-2 rounded-xl border-2 border-brutal-black bg-white p-3 sm:grid-cols-12"
                      >
                        <input
                          type="text"
                          value={row.batchName}
                          onChange={(e) =>
                            updateLectureRow(idx, 'batchName', e.target.value)
                          }
                          placeholder="Batch 1"
                          className="rounded-lg border-2 border-brutal-black px-2.5 py-2 text-xs font-semibold outline-none focus:bg-cream sm:col-span-3"
                        />
                        <select
                          required
                          value={row.instructorId}
                          onChange={(e) =>
                            updateLectureRow(idx, 'instructorId', e.target.value)
                          }
                          className="rounded-lg border-2 border-brutal-black bg-white px-2.5 py-2 text-xs font-semibold outline-none focus:bg-cream sm:col-span-4"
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
                          className="rounded-lg border-2 border-brutal-black px-2.5 py-2 text-xs font-semibold outline-none focus:bg-cream sm:col-span-4"
                        />
                        <button
                          type="button"
                          onClick={() => removeLectureRow(idx)}
                          className="flex items-center justify-center rounded-lg border-2 border-brutal-black bg-white p-2 transition hover:bg-brutal-coral sm:col-span-1"
                          aria-label="Remove batch"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <BrutalButton
                  type="button"
                  variant="white"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </BrutalButton>
                <BrutalButton type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create Course'}
                </BrutalButton>
              </div>
            </form>
          </BrutalCard>
        </div>
      )}
    </div>
  );
};

export default CoursesPage;
