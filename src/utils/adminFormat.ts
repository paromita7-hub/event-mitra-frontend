export const formatINR = (value: number, compact = false) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value);

export const formatDate = (value?: string | Date) => {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatRelative = (value?: string | Date) => {
  if (!value) return '';
  const d = typeof value === 'string' ? new Date(value) : value;
  const diff = Date.now() - d.getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 24) return `${hours || 1}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export const getInitials = (first?: string, last?: string) =>
  `${(first || '?')[0]}${(last || '')[0] || ''}`.toUpperCase();

export const getId = (obj: unknown): string => {
  if (!obj || typeof obj !== 'object') return '';
  const o = obj as { _id?: string; id?: string };
  return String(o._id || o.id || '');
};
