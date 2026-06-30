import { createEvents } from 'ics';

const TYPE_LABELS = {
  assignment: 'Assignment',
  quiz: 'Quiz',
  lab: 'Lab',
  midterm: 'Midterm',
  final: 'Final Exam',
  project: 'Project',
  reading: 'Reading',
  other: 'Course Task',
};

export function formatEventTitle(event) {
  const label = TYPE_LABELS[event.type] ?? 'Course Task';
  const course = event.courseName?.trim();
  const assignment = event.title?.trim() || 'Untitled';

  if (course) {
    return `[${course}] ${assignment}`;
  }

  return `[${label}] ${assignment}`;
}

export function buildIcsFile(events, calendarName = 'Syllabus Calendar') {
  const icsEvents = events.map((event) => {
    const [year, month, day] = event.date.split('-').map(Number);
    const label = TYPE_LABELS[event.type] ?? 'Course Task';

    return {
      title: formatEventTitle(event),
      start: [year, month, day],
      duration: { hours: 1 },
      description: event.description || `${label}: ${formatEventTitle(event)}`,
      categories: [event.courseName || label],
      status: 'CONFIRMED',
      busyStatus: 'BUSY',
    };
  });

  const { error, value } = createEvents(icsEvents, {
    calName: calendarName,
    productId: 'syllabus-calendar-generator',
  });

  if (error) {
    throw new Error(`Failed to generate calendar: ${error.message ?? error}`);
  }

  return value;
}

export function buildGoogleCalendarUrl(event) {
  const [year, month, day] = event.date.split('-').map(Number);
  const start = `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
  const title = formatEventTitle(event);
  const label = TYPE_LABELS[event.type] ?? 'Course Task';

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${start}`,
    details: event.description || `${label}: ${title}`,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
