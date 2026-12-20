import { useState, type RefObject } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { findRequests } from '../../core/inbox';
import type { InboxSort } from '../../core/inbox';
import type { Priority, Request, RequestStatus } from '../../types';
import { DashboardStats } from './DashboardStats';
import { RequestStatusSelect } from './RequestStatusSelect';

interface RequestsTableProps {
  requests: Request[];
  searchRef: RefObject<HTMLInputElement>;
  onViewRequest: (id: string) => void;
  onUpdateStatus: (id: string, status: RequestStatus) => void;
}

const priorityColor: Record<Priority, string> = {
  High: 'text-danger',
  Medium: 'text-warning',
  Low: 'text-copy',
};

const dateFormat = new Intl.DateTimeFormat('en', {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
});

export function RequestsTable({ requests, searchRef, onViewRequest, onUpdateStatus }: RequestsTableProps) {
  const [sort, setSort] = useState<InboxSort>('created');
  const [status, setStatus] = useState<RequestStatus | null>(null);
  const [query, setQuery] = useState('');
  const visible = findRequests(requests, status, query, sort);

  function changeRowStatus(id: string, next: RequestStatus) {
    if (status && status !== next) searchRef.current?.focus();
    onUpdateStatus(id, next);
  }

  return (
    <section aria-label="Requests" className="space-y-4">
      <DashboardStats requests={requests} active={status} onFilter={setStatus} />
      <div className="rounded-xl border border-line bg-panel">
        <div className="space-y-3 border-b border-line p-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative min-w-0 flex-1">
              <Search size={16} aria-hidden="true" className="absolute left-3 top-3.5 text-muted" />
              <input
                ref={searchRef}
                type="search"
                aria-label="Search requests"
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="Search ID, name or message"
                className="min-h-11 w-full rounded-lg border border-control bg-canvas pl-9 pr-3 text-sm text-ink"
              />
            </label>
            <select
              aria-label="Sort requests"
              value={sort}
              onChange={(event) => setSort(event.currentTarget.value as InboxSort)}
              className="min-h-11 rounded-lg border border-control bg-canvas px-3 text-sm text-copy"
            >
              <option value="created">Newest first</option>
              <option value="priority">Highest priority</option>
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span role="status" className="text-muted">
              {visible.length} of {requests.length} {requests.length === 1 ? 'request' : 'requests'}{status && ` · ${status}`}
            </span>
            {(status || query) && (
              <button
                type="button"
                onClick={() => { setStatus(null); setQuery(''); }}
                className="min-h-8 font-medium text-accent hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        {!visible.length && (
          <p className="p-6 text-center text-sm text-copy">
            {requests.length ? 'No requests match these filters.' : 'Run a simulation to add your first request.'}
          </p>
        )}
        <ul className="divide-y divide-line">
          {visible.map((request) => (
            <li key={request.id} className="flex flex-col gap-3 p-4 hover:bg-subtle md:flex-row md:items-center md:gap-6">
              <button
                type="button"
                onClick={() => onViewRequest(request.id)}
                className="group min-w-0 flex-1 rounded text-left"
              >
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1 font-mono text-sm text-accent group-hover:underline">
                    <span className="sr-only">View details for </span>
                    {request.id}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-ink">{request.type}</span>
                  <span className={`text-xs ${priorityColor[request.priority]}`}>{request.priority} priority</span>
                </span>
                <span className="mt-1.5 line-clamp-2 break-words text-sm text-copy">
                  {request.summary || request.originalMessage}
                </span>
                <span className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                  <span className="break-all">@{request.telegramUsername}</span>
                  <time dateTime={request.createdAt.toISOString()}>{dateFormat.format(request.createdAt)}</time>
                  <span>{request.assignedTo}</span>
                </span>
              </button>
              <div className="md:w-48 md:shrink-0">
                <RequestStatusSelect request={request} onChange={changeRowStatus} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
