import { ArrowUpRight } from 'lucide-react';
import BrutalCard from './BrutalCard';

const StatCard = ({
  icon: Icon,
  label,
  value,
  sublabel,
  surface = 'white',
  iconBg = 'bg-white',
  interactive = false,
  className = '',
  as = 'div',
  ...props
}) => {
  const isDark = surface === 'purple';

  return (
    <BrutalCard
      as={as}
      surface={surface}
      interactive={interactive}
      className={`group flex flex-col justify-between p-6 ${className}`}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 border-brutal-black shadow-brutal-sm ${iconBg} text-brutal-black`}
        >
          {Icon && <Icon className="h-5 w-5" strokeWidth={2.5} />}
        </div>
        {interactive && (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-brutal-black bg-white text-brutal-black transition group-hover:rotate-12">
            <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
          </div>
        )}
      </div>

      <div className="mt-6">
        <p className="font-display text-4xl font-bold leading-none tracking-tight sm:text-5xl">
          {value}
        </p>
        <p
          className={`mt-2 text-sm font-bold uppercase tracking-wide ${
            isDark ? 'text-white/90' : 'text-brutal-black'
          }`}
        >
          {label}
        </p>
        {sublabel && (
          <p
            className={`mt-0.5 text-xs font-medium ${
              isDark ? 'text-white/75' : 'text-neutral-700'
            }`}
          >
            {sublabel}
          </p>
        )}
      </div>
    </BrutalCard>
  );
};

export default StatCard;
