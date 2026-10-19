export function formatRelativeAge(dateIso: string | null | undefined, now = Date.now()): string {
  if (!dateIso) return 'Never';
  const timestamp = new Date(dateIso).getTime();
  if (isNaN(timestamp)) return 'Never';

  const diffSec = Math.floor((now - timestamp) / 1000);
  if (diffSec < 5) return 'Just now';
  if (diffSec < 60) return `${diffSec} sec ago`;

  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min ago`;

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hr ago`;

  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays} d ago`;
}
