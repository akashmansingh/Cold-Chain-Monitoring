export const temp = (v: number | null) => (v === null ? '–' : `${v.toFixed(1)} °C`);
// Floor, so 99.97% never reads as a clean 100%.
export const percent = (v: number | null) => (v === null ? '–' : `${(Math.floor(v * 1000) / 10).toFixed(1)}%`);
export const when = (ms: number) =>
  new Date(ms).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const duration = (seconds: number) => {
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${+(minutes / 60).toFixed(1)} h`;
};
