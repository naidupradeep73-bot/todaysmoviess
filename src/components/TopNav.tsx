import React from 'react';
import { Search } from 'lucide-react';
import { NavSection } from '../types/media';

interface TopNavProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  onOpenSearch: () => void;
  watchlistCount: number;
}

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'movies', label: 'Movies' },
  { id: 'series', label: 'Web Series' },
  { id: 'live', label: 'Live & Anime' },
  { id: 'mylist', label: 'My List' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeSection,
  onSelectSection,
  onOpenSearch,
  watchlistCount,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#0A0A0C]/90 backdrop-blur-md border-b border-white/[0.07]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-14 md:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectSection('home')}
          className="font-display text-xl font-extrabold tracking-tight text-white hover:text-white/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E11D48]"
        >
          todaysmovie
        </button>

        {/* Zone 2: Clean single-line nav links (desktop) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E11D48] ${
                  isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'mylist' && watchlistCount > 0 && (
                  <span className="ml-1.5 font-mono-num text-xs text-zinc-400">
                    ({watchlistCount})
                  </span>
                )}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#E11D48]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-sm font-medium text-white flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
            aria-label="Search catalog"
          >
            <Search className="w-4 h-4 text-zinc-300" />
            <span>Search</span>
            <kbd className="hidden lg:inline-block ml-1 text-[11px] font-mono-num text-zinc-400">
              /
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
};
