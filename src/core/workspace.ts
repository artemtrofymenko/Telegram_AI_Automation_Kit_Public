import type { LogEntry, Request, RequestStatus } from '../types/index.ts';
import type { Triage } from './triage.ts';

interface Workspace {
  requests: Request[];
  logs: LogEntry[];
  nextNumber: number;
}

type Action =
  | { kind: 'create'; draft: Triage; at: Date }
  | { kind: 'status'; id: string; status: RequestStatus; at: Date }
  | { kind: 'notes'; id: string; notes: string; at: Date };

function saved(request: Request): LogEntry {
  return {
    id: 'saved-' + request.id, requestId: request.id, timestamp: request.createdAt,
    eventType: 'request_saved', message: request.type + ' · ' + request.priority + ' priority',
  };
}

export function initialWorkspace(samples: Request[]): Workspace {
  const requests = [...samples].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const last = requests.reduce((max, request) => Math.max(max, Number(request.id.slice(4)) || 0), 0);
  return { requests, logs: requests.map(saved), nextNumber: last + 1 };
}

// Keep the request and its activity in a single transaction. Dates come from
// the user action so replaying a reducer never changes the event time.
export function updateWorkspace(state: Workspace, action: Action): Workspace {
  const { requests, logs, nextNumber } = state;
  if (action.kind === 'create') {
    const request: Request = {
      ...action.draft, id: 'REQ-' + String(nextNumber).padStart(3, '0'),
      telegramUsername: 'demo_guest',
      status: 'New', createdAt: action.at, updatedAt: action.at, internalNotes: '',
    };
    return {
      requests: [request, ...requests], logs: [saved(request), ...logs], nextNumber: nextNumber + 1,
    };
  }

  const current = requests.find(request => request.id === action.id);
  if (!current) return state;

  const updated = { ...current, updatedAt: action.at };
  let eventType: LogEntry['eventType'];
  let message: string;
  if (action.kind === 'status') {
    if (current.status === action.status) return state;
    updated.status = action.status;
    eventType = 'status_updated';
    message = current.status + ' → ' + updated.status;
  } else {
    if (current.internalNotes === action.notes) return state;
    updated.internalNotes = action.notes;
    eventType = 'notes_updated';
    message = action.notes ? 'Internal notes saved' : 'Internal notes cleared';
  }
  const entry: LogEntry = {
    id: 'change-' + logs.length, timestamp: action.at, requestId: updated.id, eventType, message,
  };
  return {
    ...state,
    requests: requests.map(request => request === current ? updated : request),
    logs: [entry, ...logs],
  };
}
