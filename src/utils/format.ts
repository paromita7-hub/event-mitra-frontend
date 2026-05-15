export const formatCurrency = (value: number) =>
  `₹${Math.round(value || 0).toLocaleString('en-IN')}`;

export const formatDate = (value?: string | Date) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

export const formatShortDate = (value?: string | Date) =>
  value
    ? new Date(value).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

export const formatRelativeTime = (value?: string | Date) => {
  if (!value) return '';

  const target = new Date(value).getTime();
  const now = Date.now();
  const diffMs = target - now;
  const absMs = Math.abs(diffMs);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (absMs < minute) return 'Just now';
  if (absMs < hour) return `${Math.round(absMs / minute)} min ago`;
  if (absMs < day) return `${Math.round(absMs / hour)} hr ago`;
  if (absMs < 2 * day) {
    return `Yesterday ${new Date(value).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    })}`;
  }
  if (absMs < 7 * day) return `${Math.round(absMs / day)} days ago`;

  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const getInitials = (value?: string) =>
  value
    ?.split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'EM';

export const getFriendlyErrorMessage = (error: unknown, fallback: string) => {
  if (!(error instanceof Error) || !error.message.trim()) return fallback;

  if (error.message.includes('blocked')) return 'This date is currently unavailable.';
  if (error.message.includes('already booked')) return 'This date is already booked.';
  if (error.message.includes('minimum advance')) return 'This booking needs more advance notice.';
  if (error.message.includes('Seats no longer available')) return 'Those seats just sold out. Please try again.';

  return error.message;
};
