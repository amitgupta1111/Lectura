import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarCheck2, GraduationCap, LogIn, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import AlertBanner from '../components/AlertBanner';
import BrutalCard from '../components/BrutalCard';
import BrutalButton from '../components/BrutalButton';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const loggedInUser = await login(email, password);
      navigate(loggedInUser.role === 'admin' ? '/admin' : '/instructor', {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-brutal-grid relative flex min-h-screen items-center justify-center overflow-hidden bg-cream px-4 py-10">
      {/* Subtle Neobrutalist decorative accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-10 -top-10 h-36 w-36 rotate-12 rounded-2xl border-2 border-brutal-black bg-brutal-yellow shadow-brutal"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 right-10 h-32 w-32 -rotate-12 rounded-full border-2 border-brutal-black bg-brutal-mint shadow-brutal"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-14 top-12 hidden h-12 w-12 rotate-45 rounded-lg border-2 border-brutal-black bg-brutal-purple shadow-brutal-sm lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-16 left-16 hidden h-10 w-10 -rotate-12 rounded-lg border-2 border-brutal-black bg-brutal-coral shadow-brutal-sm lg:block"
      />

      <div className="relative z-10 grid w-full max-w-5xl grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Bento Brand Showcase */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-2">
          <BrutalCard
            surface="purple"
            shadow="lg"
            className="flex flex-col justify-between p-7 sm:col-span-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-brutal-black bg-brutal-yellow text-brutal-black shadow-brutal-sm">
                <GraduationCap className="h-6 w-6" strokeWidth={2.5} />
              </div>
            </div>

            <div className="mt-8">
              <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight text-white">
                Welcome to Lectura
              </h1>
              <p className="mt-3 text-sm font-medium leading-relaxed text-white/90">
                Online Lecture Scheduling Module for managing courses, batches,
                and instructors with zero date clashes.
              </p>
            </div>
          </BrutalCard>

          <BrutalCard surface="yellow" className="p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-brutal-black bg-white shadow-brutal-sm">
              <ShieldCheck className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <h2 className="mt-4 font-display text-base font-bold">
              Clash-Proof
            </h2>
            <p className="mt-1 text-xs font-medium text-neutral-800">
              Enforced with MongoDB compound unique indexing.
            </p>
          </BrutalCard>

          <BrutalCard surface="mint" className="p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-brutal-black bg-white shadow-brutal-sm">
              <CalendarCheck2 className="h-5 w-5" strokeWidth={2.5} />
            </div>
            <h2 className="mt-4 font-display text-base font-bold">
              Role Dashboards
            </h2>
            <p className="mt-1 text-xs font-medium text-neutral-800">
              Dedicated views for admins and instructors.
            </p>
          </BrutalCard>
        </div>

        {/* Auth Form Card */}
        <BrutalCard
          shadow="lg"
          className="flex flex-col justify-center p-7 sm:p-9 lg:col-span-6"
        >
          <div className="inline-flex w-fit items-center gap-1.5 rounded-lg border-2 border-brutal-black bg-cream px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wide">
            <Sparkles className="h-3.5 w-3.5 text-brutal-purple" strokeWidth={2.5} />
            Sign In
          </div>

          <h2 className="mt-4 font-display text-2xl font-bold tracking-tight">
            Access your dashboard
          </h2>
          <p className="mt-1 text-sm font-medium text-neutral-600">
            Enter your credentials to continue.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <AlertBanner type="error" message={error} onClose={() => setError('')} />

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide text-brutal-black"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="brutal-input"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wide text-brutal-black"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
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
              <LogIn className="h-4 w-4" strokeWidth={2.5} />
              {submitting ? 'Signing in...' : 'Sign in'}
            </BrutalButton>
          </form>

          <p className="mt-6 border-t-2 border-dashed border-brutal-black/20 pt-5 text-center text-sm font-medium text-neutral-700">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-display font-bold text-brutal-purple underline decoration-2 underline-offset-2 hover:text-brutal-black"
            >
              Create account
            </Link>
          </p>
        </BrutalCard>
      </div>
    </div>
  );
};

export default LoginPage;
