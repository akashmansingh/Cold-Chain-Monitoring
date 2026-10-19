export const formatDate = (value: string | null | undefined): string => {
  if (!value) return 'Never';
  const date = new Date(value);
  if (isNaN(date.getTime())) return 'Never';
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    day: '2-digit',
    month: 'short'
  }).format(date);
};
