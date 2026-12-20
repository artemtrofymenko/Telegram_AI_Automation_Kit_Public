import { Inbox, MessageSquare, Tags, UserCheck } from 'lucide-react';

const steps = [
  {
    icon: MessageSquare,
    title: 'Message intake',
    demo: 'Type a fictional message or edit one of the examples in the simulator.',
    live: 'A backend would receive updates from Telegram and ignore duplicate deliveries.',
  },
  {
    icon: Tags,
    title: 'Triage',
    demo: 'Local rules select a request type, priority and draft reply. No AI service receives the text.',
    live: 'The backend could apply business rules or ask an AI provider to classify the message.',
  },
  {
    icon: Inbox,
    title: 'Request tracking',
    demo: 'Find the request in the dashboard. Status changes appear in the activity log for this tab.',
    live: 'A shared database would keep the request history and a notification service could alert the team.',
  },
  {
    icon: UserCheck,
    title: 'Human review',
    demo: 'Review and copy the suggested reply. The demo never sends it to a customer.',
    live: 'An authorized teammate would approve a reply before the backend sends it through the bot.',
  },
];

export function AutomationFlowDiagram() {
  return (
    <ol className="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900">
      {steps.map(({ icon: Icon, title, demo, live }, index) => (
        <li key={title} className="grid gap-4 p-5 lg:grid-cols-[12rem_1fr] lg:gap-6 lg:p-6">
          <h2 className="flex items-start gap-3 text-sm font-semibold leading-6 text-slate-50">
            <Icon size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-sky-400" />
            {index + 1}. {title}
          </h2>
          <dl className="grid gap-4 text-sm leading-6 md:grid-cols-2 lg:gap-6">
            <div>
              <dt className="mb-1 text-xs font-medium text-sky-300">In this demo</dt>
              <dd className="text-slate-200">{demo}</dd>
            </div>
            <div>
              <dt className="mb-1 text-xs font-medium text-slate-400">For a live bot</dt>
              <dd className="text-slate-400">{live}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ol>
  );
}
