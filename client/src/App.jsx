import { useEffect, useMemo, useState } from 'react';
import UploadZone from './components/UploadZone.jsx';
import IcsImportZone from './components/IcsImportZone.jsx';
import CalendarView from './components/CalendarView.jsx';
import EventList from './components/EventList.jsx';
import { downloadIcs, getGoogleCalendarUrls, importIcs, uploadSyllabus } from './api.js';

function newEvent(courseName = '') {
  return {
    id: crypto.randomUUID(),
    title: 'New deadline',
    date: new Date().toISOString().slice(0, 10),
    type: 'assignment',
    description: '',
    courseName,
  };
}

export default function App() {
  const [courseName, setCourseName] = useState('');
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [icsLoading, setIcsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [apiReady, setApiReady] = useState(null);
  const [exportingGoogle, setExportingGoogle] = useState(false);

  const courses = useMemo(
    () => [...new Set(events.map((event) => event.courseName).filter(Boolean))],
    [events],
  );

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setApiReady(data))
      .catch(() => setApiReady({ ok: false, geminiConfigured: false }));
  }, []);

  function mergeEvents(incoming) {
    setEvents((current) => [...current, ...incoming]);
  }

  async function handleUpload(file) {
    if (!courseName.trim()) {
      setError('Please enter a class name before uploading.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const result = await uploadSyllabus(file, courseName.trim());
      mergeEvents(result.events ?? []);
      if (!result.events?.length) {
        setError('No dated tasks were found. You can add events manually below.');
      } else {
        setSuccess(`Added ${result.events.length} events for ${result.courseName}.`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleIcsImport(file) {
    setIcsLoading(true);
    setError('');
    setSuccess('');
    try {
      const result = await importIcs(file, courseName.trim());
      mergeEvents(result.events ?? []);
      if (!result.events?.length) {
        setError('No events found in the .ics file.');
      } else {
        setSuccess(`Imported ${result.events.length} events from ${result.courseName || 'calendar'}.`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIcsLoading(false);
    }
  }

  function handleUpdate(updated) {
    setEvents((current) => current.map((event) => (event.id === updated.id ? updated : event)));
  }

  function handleDelete(id) {
    setEvents((current) => current.filter((event) => event.id !== id));
  }

  function handleAdd() {
    setEvents((current) => [...current, newEvent(courseName.trim() || courses[0] || '')]);
  }

  async function handleDownloadIcs() {
    if (!events.length) return;
    setError('');
    try {
      await downloadIcs(events, 'My Syllabus Calendar');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleGoogleExport() {
    if (!events.length) return;
    setExportingGoogle(true);
    setError('');
    setSuccess('');
    try {
      const { urls } = await getGoogleCalendarUrls(events);
      urls.forEach(({ url }) => window.open(url, '_blank', 'noopener,noreferrer'));
      setSuccess(`Opened ${urls.length} Google Calendar tabs. Confirm each event to add it.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setExportingGoogle(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50 via-surface to-surface">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div>
            <p className="text-sm font-medium text-brand-600">Student productivity</p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Syllabus Calendar Generator</h1>
          </div>
          {events.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadIcs}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Download .ics
              </button>
              <button
                type="button"
                onClick={handleGoogleExport}
                disabled={exportingGoogle}
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {exportingGoogle ? 'Opening…' : 'Add to Google Calendar'}
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {apiReady && !apiReady.geminiConfigured && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Set <code className="rounded bg-white px-1.5 py-0.5">GEMINI_API_KEY</code> in{' '}
            <code className="rounded bg-white px-1.5 py-0.5">server/.env</code> to enable AI extraction.
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {success}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <UploadZone
            onUpload={handleUpload}
            loading={loading}
            courseName={courseName}
            onCourseNameChange={setCourseName}
          />
          <IcsImportZone
            onImport={handleIcsImport}
            loading={icsLoading}
            courseName={courseName}
            onCourseNameChange={setCourseName}
          />
        </div>

        {courses.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <span className="text-sm font-medium text-slate-600">Classes on calendar:</span>
            {courses.map((course) => (
              <span
                key={course}
                className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700"
              >
                {course}
              </span>
            ))}
          </div>
        )}

        {events.length > 0 && (
          <>
            <CalendarView events={events} />
            <EventList
              events={events}
              courses={courses}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onAdd={handleAdd}
            />
          </>
        )}

        {!events.length && !loading && !icsLoading && (
          <section className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-8 text-center">
            <h2 className="text-lg font-semibold text-slate-800">How it works</h2>
            <ol className="mx-auto mt-4 max-w-xl space-y-2 text-left text-sm text-slate-600">
              <li>1. Enter a class name and upload a syllabus PDF (any language).</li>
              <li>2. Upload more classes — they all merge into one calendar.</li>
              <li>3. Or import an existing .ics file.</li>
              <li>4. Review, edit, then export to Google Calendar or download .ics.</li>
            </ol>
          </section>
        )}
      </main>
    </div>
  );
}
