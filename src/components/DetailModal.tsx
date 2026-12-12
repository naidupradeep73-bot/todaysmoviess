import React, { useEffect, useState } from 'react';
import { Check, Download, Play, Plus, Trash2, X } from 'lucide-react';
import { PLATFORM_MAP } from '../data/catalog';
import { Episode, MediaItem, OfflineDownload, WatchProgress } from '../types/media';
import { MediaArtwork } from './MediaArtwork';

interface DetailModalProps {
  item: MediaItem | null;
  onClose: () => void;
  onPlay: (item: MediaItem, episode?: Episode, seasonNumber?: number) => void;
  inWatchlist: boolean;
  onToggleWatchlist: (id: string) => void;
  progress?: WatchProgress;
  offlineDownload?: OfflineDownload;
  onSaveOffline: (id: string, quality: '1080p' | '720p') => void;
  onRemoveOffline: (id: string) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  item,
  onClose,
  onPlay,
  inWatchlist,
  onToggleWatchlist,
  progress,
  offlineDownload,
  onSaveOffline,
  onRemoveOffline,
}) => {
  const [selectedSeasonIdx, setSelectedSeasonIdx] = useState(0);
  const [downloadQuality, setDownloadQuality] = useState<'1080p' | '720p'>('1080p');
  const [downloadPct, setDownloadPct] = useState<number | null>(null);

  useEffect(() => {
    setSelectedSeasonIdx(0);
    setDownloadPct(null);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const platform = PLATFORM_MAP[item.platform];
  const seasons = item.seasons || [];
  const currentSeason = seasons[selectedSeasonIdx];

  const handleStartOfflineDownload = () => {
    if (offlineDownload || downloadPct !== null) return;
    setDownloadPct(10);
    let pct = 10;
    const timer = window.setInterval(() => {
      pct += 25;
      if (pct >= 100) {
        window.clearInterval(timer);
        setDownloadPct(null);
        onSaveOffline(item.id, downloadQuality);
      } else {
        setDownloadPct(pct);
      }
    }, 180);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} details`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#111115] border border-white/10 rounded-t-2xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Backdrop Header */}
        <div className="relative h-60 sm:h-80 w-full shrink-0 overflow-hidden">
          <MediaArtwork item={item} variant="backdrop" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111115] via-[#111115]/50 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close details"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-5 left-5 right-5 sm:left-8 sm:right-8">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300 mb-2">
              <span
                className="px-2 py-0.5 rounded font-display font-bold text-[11px]"
                style={{
                  backgroundColor: platform.accent,
                  color: item.platform === 'Apple TV+' ? '#0A0A0C' : '#FFFFFF',
                }}
              >
                {item.platform}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{item.year}</span>
              <span aria-hidden="true">·</span>
              <span>{item.maturity}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{item.duration}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num text-amber-400">★ {item.rating.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{item.quality}</span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {item.title}
            </h2>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 sm:p-8 overflow-y-auto space-y-6">
          {/* Primary Action Row */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const firstEp = currentSeason?.episodes[0];
                onPlay(item, firstEp, currentSeason?.number);
              }}
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{progress && progress.currentTime > 15 ? 'Resume Playback' : 'Watch Now'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist(item.id)}
              className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#1A1A20] hover:bg-[#23232B] border border-white/10 text-sm font-medium text-white flex items-center gap-2 transition-colors cursor-pointer"
            >
              {inWatchlist ? <Check className="w-4 h-4 text-[#E11D48]" /> : <Plus className="w-4 h-4" />}
              <span>{inWatchlist ? 'In My List' : 'Add to My List'}</span>
            </button>

            {/* Offline Save Control */}
            {offlineDownload ? (
              <button
                type="button"
                onClick={() => onRemoveOffline(item.id)}
                className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#1A1A20] hover:bg-[#23232B] border border-white/10 text-sm font-medium text-zinc-200 flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4 text-zinc-400" />
                <span>Saved Offline ({offlineDownload.quality})</span>
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Download quality"
                  value={downloadQuality}
                  onChange={(e) => setDownloadQuality(e.target.value as '1080p' | '720p')}
                  className="min-h-[44px] px-2.5 rounded-lg bg-[#1A1A20] border border-white/10 text-xs font-mono-num text-zinc-300"
                >
                  <option value="1080p">1080p</option>
                  <option value="720p">720p</option>
                </select>
                <button
                  type="button"
                  onClick={handleStartOfflineDownload}
                  disabled={downloadPct !== null}
                  className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#1A1A20] hover:bg-[#23232B] border border-white/10 text-sm font-medium text-white flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
                >
                  <Download className="w-4 h-4" />
                  <span className="font-mono-num">
                    {downloadPct !== null ? `Saving ${downloadPct}%` : 'Save Offline'}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Synopsis & Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 border-t border-white/[0.07]">
            <div className="md:col-span-2 space-y-2">
              <p className="text-sm sm:text-base font-medium text-zinc-200">{item.tagline}</p>
              <p className="text-sm text-zinc-400 leading-relaxed">{item.description}</p>
            </div>
            <div className="space-y-2.5 text-xs sm:text-sm">
              <div>
                <span className="text-zinc-500">Director: </span>
                <span className="text-zinc-200">{item.director}</span>
              </div>
              <div>
                <span className="text-zinc-500">Cast: </span>
                <span className="text-zinc-200">{item.cast.join(', ')}</span>
              </div>
              <div>
                <span className="text-zinc-500">Audio: </span>
                <span className="text-zinc-200">{item.languages.join(' · ')}</span>
              </div>
              <div>
                <span className="text-zinc-500">Genres: </span>
                <span className="text-zinc-200">{item.genres.join(' · ')}</span>
              </div>
            </div>
          </div>

          {/* Seasons & Episodes List (for Series / Anime) */}
          {seasons.length > 0 && currentSeason && (
            <div className="pt-4 border-t border-white/[0.07] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-white">Episodes</h3>
                {seasons.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    {seasons.map((s, idx) => (
                      <button
                        key={s.number}
                        type="button"
                        onClick={() => setSelectedSeasonIdx(idx)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          idx === selectedSeasonIdx
                            ? 'bg-white text-[#0A0A0C]'
                            : 'bg-[#1A1A20] text-zinc-300 hover:text-white'
                        }`}
                      >
                        Season {s.number}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="divide-y divide-white/[0.06] border border-white/[0.07] rounded-xl overflow-hidden bg-[#141418]">
                {currentSeason.episodes.map((ep) => (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => onPlay(item, ep, currentSeason.number)}
                    className="w-full p-4 flex items-start sm:items-center justify-between gap-4 text-left hover:bg-white/[0.04] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="w-8 h-8 rounded-lg bg-white/5 group-hover:bg-[#E11D48] text-zinc-300 group-hover:text-white font-mono-num text-xs font-semibold flex items-center justify-center shrink-0 transition-colors">
                        {ep.number}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-white group-hover:text-white">
                            {ep.title}
                          </h4>
                          <span className="font-mono-num text-xs text-zinc-500">
                            {ep.duration}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1 line-clamp-2">
                          {ep.synopsis}
                        </p>
                      </div>
                    </div>
                    <Play className="w-4 h-4 text-zinc-400 group-hover:text-[#E11D48] shrink-0 mt-1 sm:mt-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
