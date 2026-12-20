import { useReducer } from 'react';
import { initialWorkspace, updateWorkspace } from '../core/workspace';
import { mockRequests } from '../data/mockData';
import type { RequestStatus } from '../types';
import type { Triage } from '../core/triage';

export function useRequests() {
  const [{ requests, logs }, dispatch] = useReducer(updateWorkspace, mockRequests, initialWorkspace);
  return {
    requests,
    logs,
    createRequest: (draft: Triage) => dispatch({ kind: 'create', draft, at: new Date() }),
    updateRequestStatus: (id: string, status: RequestStatus) => dispatch({ kind: 'status', id, status, at: new Date() }),
    updateRequestNotes: (id: string, notes: string) => dispatch({ kind: 'notes', id, notes, at: new Date() }),
  };
}
