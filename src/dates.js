const MS_PER_DAY = 86_400_000;

const toTime = (iso) => Date.parse(`${iso}T00:00:00Z`);

export const addDays = (iso, days) =>
  new Date(toTime(iso) + days * MS_PER_DAY).toISOString().slice(0, 10);

export const daysLate = (due, on) => Math.max(0, Math.round((toTime(on) - toTime(due)) / MS_PER_DAY));

export const today = () => new Date().toISOString().slice(0, 10);
