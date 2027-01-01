const surfaceClasses = {
  white: 'bg-white text-brutal-black',
  cream: 'bg-cream text-brutal-black',
  purple: 'bg-brutal-purple text-white',
  yellow: 'bg-brutal-yellow text-brutal-black',
  mint: 'bg-brutal-mint text-brutal-black',
  coral: 'bg-brutal-coral text-brutal-black',
};

const shadowClasses = {
  sm: 'shadow-brutal-sm',
  md: 'shadow-brutal',
  lg: 'shadow-brutal-lg',
  none: '',
};

const BrutalCard = ({
  children,
  surface = 'white',
  shadow = 'md',
  interactive = false,
  className = '',
  as: Component = 'div',
  ...props
}) => {
  const interactiveStyles = interactive
    ? 'transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-lg active:translate-x-0.5 active:translate-y-0.5 active:shadow-brutal-sm'
    : '';

  return (
    <Component
      className={`rounded-xl border-2 border-brutal-black ${surfaceClasses[surface] || surfaceClasses.white} ${shadowClasses[shadow] ?? shadowClasses.md} ${interactiveStyles} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
};

export default BrutalCard;
