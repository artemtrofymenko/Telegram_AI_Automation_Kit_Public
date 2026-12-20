import { ArrowRight, Calendar, Headphones, Package, TrendingUp, Users, Zap, type LucideIcon } from 'lucide-react';
import { mockCaseStudies } from '../data/mockData';

const icons: Record<string, LucideIcon> = { TrendingUp, Package, Headphones, Calendar, Users, Zap };

interface PortfolioPageProps {
  onTryMessage: (message: string) => void;
}

export function PortfolioPage({ onTryMessage }: PortfolioPageProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">Use cases</h1>
        <p className="max-w-2xl text-sm leading-6 text-slate-400">
          Choose a sample message to edit in the simulator. No form is connected to a live bot.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {mockCaseStudies.map(({ id, title, icon, exampleMessage }) => {
          const Icon = icons[icon] ?? Zap;

          return (
            <article key={id} className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="flex items-center gap-3 font-semibold text-slate-50">
                <Icon size={20} aria-hidden="true" className="shrink-0 text-sky-400" />
                {title}
              </h2>
              <blockquote className="rounded-xl rounded-bl-sm bg-slate-800 px-4 py-3 text-sm leading-6 text-slate-200">
                {exampleMessage}
              </blockquote>
              <button
                type="button"
                onClick={() => onTryMessage(exampleMessage)}
                className="mt-auto inline-flex min-h-11 items-center gap-2 self-start rounded-md text-sm font-medium text-sky-300 hover:text-sky-100 focus-visible:outline-sky-400"
              >
                Try this message<span className="sr-only"> for {title}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
