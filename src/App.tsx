import { useRef, useState } from 'react';
import { Sidebar, type Page } from './components/layout/Sidebar';
import { ThemeSelector } from './components/layout/ThemeSelector';
import { ToastContainer } from './components/layout/ToastContainer';
import { useRequests } from './hooks/useRequests';
import { useToast } from './hooks/useToast';
import { defaultPreferences, type Triage } from './core/triage';
import { exampleMessage } from './data/mockData';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { BotFlowPage } from './pages/BotFlowPage';
import { AutomationPage } from './pages/AutomationPage';
import { SettingsPage } from './pages/SettingsPage';
import { PackagesPage } from './pages/PackagesPage';
import { LogsPage } from './pages/LogsPage';
import { PortfolioPage } from './pages/PortfolioPage';

function App() {
  const [page, setPage] = useState<Page>('landing');
  const [message, setMessage] = useState(exampleMessage('billing'));
  const [preferences, setPreferences] = useState(defaultPreferences);
  const { requests, logs, createRequest, updateRequestStatus, updateRequestNotes } = useRequests();
  const { notice, dismiss, success } = useToast();
  const main = useRef<HTMLElement>(null);

  function navigate(next: Page) {
    setPage(next);
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }

  function tryMessage(sample: string) {
    setMessage(sample);
    navigate('bot-flow');
  }

  function simulate() {
    navigate('bot-flow');
  }

  function save(draft: Triage) {
    createRequest(draft);
    setMessage('');
    navigate('dashboard');
    success('Request added to this tab. Open it to review the reply.');
  }

  function view() {
    switch (page) {
      case 'landing':
        return <LandingPage onTryMessage={tryMessage} onDashboard={() => navigate('dashboard')} preferences={preferences} />;
      case 'dashboard':
        return <DashboardPage requests={requests} onUpdateStatus={updateRequestStatus}
          onUpdateNotes={updateRequestNotes} onNotification={success} onSimulate={simulate} />;
      case 'bot-flow':
        return <BotFlowPage message={message} onChange={setMessage} preferences={preferences} onSave={save} />;
      case 'logs':
        return <LogsPage logs={logs} />;
      case 'automation':
        return <AutomationPage onSimulate={simulate} />;
      case 'settings':
        return <SettingsPage preferences={preferences} onChange={setPreferences} onSimulate={simulate} />;
      case 'packages':
        return <PackagesPage onTryMessage={tryMessage} />;
      case 'portfolio':
        return <PortfolioPage onTryMessage={tryMessage} />;
    }
  }

  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      <Sidebar currentPage={page} onNavigate={navigate} newCount={requests.filter(r => r.status === 'New').length} />
      <main ref={main} tabIndex={-1} className="min-w-0 flex-1 outline-none">
        <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-7 xl:px-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-line py-3 sm:mb-8 sm:py-4">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5 text-xs font-medium text-accent sm:gap-2 sm:text-sm">
                <span className="h-2 w-2 rounded-full bg-accent" />Local demo
              </span>
              <span className="hidden border-l border-line pl-3 text-xs text-muted sm:inline">Reload to reset this tab</span>
            </div>
            <ThemeSelector />
          </div>
          {view()}
        </div>
      </main>
      <ToastContainer message={notice?.message} onDismiss={dismiss} />
    </div>
  );
}

export default App;
