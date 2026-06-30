export async function uploadSyllabus(file, courseName) {
  const formData = new FormData();
  formData.append('syllabus', file);
  formData.append('courseName', courseName);

  const response = await fetch('/api/syllabus/upload', {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Upload failed');
  }
  return data;
}

export async function importIcs(file, courseName) {
  const formData = new FormData();
  formData.append('calendar', file);
  if (courseName) {
    formData.append('courseName', courseName);
  }

  const response = await fetch('/api/syllabus/import/ics', {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Import failed');
  }
  return data;
}

export async function downloadIcs(events, calendarName) {
  const response = await fetch('/api/syllabus/export/ics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ events, calendarName }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'Export failed');
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFilename(calendarName)}.ics`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function getGoogleCalendarUrls(events) {
  const response = await fetch('/api/syllabus/export/google-urls', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ events }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to build Google Calendar links');
  }
  return data.urls;
}

function sanitizeFilename(name) {
  return (name || 'syllabus-calendar').replace(/[^a-z0-9-_]+/gi, '-').toLowerCase();
}
