import { useState } from 'react';
import { ArrowDown, ArrowRight, Inbox, Send, ShieldCheck } from 'lucide-react';
import { triage, type Preferences } from '../core/triage';
import { exampleMessage } from '../data/mockData';

interface LandingPageProps {
  onTryMessage: (message: string) => void;
  onDashboard: () => void;
  preferences: Preferences;
}

const examples = [
  { title: 'Billing', sample: exampleMessage('billing') },
  { title: 'Booking', sample: exampleMessage('booking') },
  { title: 'Inventory', sample: exampleMessage('inventory') },
];

export function LandingPage({ onTryMessage, onDashboard, preferences }: LandingPageProps) {
  const [selected, setSelected] = useState(examples[0]);
  const message = selected.sample;
  const preview = triage(message, preferences)!;

  return (
    <div className="space-y-8 xl:space-y-12">
      <div className="grid items-center gap-8 xl:grid-cols-[1fr_1.04fr] xl:gap-12 xl:py-8">
        <header className="space-y-5">
          <p className="eyebrow text-accent">Telegram AI Automation Kit</p>
          <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl xl:text-[3.55rem]">
            Turn a message into <span className="text-accent">a tracked request.</span>
          </h1>
          <p className="max-w-xl leading-7 text-copy">
            Try a customer message, see who should handle it, then review the reply in a shared inbox demo.
            Everything runs in this tab.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button type="button" className="primary" onClick={() => onTryMessage(message)}>
              Try this message <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button type="button" className="secondary" onClick={onDashboard}>
              <Inbox size={17} aria-hidden="true" /> Open dashboard
            </button>
          </div>
        </header>

        <section aria-label="Sample message preview" className="min-w-0 overflow-hidden rounded-2xl border border-line bg-panel shadow-sm">
          <div className="flex flex-wrap gap-1 border-b border-line p-3">
            {examples.map(example => (
              <button type="button" key={example.title} aria-pressed={selected === example}
                className="min-h-10 rounded-lg px-3 text-sm font-medium text-muted hover:text-ink aria-pressed:bg-tint aria-pressed:text-accent"
                onClick={() => setSelected(example)}>
                {example.title}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="px-5 py-6 sm:px-7">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-tint text-accent">
                <Send size={17} aria-hidden="true" />
              </span>
              <blockquote className="rounded-2xl rounded-tl-sm bg-tint px-4 py-3 leading-6 text-ink">{message}</blockquote>
            </div>
            <ArrowDown className="my-3 ml-2 text-accent" size={20} aria-hidden="true" />
            <div className="rounded-xl border border-line bg-canvas p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-semibold">{preview.type}</h2>
                <span className={preview.priority === 'High' ? 'text-sm font-medium text-danger' : 'text-sm text-accent'}>{preview.priority} priority</span>
              </div>
              <dl className="grid gap-3 text-sm sm:grid-cols-[1fr_2fr]">
                <div><dt className="text-muted">Owner</dt><dd className="mt-1">{preview.assignedTo}</dd></div>
                <div><dt className="text-muted">Matched rule</dt><dd className="mt-1">{preview.classification}</dd></div>
              </dl>
            </div>
          </div>
        </section>
      </div>
      <section className="flex items-start gap-3 border-t border-line pt-6">
        <ShieldCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" />
        <div className="max-w-3xl space-y-1">
          <h2 className="text-sm font-semibold">Demo limitations</h2>
          <p className="text-sm leading-6 text-muted">
            The simulator uses English keyword rules and reply templates. It never connects to Telegram or an AI provider.
            Use fictional details. Reloading clears all changes.
          </p>
        </div>
      </section>
    </div>
  );
}
