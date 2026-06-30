import { useState } from 'react';
import EventEditor from './EventEditor.jsx';
import { formatDate, formatEventDisplay, getTypeMeta, sortEvents } from '../utils/calendar.js';

export default function EventList({ events, courses, onUpdate, onDelete, onAdd }) {
  const [editingId, setEditingId] = useState(null);
  const sorted = sortEvents(events);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Review deadlines</h2>
          <p className="text-sm text-slate-500">Edit or remove anything the AI got wrong.</p>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          + Add event
        </button>
      </div>

      {sorted.length === 0 ? (
        <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
          No events yet. Upload a syllabus or add one manually.
        </p>
      ) : (
        <ul className="space-y-3">
          {sorted.map((event) => {
            const typeMeta = getTypeMeta(event.type);

            if (editingId === event.id) {
              return (
                <li key={event.id}>
                  <EventEditor
                    event={event}
                    courses={courses}
                    onSave={(updated) => {
                      onUpdate(updated);
                      setEditingId(null);
                    }}
                    onCancel={() => setEditingId(null)}
                  />
                </li>
              );
            }

            return (
              <li
                key={event.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${typeMeta.color}`}>
                      {typeMeta.label}
                    </span>
                    {event.courseName && (
                      <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                        {event.courseName}
                      </span>
                    )}
                    <span className="text-sm text-slate-500">{formatDate(event.date)}</span>
                  </div>
                  <p className="font-medium text-slate-900">{formatEventDisplay(event)}</p>
                  {event.description && (
                    <p className="mt-1 text-sm text-slate-600">{event.description}</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingId(event.id)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(event.id)}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-700 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
