import { randomUUID } from 'crypto';
import ical from 'node-ical';

export async function parseIcsFile(filePath, defaultCourseName = '') {
  const data = await ical.parseFile(filePath);
  const events = [];
  let calendarName = defaultCourseName;

  for (const item of Object.values(data)) {
    if (item.type !== 'VEVENT') continue;

    const start = item.start;
    if (!start) continue;

    const date = toDateKey(start);
    if (!date) continue;

    const title = String(item.summary || 'Untitled event').trim();
    const description = item.description ? String(item.description).trim() : '';

    events.push({
      id: randomUUID(),
      title,
      date,
      type: inferType(title),
      description,
      courseName: defaultCourseName || inferCourseName(title) || calendarName || 'Imported',
    });
  }

  return {
    courseName: calendarName || defaultCourseName || 'Imported Calendar',
    events,
  };
}

function toDateKey(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function inferType(title) {
  const lower = title.toLowerCase();
  if (/quiz|examen court|contrôle/.test(lower)) return 'quiz';
  if (/lab|laboratoire|practic/.test(lower)) return 'lab';
  if (/midterm|mi-parcours|partiel/.test(lower)) return 'midterm';
  if (/final|examen final/.test(lower)) return 'final';
  if (/project|projet|proyecto/.test(lower)) return 'project';
  if (/reading|lecture|lectura/.test(lower)) return 'reading';
  if (/assignment|devoir|homework|tarea|travail/.test(lower)) return 'assignment';
  return 'other';
}

function inferCourseName(title) {
  const bracketMatch = title.match(/^\[([^\]]+)\]/);
  if (bracketMatch) return bracketMatch[1].trim();
  return '';
}
