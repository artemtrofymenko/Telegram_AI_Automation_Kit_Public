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
      <section className="min-w-0 space-y-5 rounded-xl border border-line bg-panel p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <MessageCircle size={19} aria-hidden="true" className="text-accent" /> Incoming message
        </h2>
        <label className="block space-y-2 text-sm text-copy">
          <span>Start with an example</span>
          <select className="w-full rounded-lg border border-control bg-canvas p-3"
            value={mockCaseStudies.some(sample => sample.exampleMessage === message) ? message : ''}
            onChange={event => onChange(event.target.value)}>
            <option value="">Custom message</option>
            {mockCaseStudies.map(sample => <option key={sample.id} value={sample.exampleMessage}>{sample.title}</option>)}
          </select>
        </label>
        <div>
          <label htmlFor="message" className="text-sm text-copy">Customer message</label>
          <textarea id="message" className="mt-2 block w-full resize-y rounded-xl border border-control bg-canvas px-4 py-3 leading-6"
            rows={5} value={message} aria-invalid={tooLong} placeholder="Could I book a consultation for Friday?"
            onChange={event => onChange(event.target.value)} aria-describedby="message-hint" />
          <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted">
            <span id="message-hint" className={tooLong ? 'text-warning' : undefined}>
              {tooLong ? hint : 'Fictional details only'}
            </span>
            <span className="tabular-nums">{message.length} / {messageLimit}</span>
          </div>
        </div>
        <button type="button" onClick={() => onChange('')} disabled={!message}
          className="text-sm font-medium text-accent hover:underline disabled:opacity-50">Clear message</button>
      </section>
      <section className="min-w-0 space-y-5 rounded-xl border border-line bg-panel p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Inbox size={19} aria-hidden="true" className="text-accent" /> Request preview
        </h2>
        <p className="sr-only" role="status">{draft ? draft.type + ', ' + draft.priority + ' priority' : hint}</p>
        {draft ? (
          <>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-muted">Request type</dt><dd className="mt-1">{draft.type}</dd></div>
              <div><dt className="text-muted">Priority</dt><dd className="mt-1">{draft.priority}</dd></div>
              <div><dt className="text-muted">Owner</dt><dd className="mt-1">{draft.assignedTo}</dd></div>
              <div><dt className="text-muted">Rule</dt><dd className="mt-1">{draft.classification}</dd></div>
            </dl>
            <div className="space-y-2 rounded-xl bg-subtle p-4">
              <h3 className="eyebrow text-accent">Suggested reply</h3>
              <p className="text-sm leading-6 text-ink">{draft.suggestedReply}</p>
            </div>
          </>
        ) : (
          <p className="text-sm leading-6 text-muted">{tooLong ? 'Your full message is still in the editor.' : hint}</p>
        )}
        <button type="button" disabled={!draft} className="primary w-full" onClick={() => draft && onSave(draft)}>
          Add to dashboard <ArrowRight size={17} aria-hidden="true" />
        </button>
        <p className="text-xs leading-5 text-muted">The draft stays in this tab. The reply is never sent.</p>
      </section>
    </div>
  );
}
