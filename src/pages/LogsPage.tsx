import { useState } from 'react';
import { Search } from 'lucide-react';
import type { LogEntry } from '../types/index';

const events = {
  request_saved: { label: 'Request saved', color: 'bg-accent' },
  status_updated: { label: 'Status changed', color: 'bg-success' },
  notes_updated: { label: 'Notes edited', color: 'bg-warning' },
} satisfies Record<LogEntry['eventType'], { label: string; color: string }>;

const localTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'medium' });

interface LogsPageProps {
  logs: LogEntry[];
}

export function LogsPage({ logs }: LogsPageProps) {
  const [eventType, setEventType] = useState('');
  const [query, setQuery] = useState('');
  const term = query.trim().toLowerCase();
  const matches = logs.filter((log) =>
    (!eventType || eventType === log.eventType) && log.requestId.toLowerCase().includes(term)
  );

  function clearFilters() {
    setQuery('');
    setEventType('');
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Activity log</h1>
        <p className="text-sm leading-6 text-muted">
          Request activity in this tab, newest first. Times are local. Messages and note contents stay out of the log.
        </p>
      </header>

      <section className="rounded-xl border border-line bg-panel" aria-label="Request activity">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <label className="relative min-w-0 grow basis-56">
            <Search size={16} aria-hidden="true" className="absolute left-3 top-3.5 text-muted" />
            <span className="sr-only">Search by request ID</span>
            <input
              type="search"
              placeholder="Search by request ID"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-11 w-full rounded-lg border border-control bg-canvas pl-10 pr-3 text-sm text-ink placeholder:text-muted"
            />
          </label>
          <select
            aria-label="Event type"
            value={eventType}
            onChange={(event) => setEventType(event.target.value)}
            className="h-11 max-w-full rounded-lg border border-control bg-canvas px-3 text-sm text-ink"
          >
            <option value="">All events</option>
            {Object.entries(events).map(([type, { label }]) => (
              <option key={type} value={type}>{label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={clearFilters}
            disabled={!query && !eventType}
            className="min-h-11 rounded-md text-sm font-medium text-accent enabled:hover:text-ink disabled:text-muted"
          >
            Clear filters
          </button>
        </div>

        <p role="status" className="border-t border-line bg-canvas px-4 py-2 text-xs text-muted">
          {matches.length} of {logs.length} {logs.length === 1 ? 'event' : 'events'}
        </p>
        {matches.length ? (
          <ol className="divide-y divide-line">
            {matches.map(({ id, requestId, timestamp, eventType: type, message }) => (
              <li key={id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
                <span className="inline-flex w-36 items-center gap-2 font-medium text-ink">
                  <span className={`h-2 w-2 rounded-full ${events[type].color}`} />
                  {events[type].label}
                </span>
                <span className="font-mono text-xs text-accent">{requestId}</span>
                <span className="min-w-0 grow basis-52 break-words text-copy">{message}</span>
                <time dateTime={timestamp.toISOString()} className="text-xs tabular-nums text-muted">
                  {localTime.format(timestamp)}
                </time>
              </li>
            ))}
          </ol>
        ) : (
          <p className="p-8 text-center text-sm text-muted">
            {logs.length
              ? 'No matching activity. Try part of a request ID or clear the filters.'
              : 'No activity yet. Create a request in the simulator to see it here.'}
          </p>
        )}
      </section>
    </div>
  );
}
