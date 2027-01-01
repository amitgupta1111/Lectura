const levelStyles = {
  Beginner: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Intermediate: 'bg-amber-50 text-amber-700 ring-amber-200',
  Advanced: 'bg-rose-50 text-rose-700 ring-rose-200',
};

const Badge = ({ children, variant = 'default' }) => {
  const style =
    levelStyles[variant] || 'bg-indigo-50 text-indigo-700 ring-indigo-200';

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      {children}
    </span>
  );
};

export default Badge;
