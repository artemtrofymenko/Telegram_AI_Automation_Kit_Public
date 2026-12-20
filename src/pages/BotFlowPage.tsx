import { BotFlowSimulator, type SimulatorProps } from '../components/simulator/BotFlowSimulator';

export function BotFlowPage(props: SimulatorProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="page-title">Simulator</h1>
        <p className="text-sm leading-6 text-slate-400">
          Try a fictional message in English. Local rules update the preview as you type. Nothing goes to Telegram or an AI service.
        </p>
      </header>
      <BotFlowSimulator {...props} />
    </div>
  );
}
