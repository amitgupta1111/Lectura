const badgeVariants = {
  Beginner: 'bg-brutal-mint text-brutal-black',
  Intermediate: 'bg-brutal-yellow text-brutal-black',
  Advanced: 'bg-brutal-coral text-brutal-black',
  purple: 'bg-brutal-purple text-white',
  yellow: 'bg-brutal-yellow text-brutal-black',
  mint: 'bg-brutal-mint text-brutal-black',
  coral: 'bg-brutal-coral text-brutal-black',
  white: 'bg-white text-brutal-black',
  default: 'bg-brutal-purple text-white',
};

const BrutalBadge = ({ children, variant = 'default', className = '' }) => {
  const style = badgeVariants[variant] || badgeVariants.default;

  return (
    <span
      className={`inline-flex items-center rounded-lg border-2 border-brutal-black px-2.5 py-0.5 font-display text-xs font-bold uppercase tracking-wide shadow-[2px_2px_0px_#171717] ${style} ${className}`}
    >
      {children}
    </span>
  );
};

export default BrutalBadge;
