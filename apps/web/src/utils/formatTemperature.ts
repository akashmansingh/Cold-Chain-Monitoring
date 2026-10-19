export const formatTemperature = (value: number | null | undefined): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '--.-°C';
  }
  return `${value.toFixed(1)}°C`;
};
