import { useEffect, useState } from 'react';
import { Mail, Plus, Trash2, Users, X } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import Navbar from '../components/Navbar';
import Spinner from '../components/Spinner';
import AlertBanner from '../components/AlertBanner';
import BrutalCard from '../components/BrutalCard';
import BrutalButton from '../components/BrutalButton';
import BrutalBadge from '../components/BrutalBadge';

const avatarPalette = [
  'bg-brutal-purple text-white',
  'bg-brutal-yellow text-brutal-black',
  'bg-brutal-mint text-brutal-black',
  'bg-brutal-coral text-brutal-black',
];

const InstructorsPage = () => {
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchInstructors = async () => {
    try {
      const { data } = await api.get('/instructors');
      setInstructors(data.instructors || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load instructors.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstructors();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      await api.post('/instructors', { name, email, password });
      setSuccess(`Instructor "${name}" added successfully.`);
      setName('');
      setEmail('');
      setPassword('');
      setShowModal(false);
      await fetchInstructors();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not add instructor.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (instructor) => {
    if (!window.confirm(`Delete instructor "${instructor.name}"?`)) return;
    setError('');
    setSuccess('');

    try {
      await api.delete(`/instructors/${instructor._id}`);
      setSuccess(`Instructor "${instructor.name}" deleted.`);
      setInstructors((prev) => prev.filter((item) => item._id !== instructor._id));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not delete instructor.'));
    }
  };

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Bento Header */}
        <BrutalCard
          surface="mint"
          shadow="lg"
          className="mb-6 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-7"
        >
          <div>
            <BrutalBadge variant="white">
              {instructors.length} Registered
            </BrutalBadge>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">
              Instructors
            </h1>
            <p className="mt-1 text-sm font-medium text-neutral-800">
              View all registered instructors and their assigned lecture count.
            </p>
          </div>
          <BrutalButton
            type="button"
            variant="primary"
            onClick={() => setShowModal(true)}
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            Add Instructor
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
          <Spinner label="Loading instructors..." />
        ) : instructors.length === 0 ? (
          <BrutalCard className="mt-6 px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border-2 border-brutal-black bg-brutal-yellow shadow-brutal-sm">
              <Users className="h-7 w-7" strokeWidth={2.5} />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">
              No instructors yet
            </h3>
            <p className="mt-1 text-sm font-medium text-neutral-600">
              Add instructors here or run{' '}
              <code className="rounded border border-brutal-black bg-cream px-1.5 py-0.5 text-xs font-bold">
                npm run seed
              </code>{' '}
              in the backend.
            </p>
          </BrutalCard>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {instructors.map((instructor, index) => {
              const initials = instructor.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <BrutalCard
                  key={instructor._id}
                  interactive
                  className="flex flex-col justify-between p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-brutal-black font-display text-sm font-bold shadow-brutal-sm ${avatarPalette[index % avatarPalette.length]}`}
                      >
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate font-display text-base font-bold">
                          {instructor.name}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs font-medium text-neutral-600">
                          <Mail className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                          {instructor.email}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(instructor)}
                      title="Delete instructor"
                      className="rounded-lg border-2 border-brutal-black bg-white p-1.5 shadow-brutal-sm transition hover:bg-brutal-coral"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={2.5} />
                    </button>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t-2 border-dashed border-brutal-black/20 pt-3.5">
                    <span className="font-display text-xs font-bold uppercase tracking-wide text-neutral-600">
                      Assigned lectures
                    </span>
                    <BrutalBadge variant="yellow">
                      {instructor.lectureCount}
                    </BrutalBadge>
                  </div>
                </BrutalCard>
              );
            })}
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brutal-black/60 p-4 backdrop-blur-[2px]">
          <BrutalCard shadow="lg" className="w-full max-w-md p-6">
            <div className="flex items-center justify-between border-b-2 border-brutal-black pb-4">
              <h2 className="font-display text-xl font-bold">
                Add New Instructor
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg border-2 border-brutal-black bg-cream p-1.5 transition hover:bg-brutal-coral"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Verma"
                  className="brutal-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                  Email address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@lectura.com"
                  className="brutal-input"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide">
                  Temporary password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="brutal-input"
                />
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
                  {submitting ? 'Adding...' : 'Add Instructor'}
                </BrutalButton>
              </div>
            </form>
          </BrutalCard>
        </div>
      )}
    </div>
  );
};

export default InstructorsPage;
