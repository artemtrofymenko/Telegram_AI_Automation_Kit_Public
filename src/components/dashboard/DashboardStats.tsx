import { countByStatus, statuses } from '../../core/inbox';
import type { Request, RequestStatus } from '../../types';

interface DashboardStatsProps {
  requests: Request[];
  active: RequestStatus | null;
  onFilter: (status: RequestStatus | null) => void;
}

const dots: Record<RequestStatus, string> = {
  New: 'bg-sky-400',
  'In progress': 'bg-amber-400',
  'Waiting for customer': 'bg-violet-400',
  Resolved: 'bg-emerald-400',
};

export function DashboardStats({ requests, active, onFilter }: DashboardStatsProps) {
  const counts = countByStatus(requests);
  return (
    <div role="group" aria-label="Filter by status" className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
      {statuses.map((status) => {
        const selected = active === status;
        return (
          <button
            key={status}
            type="button"
            aria-pressed={selected}
            onClick={() => onFilter(selected ? null : status)}
            className={`flex flex-col justify-between gap-2 rounded-xl border p-3 text-left transition-colors sm:p-4 ${
              selected ? 'border-sky-400 bg-sky-400/10' : 'border-slate-800 bg-slate-900 hover:border-slate-500'
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-medium text-slate-300 sm:text-sm">
              <span className={`h-2 w-2 shrink-0 rounded-full ${dots[status]}`} />
              {status}
            </span>
            <span className="text-2xl font-semibold tabular-nums text-slate-50">{counts[status]}</span>
          </button>
        );
      })}
    </div>
  );
}
