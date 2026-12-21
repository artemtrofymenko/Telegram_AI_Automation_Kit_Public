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
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Automation flow</h1>
          <p className="max-w-xl text-sm leading-6 text-muted">
            Follow a message from intake to review. The demo runs in your browser and resets on reload.
          </p>
        </div>
        <button
          type="button"
          onClick={onSimulate}
          className="primary"
        >
          Open simulator
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </header>

      <AutomationFlowDiagram />
    </div>
  );
}
