import React from 'react';
import { Check, Play, Plus } from 'lucide-react';
import { PLATFORM_MAP } from '../data/catalog';
import { MediaItem, WatchProgress } from '../types/media';
import { MediaArtwork } from './MediaArtwork';

interface MediaCardProps {
  item: MediaItem;
  onPlay: (item: MediaItem) => void;
  onInspect: (item: MediaItem) => void;
  inWatchlist: boolean;
  onToggleWatchlist: (id: string) => void;
  progress?: WatchProgress;
  rankNumber?: number;
  layout?: 'poster' | 'landscape';
}

export const MediaCard: React.FC<MediaCardProps> = ({
  item,
  onPlay,
  onInspect,
  inWatchlist,
  onToggleWatchlist,
  progress,
  rankNumber,
  layout = 'poster',
}) => {
  const platform = PLATFORM_MAP[item.platform];
  const progressPct =
    progress && progress.duration > 0
      ? Math.min(98, Math.max(4, Math.round((progress.currentTime / progress.duration) * 100)))
      : 0;

  return (
    <article className="group relative flex flex-col">
      {/* Poster / Landscape Frame */}
      <div
        onClick={() => onInspect(item)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onInspect(item);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`Open details for ${item.title}`}
        className={`relative overflow-hidden rounded-xl bg-[#141418] border border-white/[0.08] group-hover:border-white/25 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48] ${
          layout === 'landscape' ? 'aspect-video' : 'aspect-[3/4]'
        }`}
      >
        <div className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.04]">
          <MediaArtwork item={item} variant={layout === 'landscape' ? 'backdrop' : 'poster'} />
        </div>

        {/* Subtle bottom gradient for action clarity */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-60 group-hover:opacity-90 transition-opacity pointer-events-none" />

        {/* Platform Monogram Marker (clean square monogram, no pill) */}
        <div
          className="absolute top-2.5 left-2.5 w-6 h-6 rounded flex items-center justify-center text-[11px] font-display font-bold shadow-sm"
          style={{
            backgroundColor: platform.accent,
            color: item.platform === 'Apple TV+' ? '#0A0A0C' : '#FFFFFF',
          }}
          title={item.platform}
        >
          {platform.monogram}
        </div>

        {/* Optional Top 10 rank numeral */}
        {rankNumber !== undefined && (
          <div className="absolute top-2 right-2.5 font-display font-extrabold text-2xl leading-none text-white/90 drop-shadow">
            {rankNumber}
          </div>
        )}

        {/* Quick Play & Watchlist hover controls */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPlay(item);
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-md bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            aria-label={`Play ${item.title}`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Play</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist(item.id);
            }}
            className="min-h-[38px] min-w-[38px] rounded-md bg-black/70 hover:bg-black/90 border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={inWatchlist ? `Remove ${item.title} from My List` : `Add ${item.title} to My List`}
          >
            {inWatchlist ? <Check className="w-4 h-4 text-[#E11D48]" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>

        {/* Continue Watching progress bar */}
        {progressPct > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div
              className="h-full bg-[#E11D48]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Unboxed Clean Card Metadata */}
      <div className="pt-2.5 px-0.5">
        <h3 className="text-sm font-semibold text-white truncate group-hover:text-zinc-200 transition-colors">
          {item.title}
        </h3>
        <div className="mt-0.5 flex items-center gap-1.5 text-xs text-zinc-400 truncate">
          <span className="font-mono-num">{item.year}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{item.genres[0]}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num text-amber-400/90">★ {item.rating.toFixed(1)}</span>
        </div>
      </div>
    </article>
  );
};
