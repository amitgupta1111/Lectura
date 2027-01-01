import BrutalBadge from './BrutalBadge';

const Badge = ({ children, variant = 'default', className = '' }) => (
  <BrutalBadge variant={variant} className={className}>
    {children}
  </BrutalBadge>
);

export default Badge;
