import { statuses } from '../../core/inbox';
import type { Request, RequestStatus } from '../../types';

interface RequestStatusSelectProps {
  request: Request;
  onChange: (id: string, status: RequestStatus) => void;
}

export function RequestStatusSelect({ request, onChange }: RequestStatusSelectProps) {
  return (
    <select
      aria-label={`Status for ${request.id}`}
      value={request.status}
      onChange={(event) => onChange(request.id, event.currentTarget.value as RequestStatus)}
      className="min-h-11 w-full min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-2 text-sm text-slate-100 hover:border-slate-500"
    >
      {statuses.map((status) => <option key={status}>{status}</option>)}
    </select>
  );
}
