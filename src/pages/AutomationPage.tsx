import { ArrowRight } from 'lucide-react';
import { AutomationFlowDiagram } from '../components/automation/AutomationFlowDiagram';

interface AutomationPageProps {
  onSimulate: () => void;
}

export function AutomationPage({ onSimulate }: AutomationPageProps) {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">Automation flow</h1>
          <p className="max-w-xl text-sm leading-6 text-slate-400">
            Follow a message from intake to review. The demo runs in your browser and resets on reload.
          </p>
        </div>
        <button
          type="button"
          onClick={onSimulate}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-sky-300 focus-visible:outline-sky-400"
        >
          Open simulator
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </header>

      <AutomationFlowDiagram />
    </div>
  );
}
