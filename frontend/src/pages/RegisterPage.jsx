import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import AlertBanner from '../components/AlertBanner';
import BrutalCard from '../components/BrutalCard';
import BrutalButton from '../components/BrutalButton';
import BrutalBadge from '../components/BrutalBadge';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const user = await register(name, email, password, 'instructor');
      navigate(user.role === 'admin' ? '/admin' : '/instructor', {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-brutal-grid relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-4 py-10">
      {/* Subtle Neobrutalist decorative accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -top-10 h-36 w-36 rotate-12 rounded-2xl border-2 border-brutal-black bg-brutal-purple shadow-brutal"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 right-10 h-32 w-32 -rotate-12 rounded-full border-2 border-brutal-black bg-brutal-mint shadow-brutal"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-14 top-12 hidden h-12 w-12 rotate-45 rounded-lg border-2 border-brutal-black bg-brutal-yellow shadow-brutal-sm lg:block"
      />

      <div className="relative z-10 grid w-full max-w-4xl grid-cols-1 gap-5 lg:grid-cols-12">
        <BrutalCard
          surface="yellow"
          shadow="lg"
          className="flex flex-col justify-between p-7 lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-brutal-black bg-brutal-purple text-white shadow-brutal-sm">
              <GraduationCap className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <BrutalBadge variant="mint">Instructor</BrutalBadge>
          </div>

          <div className="mt-8">
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-brutal-black">
              Join Lectura
            </h1>
            <p className="mt-3 text-sm font-medium leading-relaxed text-neutral-800">
              Create your instructor account to view every lecture batch, course
              detail, and schedule assigned to you.
            </p>
          </div>
        </BrutalCard>

        <BrutalCard shadow="lg" className="p-7 sm:p-9 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold tracking-tight">
            Create an Account
          </h2>
          <p className="mt-1 text-sm font-medium text-neutral-600">
            Register as an instructor to get started.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <AlertBanner type="error" message={error} onClose={() => setError('')} />

            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide"
              >
                Full name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahul Sharma"
                className="brutal-input"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rahul@lectura.com"
                className="brutal-input"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="brutal-input"
              />
            </div>

            <BrutalButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="mt-2 w-full"
            >
              <UserPlus className="h-4 w-4" strokeWidth={2.5} />
              {submitting ? 'Creating account...' : 'Register'}
            </BrutalButton>
          </form>

          <p className="mt-6 border-t-2 border-dashed border-brutal-black/20 pt-5 text-center text-sm font-medium text-neutral-700">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-display font-bold text-brutal-purple underline decoration-2 underline-offset-2 hover:text-brutal-black"
            >
              Sign in
            </Link>
          </p>
        </BrutalCard>
      </div>
    </div>
  );
};

export default RegisterPage;
