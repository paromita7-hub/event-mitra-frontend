import { StatusBadge } from '../organizer/StatusBadge';

export { StatusBadge };

export const userStatusLabel = (user: { isBanned?: boolean; isActive?: boolean }) => {
  if (user.isBanned) return 'Banned';
  if (user.isActive === false) return 'Suspended';
  return 'Active';
};
