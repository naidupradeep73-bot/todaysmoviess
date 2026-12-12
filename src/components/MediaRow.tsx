import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MediaItem, WatchProgress } from '../types/media';
import { MediaCard } from './MediaCard';

interface MediaRowProps {
  title: string;
  subtitle?: string;
  items: MediaItem[];
  onPlay: (item: MediaItem) => void;
  onInspect: (item: MediaItem) => void;
  isInWatchlist: (id: string) => boolean;
  onToggleWatchlist: (id: string) => void;
  progressMap?: Record<string, WatchProgress>;
  showRanks?: boolean;
  layout?: 'poster' | 'landscape';
}

export const MediaRow: React.FC<MediaRowProps> = ({
  title,
  subtitle,
  items,
  onPlay,
  onInspect,
  isInWatchlist,
  onToggleWatchlist,
  progressMap = {},
  showRanks = false,
  layout = 'poster',
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const scrollByAmount = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.78);
    el.scrollBy({ left: dir * distance, behavior: 'smooth' });
  };

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5">
      <div className="flex items-end justify-between gap-4 mb-3.5">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            className="w-9 h-9 rounded-lg bg-[#141418] hover:bg-[#1C1C24] border border-white/10 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={`Scroll ${title} left`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            className="w-9 h-9 rounded-lg bg-[#141418] hover:bg-[#1C1C24] border border-white/10 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={`Scroll ${title} right`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-3.5 sm:gap-4 overflow-x-auto carousel-scroll pb-2 snap-x snap-mandatory"
      >
        {items.map((item, idx) => (
          <div
            key={item.id}
            className={`snap-start shrink-0 ${
              layout === 'landscape'
                ? 'w-[260px] sm:w-[300px] lg:w-[320px]'
                : 'w-[152px] sm:w-[176px] lg:w-[196px]'
            }`}
          >
            <MediaCard
              item={item}
              onPlay={onPlay}
              onInspect={onInspect}
              inWatchlist={isInWatchlist(item.id)}
              onToggleWatchlist={onToggleWatchlist}
              progress={progressMap[item.id]}
              rankNumber={showRanks ? idx + 1 : undefined}
              layout={layout}
            />
          </div>
        ))}
      </div>
    </section>
  );
};
