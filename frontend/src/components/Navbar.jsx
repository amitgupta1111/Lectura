import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Calendar,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrutalBadge from './BrutalBadge';
import BrutalButton from './BrutalButton';

const adminLinks = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/instructors', label: 'Instructors', icon: Users },
  { to: '/admin/schedule', label: 'Schedule', icon: Calendar },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 border-b-2 border-brutal-black bg-cream/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6 lg:gap-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-brutal-black bg-brutal-purple text-white shadow-brutal-sm">
              <GraduationCap className="h-6 w-6" strokeWidth={2.5} />
            </div>
            <div className="flex items-center gap-2.5">
              <span className="font-display text-xl font-bold tracking-tight text-brutal-black">
                Lectura
              </span>
              <BrutalBadge
                variant={user?.role === 'admin' ? 'yellow' : 'mint'}
                className="hidden sm:inline-flex"
              >
                {user?.role}
              </BrutalBadge>
            </div>
          </div>

          {user?.role === 'admin' && (
            <nav className="hidden items-center gap-2 md:flex">
              {adminLinks.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-2 font-display text-sm font-bold transition-all ${
                      isActive
                        ? 'border-brutal-black bg-brutal-yellow text-brutal-black shadow-brutal-sm'
                        : 'border-transparent text-brutal-black/80 hover:border-brutal-black hover:bg-white hover:shadow-brutal-sm'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" strokeWidth={2.5} />
                  {label}
                </NavLink>
              ))}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden rounded-xl border-2 border-brutal-black bg-white px-3 py-1.5 text-right shadow-brutal-sm sm:block">
            <p className="font-display text-xs font-bold leading-none text-brutal-black">
              {user?.name}
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-neutral-600">
              {user?.email}
            </p>
          </div>
          <BrutalButton
            type="button"
            variant="white"
            size="sm"
            onClick={handleLogout}
            className="h-10 px-3.5"
          >
            <LogOut className="h-4 w-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">Logout</span>
          </BrutalButton>
        </div>
      </div>

      {user?.role === 'admin' && (
        <nav className="flex items-center gap-2 overflow-x-auto border-t-2 border-brutal-black bg-white px-4 py-2.5 md:hidden">
          {adminLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 py-1.5 font-display text-xs font-bold transition ${
                  isActive
                    ? 'border-brutal-black bg-brutal-yellow text-brutal-black shadow-brutal-sm'
                    : 'border-brutal-black/20 bg-cream text-brutal-black hover:border-brutal-black'
                }`
              }
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
};

export default Navbar;
