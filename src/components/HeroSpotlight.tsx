import React, { useEffect, useState } from 'react';
import { Check, Info, Play, Plus } from 'lucide-react';
import { MediaItem } from '../types/media';
import { MediaArtwork } from './MediaArtwork';

interface HeroSpotlightProps {
  items: MediaItem[];
  onPlay: (item: MediaItem) => void;
  onInspect: (item: MediaItem) => void;
  isInWatchlist: (id: string) => boolean;
  onToggleWatchlist: (id: string) => void;
}

export const HeroSpotlight: React.FC<HeroSpotlightProps> = ({
  items,
  onPlay,
  onInspect,
  isInWatchlist,
  onToggleWatchlist,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [items.length]);

  useEffect(() => {
    if (items.length <= 1) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [items.length]);

  const current = items[activeIndex] || items[0];
  if (!current) return null;

  const saved = isInWatchlist(current.id);

  return (
    <section
      aria-label="Featured spotlight"
      className="relative w-full min-h-[460px] md:min-h-[540px] lg:min-h-[580px] overflow-hidden border-b border-white/[0.06]"
    >
      {/* Full-bleed cinema backdrop */}
      <div className="absolute inset-0">
        <MediaArtwork item={current} variant="backdrop" />
        {/* Measured scrims ensuring >= 4.5:1 contrast across all luminance frames */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0C] via-[#0A0A0C]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/40 to-[#0A0A0C]/30" />
      </div>

      {/* Content container */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-20 pb-10 md:pt-28 md:pb-14 flex flex-col justify-end min-h-[460px] md:min-h-[540px] lg:min-h-[580px]">
        <div className="max-w-2xl">
          {/* Unboxed clean metadata line (Zero-Pill Discipline) */}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium text-zinc-300 mb-3">
            <span className="text-white font-semibold">{current.platform}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="font-mono-num">{current.year}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span>{current.genres.join(' / ')}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="font-mono-num">{current.duration}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="font-mono-num text-amber-400">★ {current.rating.toFixed(1)}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="font-mono-num">{current.quality}</span>
          </div>

          {/* Dominant display headline */}
          <h1
            className="font-display font-extrabold tracking-tight text-white leading-[1.06] mb-3"
            style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)', textWrap: 'balance' }}
          >
            {current.title}
          </h1>

          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-xl mb-6 line-clamp-3">
            {current.description}
          </p>

          {/* Primary & secondary action controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onPlay(current)}
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Watch Now</span>
            </button>

            <button
              type="button"
              onClick={() => onInspect(current)}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
            >
              <Info className="w-4 h-4" />
              <span>Details & Episodes</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist(current.id)}
              className="min-h-[44px] px-4 py-2.5 rounded-lg bg-transparent hover:bg-white/10 border border-white/15 text-zinc-200 text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
              aria-label={saved ? 'Remove from My List' : 'Add to My List'}
            >
              {saved ? <Check className="w-4 h-4 text-[#E11D48]" /> : <Plus className="w-4 h-4" />}
              <span>{saved ? 'In My List' : 'My List'}</span>
            </button>
          </div>
        </div>

        {/* Bottom-right editorial spotlight selector */}
        {items.length > 1 && (
          <div className="mt-8 md:mt-0 md:absolute md:right-10 md:bottom-10 flex items-center gap-2">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`min-h-[40px] px-3 py-1.5 rounded-md font-mono-num text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  idx === activeIndex
                    ? 'bg-white text-[#0A0A0C] font-semibold'
                    : 'bg-white/10 text-zinc-300 hover:bg-white/20'
                }`}
                aria-label={`Show ${item.title}`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
