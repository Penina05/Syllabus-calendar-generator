export const EVENT_TYPES = [
  { value: 'assignment', label: 'Assignment', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'quiz', label: 'Quiz', color: 'bg-violet-100 text-violet-800 border-violet-200' },
  { value: 'lab', label: 'Lab', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { value: 'midterm', label: 'Midterm', color: 'bg-amber-100 text-amber-800 border-amber-200' },
  { value: 'final', label: 'Final', color: 'bg-rose-100 text-rose-800 border-rose-200' },
  { value: 'project', label: 'Project', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  { value: 'reading', label: 'Reading', color: 'bg-teal-100 text-teal-800 border-teal-200' },
  { value: 'other', label: 'Other', color: 'bg-slate-100 text-slate-800 border-slate-200' },
];

export function getTypeMeta(type) {
  return EVENT_TYPES.find((item) => item.value === type) ?? EVENT_TYPES.at(-1);
}

export function formatDate(dateStr) {
  const date = parseDate(dateStr);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function parseDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toInputDate(dateStr) {
  return dateStr;
}

export function groupEventsByDate(events) {
  return events.reduce((acc, event) => {
    if (!acc[event.date]) acc[event.date] = [];
    acc[event.date].push(event);
    return acc;
  }, {});
}

export function formatEventDisplay(event) {
  const course = event.courseName?.trim();
  const title = event.title?.trim() || 'Untitled';
  return course ? `[${course}] ${title}` : title;
}

export function sortEvents(events) {
  return [...events].sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      (a.courseName || '').localeCompare(b.courseName || '') ||
      a.title.localeCompare(b.title),
  );
}

export function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(key) {
  const [year, month] = key.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

export function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day));
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return cells;
}

export function dateToKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
