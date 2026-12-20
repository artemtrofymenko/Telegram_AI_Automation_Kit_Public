import { ArrowRight, Check } from 'lucide-react';
import { mockPackages } from '../data/mockData';

interface PackagesPageProps {
  onTryMessage: (message: string) => void;
}

export function PackagesPage({ onTryMessage }: PackagesPageProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Sample packages</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted">
          These example prices and timelines are for testing customer inquiries.
          Choose a package to open a pricing question in the simulator. No form is connected to a sales team.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        {mockPackages.map((pkg) => (
          <article key={pkg.id} className="flex flex-col gap-4 rounded-xl border border-line bg-panel p-5">
            <h2 className="text-lg font-semibold text-ink">{pkg.name}</h2>
            <p className="flex flex-wrap items-baseline gap-2 text-sm text-muted">
              {pkg.startingAt && 'From'}
              <span className="text-3xl font-semibold tracking-tight text-ink">${pkg.price}</span>
              USD
            </p>
            <p className="text-sm leading-6 text-copy">{pkg.description}</p>
            <ul className="space-y-2 border-t border-line pt-4 text-sm leading-5 text-copy">
              {pkg.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-accent" />
                  {feature}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => onTryMessage(`What does the ${pkg.name} package include and how much does it cost?`)}
              className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-tint px-3 py-2 text-sm font-medium text-accent hover:bg-subtle"
            >
              Try a pricing question<span className="sr-only"> for {pkg.name}</span>
              <ArrowRight size={16} aria-hidden="true" className="shrink-0" />
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
