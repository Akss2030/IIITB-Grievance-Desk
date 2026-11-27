import type { PortalView } from '../types';

interface TopBarProps {
  activeView: PortalView;
  onNavigate: (view: PortalView) => void;
  onScrollToCharter: () => void;
}

export function TopBar({ activeView, onNavigate, onScrollToCharter }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-[#FBF9F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="cursor-pointer whitespace-nowrap shrink-0 font-display text-lg font-semibold tracking-tight text-stone-900 transition-colors hover:text-[#1E3A8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
        >
          IIIT Bhopal Student Council
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 text-sm font-medium text-stone-600 md:flex"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
              activeView === 'home'
                ? 'border-[#1E3A8A] text-stone-900'
                : 'border-transparent hover:border-stone-300 hover:text-stone-900'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('student')}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
              activeView === 'student'
                ? 'border-[#1E3A8A] text-stone-900'
                : 'border-transparent hover:border-stone-300 hover:text-stone-900'
            }`}
          >
            Student Desk
          </button>
          <button
            type="button"
            onClick={() => onNavigate('council')}
            className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
              activeView === 'council'
                ? 'border-[#1E3A8A] text-stone-900'
                : 'border-transparent hover:border-stone-300 hover:text-stone-900'
            }`}
          >
            Council Portal
          </button>
          <button
            type="button"
            onClick={onScrollToCharter}
            className="cursor-pointer whitespace-nowrap shrink-0 border-b-2 border-transparent py-1 transition-colors hover:border-stone-300 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            Privacy Charter
          </button>
        </nav>

        <div className="flex shrink-0 items-center">
          {activeView === 'student' ? (
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
            >
              Back to Home
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('student')}
              className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172D6E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
            >
              Submit Report
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
