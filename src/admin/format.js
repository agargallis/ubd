const euro = new Intl.NumberFormat('el-GR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 });
const day = new Intl.DateTimeFormat('el-GR', { day: 'numeric', month: 'short', year: 'numeric' });

export const money = (value) => (value === null || value === undefined || value === '' ? '' : euro.format(Number(value)));

export const date = (value) => (value ? day.format(new Date(`${value}T00:00:00`)) : '');

export const today = () => new Date().toISOString().slice(0, 10);

// Whole days from today to the given date (negative = in the past).
export const daysUntil = (value) => {
  if (!value) return null;
  const start = new Date(`${today()}T00:00:00`);
  const end = new Date(`${value}T00:00:00`);
  return Math.round((end - start) / 86400000);
};

export const dueLabel = (value) => {
  const days = daysUntil(value);
  if (days === null) return '';
  if (days < 0) return `έληξε πριν ${-days} ${-days === 1 ? 'μέρα' : 'μέρες'}`;
  if (days === 0) return 'σήμερα';
  if (days === 1) return 'αύριο';
  return `σε ${days} μέρες`;
};

export const dueTone = (value) => {
  const days = daysUntil(value);
  if (days === null) return '';
  if (days < 0) return 'is-late';
  if (days <= 30) return 'is-soon';
  return '';
};

// Monthly value of a recurring amount.
export const perMonth = (amount, period) => {
  const n = Number(amount) || 0;
  if (period === 'monthly') return n;
  if (period === 'yearly') return n / 12;
  return 0;
};
