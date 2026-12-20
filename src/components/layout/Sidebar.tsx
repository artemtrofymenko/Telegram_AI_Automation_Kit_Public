import { useRef, useState } from 'react';
import { Activity, ArrowUpRight, Boxes, ChevronDown, FileText, Home, Inbox, MessageCircle, Settings2, Workflow, Send } from 'lucide-react';

const sections = [
  { title: 'Workspace', pages: [
    { id: 'landing', label: 'Overview', icon: Home },
    { id: 'bot-flow', label: 'Simulator', icon: MessageCircle },
    { id: 'dashboard', label: 'Dashboard', icon: Inbox },
    { id: 'logs', label: 'Activity log', icon: Activity },
  ] },
  { title: 'Explore', pages: [
    { id: 'automation', label: 'Automation flow', icon: Workflow },
    { id: 'portfolio', label: 'Use cases', icon: FileText },
    { id: 'packages', label: 'Sample packages', icon: Boxes },
    { id: 'settings', label: 'Settings', icon: Settings2 },
  ] },
] as const;

export type Page = typeof sections[number]['pages'][number]['id'];

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  newCount: number;
}

export function Sidebar({ currentPage, onNavigate, newCount }: SidebarProps) {
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <aside className="shrink-0 border-b border-slate-800 bg-slate-900 lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:overflow-y-auto lg:border-b-0 lg:border-r"
      onKeyDown={event => {
        if (event.key === 'Escape' && expanded) {
          setExpanded(false);
          toggle.current?.focus();
        }
      }}
    >
      <div className="flex items-center justify-between gap-2 p-4 lg:px-5 lg:py-7">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sky-400 text-slate-950">
            <Send size={19} aria-hidden="true" />
          </span>
          <div className="text-sm font-bold leading-tight tracking-tight">Telegram AI<br />Automation Kit</div>
        </div>
        <button ref={toggle} type="button" className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm text-slate-200 lg:hidden"
          aria-expanded={expanded} aria-controls="sections" onClick={() => setExpanded(!expanded)}>
          Menu <ChevronDown size={16} aria-hidden="true" className={expanded ? 'rotate-180' : ''} />
        </button>
      </div>
      <nav id="sections" className={(expanded ? 'block' : 'hidden') + ' space-y-7 px-3 pb-5 lg:block lg:pt-4'} aria-label="Main">
        {sections.map(section => (
          <section key={section.title}>
            <h2 className="eyebrow mb-2 px-3 text-slate-400">{section.title}</h2>
            <ul className="space-y-1">
              {section.pages.map(({ id, label, icon: Icon }) => (
                <li key={id}>
                  <button type="button" aria-current={currentPage === id ? 'page' : undefined}
                    className={'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium ' +
                      (currentPage === id ? 'bg-sky-400/10 text-sky-300' : 'text-slate-300 hover:bg-slate-800 hover:text-white')}
                    onClick={() => { setExpanded(false); onNavigate(id); }}>
                    <Icon size={17} aria-hidden="true" />{label}
                    {id === 'dashboard' && newCount > 0 && (
                      <span className="ml-auto rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-200">
                        {newCount}<span className="sr-only"> new requests</span>
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <a className="flex items-center gap-2 border-t border-slate-800 px-3 pt-5 text-sm text-slate-400 hover:text-white"
          href="https://github.com/artemtrofymenko/Telegram_AI_Automation_Kit_Public" target="_blank" rel="noreferrer">
          Source on GitHub <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </nav>
    </aside>
  );
}
