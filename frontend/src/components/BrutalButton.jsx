const variantClasses = {
  primary: 'bg-brutal-purple text-white hover:bg-[#6144ef]',
  secondary: 'bg-brutal-yellow text-brutal-black hover:bg-[#ffd93b]',
  accent: 'bg-brutal-mint text-brutal-black hover:bg-[#9eecc0]',
  danger: 'bg-brutal-coral text-brutal-black hover:bg-[#ff6e61]',
  white: 'bg-white text-brutal-black hover:bg-cream',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
};

const BrutalButton = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  as: Component = 'button',
  ...props
}) => {
  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 rounded-xl border-2 border-brutal-black font-display font-bold shadow-brutal-sm transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-brutal-sm ${variantClasses[variant] || variantClasses.primary} ${sizeClasses[size] || sizeClasses.md} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
};

export default BrutalButton;
