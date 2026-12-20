import { ArrowRight, Inbox, MessageCircle } from 'lucide-react';
import { messageLimit, triage, type Preferences, type Triage } from '../../core/triage';
import { mockCaseStudies } from '../../data/mockData';

export interface SimulatorProps {
  message: string;
  onChange: (value: string) => void;
  preferences: Preferences;
  onSave: (request: Triage) => void;
}

export function BotFlowSimulator({ message, onChange, preferences, onSave }: SimulatorProps) {
  const draft = triage(message, preferences);
  const tooLong = message.length > messageLimit;
  const hint = tooLong
    ? 'Shorten the message to ' + messageLimit + ' characters or fewer.'
    : 'Enter a message or choose an example to preview the request.';
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <section className="min-w-0 space-y-5 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <MessageCircle size={19} aria-hidden="true" className="text-sky-400" /> Incoming message
        </h2>
        <label className="block space-y-2 text-sm text-slate-300">
          <span>Start with an example</span>
          <select className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3"
            value={mockCaseStudies.some(sample => sample.exampleMessage === message) ? message : ''}
            onChange={event => onChange(event.target.value)}>
            <option value="">Custom message</option>
            {mockCaseStudies.map(sample => <option key={sample.id} value={sample.exampleMessage}>{sample.title}</option>)}
          </select>
        </label>
        <div>
          <label htmlFor="message" className="text-sm text-slate-300">Customer message</label>
          <textarea id="message" className="mt-2 block w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 leading-6"
            rows={5} value={message} aria-invalid={tooLong} placeholder="Could I book a consultation for Friday?"
            onChange={event => onChange(event.target.value)} aria-describedby="message-hint" />
          <div className="mt-2 flex items-center justify-between gap-3 text-xs text-slate-400">
            <span id="message-hint" className={tooLong ? 'text-amber-300' : undefined}>
              {tooLong ? hint : 'Fictional details only'}
            </span>
            <span className="tabular-nums">{message.length} / {messageLimit}</span>
          </div>
        </div>
        <button type="button" onClick={() => onChange('')} disabled={!message}
          className="text-sm font-medium text-sky-300 hover:underline disabled:opacity-50">Clear message</button>
      </section>
      <section className="min-w-0 space-y-5 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Inbox size={19} aria-hidden="true" className="text-sky-400" /> Request preview
        </h2>
        <p className="sr-only" role="status">{draft ? draft.type + ', ' + draft.priority + ' priority' : hint}</p>
        {draft ? (
          <>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-slate-400">Request type</dt><dd className="mt-1">{draft.type}</dd></div>
              <div><dt className="text-slate-400">Priority</dt><dd className="mt-1">{draft.priority}</dd></div>
              <div><dt className="text-slate-400">Owner</dt><dd className="mt-1">{draft.assignedTo}</dd></div>
              <div><dt className="text-slate-400">Rule</dt><dd className="mt-1">{draft.classification}</dd></div>
            </dl>
            <div className="space-y-2 rounded-xl bg-slate-800 p-4">
              <h3 className="eyebrow text-sky-300">Suggested reply</h3>
              <p className="text-sm leading-6 text-slate-100">{draft.suggestedReply}</p>
            </div>
          </>
        ) : (
          <p className="text-sm leading-6 text-slate-400">{tooLong ? 'Your full message is still in the editor.' : hint}</p>
        )}
        <button type="button" disabled={!draft} className="primary w-full" onClick={() => draft && onSave(draft)}>
          Add to dashboard <ArrowRight size={17} aria-hidden="true" />
        </button>
        <p className="text-xs leading-5 text-slate-400">The draft stays in this tab. The reply is never sent.</p>
      </section>
    </div>
  );
}
