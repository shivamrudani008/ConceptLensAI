import React, { useState } from 'react';
import {
  Activity,
  Bookmark,
  Bot,
  Calculator,
  Compass,
  LayoutDashboard,
  Menu,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';

export type NavSection =
  | 'explore'
  | 'dashboard'
  | 'formula-lab'
  | 'assistant'
  | 'assessments'
  | 'analytics'
  | 'saved'
  | 'profile';

interface NavbarProps {
  activeSection: NavSection;
  savedCount: number;
  onNavigate: (section: NavSection) => void;
}

const PRIMARY_LINKS: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'assistant', label: 'Assistant', icon: Bot },
  { id: 'assessments', label: 'Assess', icon: ShieldCheck },
  { id: 'analytics', label: 'Analytics', icon: Activity },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
];

const DRAWER_LINKS: Array<{ id: NavSection; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'explore', label: 'Explore Concepts', desc: 'Home & all 13 interactive labs', icon: Compass },
  { id: 'dashboard', label: 'Dashboard', desc: 'Progress overview & next steps', icon: LayoutDashboard },
  { id: 'formula-lab', label: 'Formula & Graph Lab', desc: 'Deterministic math curves', icon: Calculator },
  { id: 'assistant', label: 'AI Assistant', desc: 'Direct, Guided & Challenge modes', icon: Bot },
  { id: 'assessments', label: 'Independent Assessment', desc: 'Closed-book transfer testing', icon: ShieldCheck },
  { id: 'analytics', label: 'Learning Analytics', desc: 'Completion-Learning Gap & charts', icon: Activity },
  { id: 'saved', label: 'Saved Concepts', desc: 'Bookmarked labs & AI guides', icon: Bookmark },
  { id: 'profile', label: 'Profile & Settings', desc: 'Guest mode, defaults & storage', icon: Settings },
];

export const Navbar: React.FC<NavbarProps> = ({ activeSection, savedCount, onNavigate }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (section: NavSection) => {
    setMenuOpen(false);
    onNavigate(section);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070B14]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Left: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('explore')}
          className="flex shrink-0 items-center gap-2 text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-sky-400/35 bg-[#0E1525] shadow-[0_0_20px_rgba(56,189,248,0.24)]">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-sky-400"
            >
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
              <circle cx="11" cy="11" r="3" stroke="#818CF8" strokeWidth="2" />
              <path
                d="M16.5 16.5L21 21"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[13.5px] sm:text-[15px] font-extrabold tracking-tight text-slate-100 whitespace-nowrap">
              ConceptLens <span className="text-sky-400">AI</span>
            </span>
            <span className="hidden md:block text-[10.5px] font-medium text-slate-400 whitespace-nowrap">
              Learn Beyond the Answer
            </span>
          </span>
        </button>

        {/* Center: Desktop primary links (single horizontal line, <=5 links) */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {PRIMARY_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                data-testid={`nav-${item.id}`}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  isActive
                    ? 'border border-sky-400/45 bg-sky-400/15 text-sky-200'
                    : 'border border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Quick icons + Full Platform Menu Drawer Trigger */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleNavClick('saved')}
            data-testid="nav-saved"
            aria-label="Saved concepts"
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 text-[12px] font-semibold whitespace-nowrap transition-colors ${
              activeSection === 'saved'
                ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-800 bg-[#0E1525] text-slate-300 hover:border-slate-600 hover:text-slate-100'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Saved</span>
            {savedCount > 0 && (
              <span className="font-mono text-[11px] text-emerald-300 tabular-nums">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('formula-lab')}
            data-testid="nav-formula-lab"
            aria-label="Formula and Graph Lab"
            className={`hidden sm:inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-semibold whitespace-nowrap transition-colors ${
              activeSection === 'formula-lab'
                ? 'border-sky-400/45 bg-sky-400/15 text-sky-200'
                : 'border-slate-800 bg-[#0E1525] text-slate-300 hover:border-slate-600 hover:text-slate-100'
            }`}
          >
            <Calculator className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Formula Lab</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('profile')}
            data-testid="nav-profile"
            aria-label="Profile and Settings"
            className={`hidden lg:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors ${
              activeSection === 'profile'
                ? 'border-sky-400/45 bg-sky-400/15 text-sky-200'
                : 'border-slate-800 bg-[#0E1525] text-slate-300 hover:border-slate-600 hover:text-slate-100'
            }`}
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            data-testid="nav-menu-toggle"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 lg:hidden shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#0E1525] text-slate-200 hover:border-sky-400/50"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Navigation Drawer with all destinations */}
      {menuOpen && (
        <div
          data-testid="mobile-nav-drawer"
          className="border-t border-slate-800 bg-[#070B14] px-3 py-3 lg:hidden"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-1.5 sm:grid-cols-2">
            {DRAWER_LINKS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-sky-400/45 bg-sky-400/12 text-sky-100'
                      : 'border-slate-800/80 bg-[#0E1525] text-slate-200 hover:border-slate-600'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold truncate">{item.label}</div>
                    <div className="text-[11px] text-slate-400 truncate">{item.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
