import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Search, X } from 'lucide-react';
import { CATALOG, PLATFORM_MAP } from '../data/catalog';
import { MediaItem } from '../types/media';
import { MediaArtwork } from './MediaArtwork';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onInspect: (item: MediaItem) => void;
  onPlay: (item: MediaItem) => void;
  recentSearches: string[];
  onRecordSearch: (q: string) => void;
}

const QUICK_TOPICS = ['Sci-Fi', 'Bollywood', 'Anime', 'K-Drama', 'South Dubbed', 'Netflix', 'Prime Video', 'JioCinema', 'Max'];

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
  isOpen,
  onClose,
  onInspect,
  onPlay,
  recentSearches,
  onRecordSearch,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATALOG.slice(0, 8);
    return CATALOG.filter((item) => {
      const haystack = [
        item.title,
        item.platform,
        item.region,
        item.director,
        ...item.genres,
        ...item.languages,
        ...item.cast,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query]);

  if (!isOpen) return null;

  const handleSelectItem = (item: MediaItem, mode: 'play' | 'inspect') => {
    if (query.trim()) onRecordSearch(query.trim());
    onClose();
    if (mode === 'play') onPlay(item);
    else onInspect(item);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center pt-6 sm:pt-14 px-4 pb-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Global catalog search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#111115] border border-white/12 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-white/[0.08]">
          <Search className="w-5 h-5 text-zinc-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, web series, anime, Netflix, Prime, Hindi dubbed..."
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder:text-zinc-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1.5 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-zinc-200 cursor-pointer shrink-0"
          >
            Esc
          </button>
        </div>

        {/* Quick Topic & Recent Search Filters */}
        <div className="px-4 sm:px-5 py-3 border-b border-white/[0.06] space-y-2.5">
          {recentSearches.length > 0 && !query && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-500">Recent:</span>
              {recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="px-2.5 py-1 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-xs text-zinc-300 cursor-pointer transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setQuery(topic)}
                className="px-2.5 py-1 rounded-md bg-[#18181F] hover:bg-[#22222B] border border-white/[0.06] text-xs text-zinc-300 cursor-pointer transition-colors"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto divide-y divide-white/[0.05]">
          {results.length === 0 ? (
            <div className="py-12 px-6 text-center">
              <p className="text-sm text-zinc-300 font-medium">No titles matched "{query}"</p>
              <p className="text-xs text-zinc-500 mt-1">
                Try searching by platform (Netflix, Hotstar, Crunchyroll), language, or genre.
              </p>
            </div>
          ) : (
            results.map((item) => {
              const plat = PLATFORM_MAP[item.platform];
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectItem(item, 'inspect')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSelectItem(item, 'inspect');
                  }}
                  className="p-3.5 sm:px-5 flex items-center justify-between gap-4 hover:bg-white/[0.04] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-16 rounded-lg overflow-hidden bg-[#18181F] border border-white/10 shrink-0">
                      <MediaArtwork item={item} variant="poster" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-white truncate">
                        {item.title}
                      </h4>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">
                        {plat.name} · {item.year} · {item.genres.join(' / ')} · ★ {item.rating.toFixed(1)}
                      </p>
                      <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                        Audio: {item.languages.join(', ')}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectItem(item, 'play');
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
