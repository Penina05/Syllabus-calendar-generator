import { useMemo, useState } from 'react';
import {
  buildMonthGrid,
  dateToKey,
  formatEventDisplay,
  getTypeMeta,
  groupEventsByDate,
  monthKey,
  monthLabel,
  parseDate,
} from '../utils/calendar.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarView({ events }) {
  const grouped = useMemo(() => groupEventsByDate(events), [events]);
  const monthKeys = useMemo(() => {
    const keys = new Set(events.map((event) => monthKey(parseDate(event.date))));
    if (keys.size === 0) {
      keys.add(monthKey(new Date()));
    }
    return [...keys].sort();
  }, [events]);

  const [activeMonth, setActiveMonth] = useState(monthKeys[0]);

  const [year, month] = activeMonth.split('-').map(Number);
  const cells = buildMonthGrid(year, month - 1);
  const todayKey = dateToKey(new Date());

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Calendar</h2>
          <p className="text-sm text-slate-500">See what is due each day.</p>
        </div>
        {monthKeys.length > 1 && (
          <select
            value={activeMonth}
            onChange={(e) => setActiveMonth(e.target.value)}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none ring-brand-500 focus:ring-2"
          >
            {monthKeys.map((key) => (
              <option key={key} value={key}>
                {monthLabel(key)}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="mb-2 grid grid-cols-7 gap-2">
        {WEEKDAYS.map((day) => (
          <div key={day} className="text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {cells.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} className="min-h-24 rounded-xl bg-transparent" />;
          }

          const key = dateToKey(date);
          const dayEvents = grouped[key] ?? [];
          const isToday = key === todayKey;

          return (
            <div
              key={key}
              className={`min-h-24 rounded-xl border p-2 ${
                isToday ? 'border-brand-500 bg-brand-50' : 'border-slate-100 bg-slate-50'
              }`}
            >
              <div className={`mb-1 text-xs font-semibold ${isToday ? 'text-brand-700' : 'text-slate-500'}`}>
                {date.getDate()}
              </div>
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((event) => {
                  const typeMeta = getTypeMeta(event.type);
                  const label = formatEventDisplay(event);
                  return (
                    <div
                      key={event.id}
                      title={label}
                      className={`truncate rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${typeMeta.color}`}
                    >
                      {label}
                    </div>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div className="text-[10px] font-medium text-slate-500">+{dayEvents.length - 3} more</div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
