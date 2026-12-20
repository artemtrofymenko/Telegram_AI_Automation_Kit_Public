import { ArrowRight, ShieldCheck } from 'lucide-react';
import { defaultPreferences, type Preferences } from '../core/triage';

interface SettingsPageProps {
  preferences: Preferences;
  onChange: (value: Preferences) => void;
  onSimulate: () => void;
}

const controls = [
  { key: 'routeToTeam', label: 'Route by request type',
    hint: 'Send billing problems to Billing and appointments to Scheduling in the demo. Turn off to leave all new requests unassigned.' },
  { key: 'flagUrgent', label: 'Detect priority',
    hint: 'Flag urgent messages and duplicate charges as High. Mark “no rush” as Low. Turn off for Medium priority on all new requests.' },
] as const;

export function SettingsPage({ preferences, onChange, onSimulate }: SettingsPageProps) {
  return (
    <div className="max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="page-title">Settings</h1>
        <p className="text-sm leading-6 text-muted">Changes apply immediately to new simulations in this tab. Existing requests stay as they are.</p>
      </header>
      <div className="divide-y divide-line rounded-xl border border-line bg-panel">
        {controls.map(({ key, label, hint }) => (
          <label key={key} className="flex cursor-pointer items-start gap-4 p-5">
            <input type="checkbox" className="mt-1 h-5 w-5 shrink-0 accent-action"
              checked={preferences[key]} onChange={e => onChange({ ...preferences, [key]: e.target.checked })} />
            <span className="space-y-1">
              <span className="block font-medium">{label}</span>
              <span className="block text-sm leading-6 text-muted">{hint}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" className="primary" onClick={onSimulate}>Open simulator <ArrowRight size={16} aria-hidden="true" /></button>
        <button type="button" className="secondary" onClick={() => onChange(defaultPreferences)}>Restore defaults</button>
      </div>
      <aside className="flex gap-3 rounded-xl border border-line p-5 text-sm leading-6 text-muted">
        <ShieldCheck className="mt-0.5 shrink-0 text-accent" size={20} aria-hidden="true" />
        <div><h2 className="mb-1 font-semibold text-ink">Demo settings only</h2>
          No bot or AI service is connected. Keep credentials on a backend and use only fictional messages here.
          These settings reset when you reload the page.</div>
      </aside>
    </div>
  );
}
