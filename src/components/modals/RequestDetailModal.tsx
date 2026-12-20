import { useEffect, useRef, useState } from 'react';
import { Copy, X } from 'lucide-react';
import { RequestStatusSelect } from '../dashboard/RequestStatusSelect';
import type { Request, RequestStatus } from '../../types';

interface RequestDetailModalProps {
  request: Request;
  onClose: () => void;
  onStatusChange: (id: string, status: RequestStatus) => void;
  onUpdateNotes: (id: string, notes: string) => void;
}

function SuggestedReply({ reply }: { reply: string }) {
  const [copyState, setCopyState] = useState<'ready' | 'copying' | 'copied' | 'manual'>('ready');

  async function copyReply() {
    setCopyState('copying');
    try {
      await navigator.clipboard.writeText(reply);
      setCopyState('copied');
    } catch {
      setCopyState('manual');
    }
  }

  return (
    <section className="rounded-xl border border-sky-400/20 bg-sky-400/5 p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-50">Suggested reply</h3>
        <button
          type="button"
          onClick={copyReply}
          disabled={copyState === 'copying'}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 font-medium text-sky-300 hover:bg-sky-400/10"
        >
          <Copy size={15} aria-hidden="true" /> Copy reply
        </button>
      </div>
      {copyState === 'manual' ? (
        <textarea
          autoFocus
          aria-label="Suggested reply for manual copy"
          onFocus={(event) => event.currentTarget.select()}
          readOnly
          rows={4}
          value={reply}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
        />
      ) : (
        <p className="whitespace-pre-wrap">{reply}</p>
      )}
      <span role="status" className="block text-sky-200">
        {copyState === 'manual' && 'Clipboard unavailable. Select the reply and copy it manually.'}
        {copyState === 'copied' && 'Reply copied.'}
      </span>
    </section>
  );
}

export function RequestDetailModal({
  request, onClose, onStatusChange, onUpdateNotes,
}: RequestDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [notes, setNotes] = useState(request.internalNotes);
  const dirty = notes !== request.internalNotes;
  const showSummary = request.summary && request.summary !== request.originalMessage.replace(/\s+/g, ' ');

  useEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function saveNotes() {
    if (dirty) onUpdateNotes(request.id, notes);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="request-title"
      onClose={(event) => {
        // React StrictMode can close and reopen the same dialog before the close event arrives.
        if (event.currentTarget.open) return;
        saveNotes();
        onClose();
      }}
      className="m-auto max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-slate-700 bg-slate-900 p-0 text-sm leading-relaxed text-slate-300 shadow-2xl backdrop:bg-slate-950/80"
    >
      <div className="sticky top-0 flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-2 sm:px-6">
        <h2 id="request-title" className="text-lg font-semibold text-slate-50">
          <span className="font-mono text-sky-300">{request.id}</span> · {request.type}
        </h2>
        <button
          type="button"
          aria-label="Close request"
          onClick={() => dialogRef.current?.close()}
          className="rounded-lg p-3 text-slate-300 hover:bg-slate-800"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-5 p-4 [overflow-wrap:anywhere] sm:p-6">
        <div className="grid items-center gap-3 sm:grid-cols-2">
          <div>
            <p className="font-medium text-slate-100">@{request.telegramUsername}</p>
            <time className="text-xs text-slate-400" dateTime={request.createdAt.toISOString()}>
              {request.createdAt.toLocaleString()}
            </time>
            <p className="mt-1">{request.priority} priority · {request.assignedTo}</p>
          </div>
          <label>
            <span className="mb-1 block font-medium text-slate-100">Status</span>
            <RequestStatusSelect request={request} onChange={onStatusChange} />
          </label>
        </div>

        <section>
          <h3 className="mb-1 font-semibold text-slate-50">Original message</h3>
          <p className="whitespace-pre-wrap">{request.originalMessage}</p>
        </section>
        <section>
          <h3 className="mb-1 font-semibold text-slate-50">Classification</h3>
          <p>{request.classification}</p>
          {showSummary && <p className="mt-1 text-slate-400">{request.summary}</p>}
        </section>
        {request.suggestedReply && <SuggestedReply reply={request.suggestedReply} />}

        <div>
          <label htmlFor="request-notes" className="font-semibold text-slate-50">Internal notes</label>
          <textarea
            id="request-notes"
            value={notes}
            onChange={(event) => setNotes(event.currentTarget.value)}
            rows={3}
            placeholder="Add context for the next person"
            className="mt-2 w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100 placeholder:text-slate-400"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span role="status" className="text-xs text-slate-400">
              {dirty ? 'Notes also save when you close this request.' : 'Notes stay in this tab until reload.'}
            </span>
            <button
              type="button"
              disabled={!dirty}
              onClick={saveNotes}
              className="min-h-10 rounded-lg bg-sky-400 px-4 font-medium text-slate-950 hover:bg-sky-300 disabled:opacity-50"
            >
              Save notes
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
