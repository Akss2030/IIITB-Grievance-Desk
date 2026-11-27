import { useState } from 'react';
import { CouncilPortal } from './components/CouncilPortal';
import { LandingPortal } from './components/LandingPortal';
import { StudentReportForm } from './components/StudentReportForm';
import { TopBar } from './components/TopBar';
import type { CouncilAuthSession, PortalView } from './types';

export default function App() {
  const [activeView, setActiveView] = useState<PortalView>('home');
  const [councilSession, setCouncilSession] = useState<CouncilAuthSession | null>(null);

  function handleNavigate(view: PortalView) {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleScrollToCharter() {
    if (activeView !== 'home') {
      setActiveView('home');
      setTimeout(() => {
        document.getElementById('charter')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById('charter')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF9F5] text-stone-900">
      <TopBar
        activeView={activeView}
        onNavigate={handleNavigate}
        onScrollToCharter={handleScrollToCharter}
      />

      <div className="flex-1">
        {activeView === 'home' && <LandingPortal onSelectRole={handleNavigate} />}
        {activeView === 'student' && (
          <StudentReportForm onBackHome={() => handleNavigate('home')} />
        )}
        {activeView === 'council' && (
          <CouncilPortal
            session={councilSession}
            onSessionChange={setCouncilSession}
            onBackHome={() => handleNavigate('home')}
          />
        )}
      </div>

      <footer className="border-t border-stone-200 bg-[#F3EFE8]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-6 text-xs text-stone-600 sm:flex-row sm:items-center">
          <div>
            <span className="font-semibold text-stone-800">IIIT Bhopal Student Council</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Welfare &amp; Grievance Cell</span>
          </div>
          <div>
            <span>Project by Akss Sachin Singh</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">26U020003</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono">FOCP (CSE-1003)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
