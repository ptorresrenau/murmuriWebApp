export const formatTimeLeft = (expiresAt: Date | string, now = Date.now()): string => {
  const expiresAtTime =
    expiresAt instanceof Date ? expiresAt.getTime() : new Date(expiresAt).getTime();

  if (Number.isNaN(expiresAtTime)) return '—';

  const diff = expiresAtTime - now;
  if (diff <= 0) return 'Caducada';

  const totalMinutes = Math.floor(diff / (1000 * 60));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;

  return `${Math.max(minutes, 1)}m`;
};
