import { getInitials } from '../../utils/formatCurrency';

const SIZE_CLASSES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-xl',
  xl: 'h-20 w-20 text-2xl',
};

export default function UserAvatar({ user, size = 'md', className = '' }) {
  const avatarUrl = typeof user?.avatar === 'string' ? user.avatar : user?.avatar?.url;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={user?.fullName || 'Student'}
        className={`${sizeClass} shrink-0 rounded-full object-cover ring-2 ring-slate-100 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 ring-2 ring-indigo-50 ${className}`}
      aria-hidden="true"
    >
      {getInitials(user?.fullName)}
    </div>
  );
}
