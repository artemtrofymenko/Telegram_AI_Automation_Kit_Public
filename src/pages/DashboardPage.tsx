import { useLayoutEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { RequestsTable } from '../components/dashboard/RequestsTable';
import { RequestDetailModal } from '../components/modals/RequestDetailModal';
import type { Request, RequestStatus } from '../types';

interface DashboardPageProps {
  requests: Request[];
  onUpdateStatus: (id: string, status: RequestStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onNotification: (message: string) => void;
  onSimulate: () => void;
}

export function DashboardPage({
  requests, onUpdateStatus, onUpdateNotes, onNotification, onSimulate,
}: DashboardPageProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = requests.find((request) => request.id === selectedId);
  const searchRef = useRef<HTMLInputElement>(null);

  const hadDialog = useRef(false);
  useLayoutEffect(() => {
    // During the close event, focus may still be inside the outgoing dialog.
    // Check after unmount so native focus restoration gets the first chance.
    if (hadDialog.current && !selectedId && document.activeElement === document.body) {
      searchRef.current?.focus();
    }
    hadDialog.current = selectedId !== null;
  }, [selectedId]);

  function changeStatus(id: string, status: RequestStatus) {
    onUpdateStatus(id, status);
    onNotification(`${id} moved to ${status}.`);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">Filter by status or open a request to review the reply.</p>
        </div>
        <button
          type="button"
          onClick={onSimulate}
          className="primary"
        >
          <Plus size={16} aria-hidden="true" />
          Simulate request
        </button>
      </div>
      <RequestsTable requests={requests} searchRef={searchRef} onViewRequest={setSelectedId} onUpdateStatus={changeStatus} />
      {selected && (
        <RequestDetailModal
          key={selected.id}
          request={selected}
          onClose={() => setSelectedId(null)}
          onStatusChange={onUpdateStatus}
          onUpdateNotes={onUpdateNotes}
        />
      )}
    </div>
  );
}
