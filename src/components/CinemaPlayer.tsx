import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Captions,
  FastForward,
  ListVideo,
  Lock,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  Rewind,
  Server,
  Settings,
  SkipForward,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Episode, MediaItem, VideoQuality } from '../types/media';

interface CinemaPlayerProps {
  item: MediaItem;
  episode?: Episode;
  seasonNumber?: number;
  initialTime?: number;
  onClose: () => void;
  onSaveProgress: (
    mediaId: string,
    currentTime: number,
    duration: number,
    episodeId?: string,
    seasonNumber?: number
  ) => void;
  onSelectEpisode: (episode: Episode, seasonNumber: number) => void;
}

const QUALITIES: VideoQuality[] = ['Auto', '4K UHD', '1080p', '720p', '480p', '360p'];
const SPEEDS = [0.5, 1, 1.25, 1.5, 2];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = Math.floor(sec % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const CinemaPlayer: React.FC<CinemaPlayerProps> = ({
  item,
  episode,
  seasonNumber,
  initialTime = 0,
  onClose,
  onSaveProgress,
  onSelectEpisode,
}) => {
  const servers = episode?.servers || item.servers;
  const [serverIdx, setServerIdx] = useState(0);
  const [quality, setQuality] = useState<VideoQuality>('Auto');
  const [selectedLang, setSelectedLang] = useState(item.languages[0] || 'English');
  const [subtitleLang, setSubtitleLang] = useState<'off' | 'en' | 'hi' | 'es'>('en');
  const [subtitleSize, setSubtitleSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [subtitleBox, setSubtitleBox] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [duration, setDuration] = useState(episode?.durationSeconds || item.durationSeconds || 600);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [aspectMode, setAspectMode] = useState<'contain' | 'cover' | 'fill'>('contain');

  const [useCanvasStream, setUseCanvasStream] = useState(false);
  const [activePanel, setActivePanel] = useState<'none' | 'settings' | 'subtitles' | 'episodes'>('none');
  const [controlsVisible, setControlsVisible] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const pendingSeekRef = useRef<number | null>(initialTime > 0 ? initialTime : null);

  const currentServer = servers[serverIdx] || servers[0];
  const displayTitle = episode
    ? `${item.title} · S${seasonNumber || 1} E${episode.number}: ${episode.title}`
    : item.title;

  // Reset server & seek on episode change
  useEffect(() => {
    setServerIdx(0);
    setUseCanvasStream(false);
    setCurrentTime(initialTime);
    pendingSeekRef.current = initialTime;
    setIsPlaying(true);
  }, [item.id, episode?.id, initialTime]);

  // Auto-hide controls after inactivity
  const bumpControls = () => {
    setControlsVisible(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      if (isPlaying && activePanel === 'none') {
        setControlsVisible(false);
      }
    }, 3200);
  };

  useEffect(() => {
    bumpControls();
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [isPlaying, activePanel]);

  // Sync HTML5 video element
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || useCanvasStream) return;
    vid.playbackRate = playbackRate;
    vid.volume = volume;
    vid.muted = isMuted;
  }, [playbackRate, volume, isMuted, useCanvasStream]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || useCanvasStream) return;
    if (isPlaying) {
      vid.play().catch(() => {
        // Autoplay fallback or offline stream fallback
      });
    } else {
      vid.pause();
    }
  }, [isPlaying, currentServer.url, useCanvasStream]);

  // Offline / Canvas fallback playback loop when external MP4 is unreachable or offline
  useEffect(() => {
    if (!useCanvasStream) return;
    let rafId = 0;
    let lastTs = performance.now();

    const renderFrame = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      if (isPlaying) {
        setCurrentTime((prev) => {
          const next = prev + dt * playbackRate;
          return next >= duration ? 0 : next;
        });
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          const t = now * 0.0007;
          const [bg, accent] = item.artwork.palette;
          const grad = ctx.createRadialGradient(
            w * (0.5 + 0.15 * Math.sin(t)),
            h * (0.45 + 0.1 * Math.cos(t * 0.8)),
            40,
            w * 0.5,
            h * 0.5,
            w * 0.75
          );
          grad.addColorStop(0, `${accent}44`);
          grad.addColorStop(0.55, bg);
          grad.addColorStop(1, '#050507');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);

          // Subtle cinematic sweeping horizon lines
          ctx.strokeStyle = `${accent}55`;
          ctx.lineWidth = 2;
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            const yBase = h * (0.35 + i * 0.12);
            for (let x = 0; x <= w; x += 24) {
              const y = yBase + Math.sin(x * 0.008 + t * (1 + i * 0.3)) * (18 + i * 6);
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [useCanvasStream, isPlaying, playbackRate, duration, item.artwork.palette]);

  // Persist watch progress every 4 seconds and on unmount
  useEffect(() => {
    const id = window.setInterval(() => {
      onSaveProgress(item.id, currentTime, duration, episode?.id, seasonNumber);
    }, 4000);
    return () => {
      window.clearInterval(id);
      onSaveProgress(item.id, currentTime, duration, episode?.id, seasonNumber);
    };
  }, [item.id, episode?.id, seasonNumber, currentTime, duration, onSaveProgress]);

  // Keyboard shortcuts inside player
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activePanel !== 'none') setActivePanel('none');
        else onClose();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'ArrowRight') {
        seekTo(currentTime + 10);
      } else if (e.key === 'ArrowLeft') {
        seekTo(currentTime - 10);
      } else if (e.key.toLowerCase() === 'm') {
        setIsMuted((m) => !m);
      } else if (e.key.toLowerCase() === 'f') {
        toggleFullscreen();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const seekTo = (target: number) => {
    const clamped = Math.max(0, Math.min(duration, target));
    setCurrentTime(clamped);
    if (videoRef.current && !useCanvasStream) {
      videoRef.current.currentTime = clamped;
    }
    bumpControls();
  };

  const handleServerSwitch = (idx: number) => {
    pendingSeekRef.current = currentTime;
    setServerIdx(idx);
    setUseCanvasStream(false);
    setIsPlaying(true);
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      await el.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Active timed subtitle cue (loops cleanly over sample timestamps)
  const activeCue =
    subtitleLang === 'off'
      ? null
      : item.subtitles.find((cue) => {
          const loopedTime = currentTime % 38;
          return loopedTime >= cue.start && loopedTime <= cue.end;
        });

  const activeCueText =
    activeCue && subtitleLang !== 'off' ? activeCue[subtitleLang] : '';

  // Find next episode if series/anime
  const nextEpisodeInfo = (() => {
    if (!item.seasons || !episode) return null;
    for (let sIdx = 0; sIdx < item.seasons.length; sIdx++) {
      const s = item.seasons[sIdx];
      const epIdx = s.episodes.findIndex((e) => e.id === episode.id);
      if (epIdx !== -1) {
        if (epIdx + 1 < s.episodes.length) {
          return { episode: s.episodes[epIdx + 1], seasonNumber: s.number };
        }
        if (sIdx + 1 < item.seasons.length && item.seasons[sIdx + 1].episodes.length > 0) {
          return {
            episode: item.seasons[sIdx + 1].episodes[0],
            seasonNumber: item.seasons[sIdx + 1].number,
          };
        }
      }
    }
    return null;
  })();

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={bumpControls}
      onTouchStart={bumpControls}
      className="fixed inset-0 z-50 bg-black flex flex-col justify-between select-none overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${displayTitle}`}
    >
      {/* Video / Cinema Stream Viewport */}
      <div
        className="absolute inset-0 flex items-center justify-center bg-black"
        onClick={() => {
          if (isLocked) {
            bumpControls();
            return;
          }
          if (activePanel !== 'none') setActivePanel('none');
          else setIsPlaying((p) => !p);
          bumpControls();
        }}
      >
        {!useCanvasStream ? (
          <video
            ref={videoRef}
            key={currentServer.url}
            src={currentServer.url}
            playsInline
            autoPlay
            className={`w-full h-full ${
              aspectMode === 'cover'
                ? 'object-cover'
                : aspectMode === 'fill'
                ? 'object-fill'
                : 'object-contain'
            }`}
            onLoadedMetadata={(e) => {
              const vid = e.currentTarget;
              if (vid.duration && Number.isFinite(vid.duration)) {
                setDuration(vid.duration);
              }
              if (pendingSeekRef.current !== null && pendingSeekRef.current > 0) {
                vid.currentTime = Math.min(pendingSeekRef.current, vid.duration || pendingSeekRef.current);
                pendingSeekRef.current = null;
              }
            }}
            onTimeUpdate={(e) => {
              setCurrentTime(e.currentTarget.currentTime);
            }}
            onEnded={() => {
              if (nextEpisodeInfo) {
                onSelectEpisode(nextEpisodeInfo.episode, nextEpisodeInfo.seasonNumber);
              } else {
                setIsPlaying(false);
              }
            }}
            onError={() => {
              setUseCanvasStream(true);
            }}
          />
        ) : (
          <canvas
            ref={canvasRef}
            width={1280}
            height={720}
            className="w-full h-full object-cover"
          />
        )}

        {/* Timed Subtitle Caption Overlay */}
        {activeCueText && (
          <div className="absolute bottom-24 sm:bottom-28 left-4 right-4 flex justify-center pointer-events-none z-20">
            <p
              className={`max-w-2xl text-center font-medium leading-snug px-3.5 py-1.5 rounded ${
                subtitleBox ? 'bg-black/75 text-white' : 'text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]'
              } ${
                subtitleSize === 'sm'
                  ? 'text-xs sm:text-sm'
                  : subtitleSize === 'lg'
                  ? 'text-lg sm:text-2xl'
                  : 'text-sm sm:text-lg'
              }`}
            >
              {activeCueText}
            </p>
          </div>
        )}
      </div>

      {/* Screen Lock Unlock Pill when locked */}
      {isLocked && (
        <div
          className={`relative z-40 flex justify-center pt-6 transition-opacity duration-200 ${
            controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsLocked(false);
              bumpControls();
            }}
            className="min-h-[44px] px-4 py-2 rounded-full bg-black/80 border border-white/20 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer"
          >
            <Unlock className="w-4 h-4 text-[#E11D48]" />
            <span>Tap to Unlock Screen</span>
          </button>
        </div>
      )}

      {/* Top Overlay Bar */}
      <div
        className={`relative z-30 flex items-center justify-between gap-4 px-4 sm:px-8 py-4 bg-gradient-to-b from-black/90 via-black/50 to-transparent transition-opacity duration-200 ${
          controlsVisible && !isLocked ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Back to catalog"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h2 className="font-display text-sm sm:text-lg font-bold text-white truncate">
              {displayTitle}
            </h2>
            <p className="text-xs text-zinc-300 truncate">
              {currentServer.label} · {quality === 'Auto' ? currentServer.maxQuality : quality} · Audio: {selectedLang}
            </p>
          </div>
        </div>

        {/* Quick Server Mirror Switcher */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          {servers.map((srv, idx) => (
            <button
              key={srv.id}
              type="button"
              onClick={() => handleServerSwitch(idx)}
              className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                idx === serverIdx
                  ? 'bg-[#E11D48] text-white'
                  : 'bg-white/10 text-zinc-200 hover:bg-white/20'
              }`}
            >
              <Server className="w-3.5 h-3.5" />
              <span>Mirror {idx + 1}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div
        className={`relative z-30 px-4 sm:px-8 pb-5 pt-10 bg-gradient-to-t from-black/95 via-black/75 to-transparent transition-opacity duration-200 space-y-3 ${
          controlsVisible && !isLocked ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Scrubber */}
        <div className="flex items-center gap-3">
          <span className="font-mono-num text-xs text-zinc-300 w-12 text-right shrink-0">
            {formatTime(currentTime)}
          </span>
          <div className="relative flex-1 h-5 flex items-center group cursor-pointer">
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={1}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label="Seek video timeline"
              className="w-full h-1.5 bg-white/25 rounded-full appearance-none cursor-pointer accent-[#E11D48]"
              style={{
                background: `linear-gradient(to right, #E11D48 ${progressPct}%, rgba(255,255,255,0.22) ${progressPct}%)`,
              }}
            />
          </div>
          <span className="font-mono-num text-xs text-zinc-400 w-12 shrink-0">
            {formatTime(duration)}
          </span>
        </div>

        {/* Control Buttons Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="min-h-[44px] min-w-[44px] rounded-lg bg-[#E11D48] hover:bg-[#BE123C] text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            </button>

            <button
              type="button"
              onClick={() => seekTo(currentTime - 10)}
              className="min-h-[44px] min-w-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Rewind 10 seconds"
            >
              <Rewind className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => seekTo(currentTime + 10)}
              className="min-h-[44px] min-w-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Forward 10 seconds"
            >
              <FastForward className="w-4 h-4" />
            </button>

            {currentTime < 65 && (
              <button
                type="button"
                onClick={() => seekTo(70)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Skip Intro
              </button>
            )}

            <div className="hidden sm:flex items-center gap-2 ml-1">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                className="min-h-[40px] min-w-[40px] rounded-lg text-zinc-200 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  setIsMuted(false);
                }}
                aria-label="Volume"
                className="w-20 accent-[#E11D48] cursor-pointer"
              />
            </div>
          </div>

          {/* Right Controls: Next Episode, Subtitles, Settings, Episodes, Fullscreen */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {nextEpisodeInfo && (
              <button
                type="button"
                onClick={() => onSelectEpisode(nextEpisodeInfo.episode, nextEpisodeInfo.seasonNumber)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <SkipForward className="w-4 h-4" />
                <span className="hidden sm:inline">Next Ep</span>
              </button>
            )}

            {item.seasons && item.seasons.length > 0 && (
              <button
                type="button"
                onClick={() => setActivePanel((p) => (p === 'episodes' ? 'none' : 'episodes'))}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  activePanel === 'episodes' ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <ListVideo className="w-4 h-4" />
                <span className="hidden sm:inline">Episodes</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActivePanel((p) => (p === 'subtitles' ? 'none' : 'subtitles'))}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activePanel === 'subtitles' ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              aria-label="Subtitles and Audio"
            >
              <Captions className="w-4 h-4" />
              <span className="hidden sm:inline">Sub / Audio</span>
            </button>

            <button
              type="button"
              onClick={() => setActivePanel((p) => (p === 'settings' ? 'none' : 'settings'))}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                activePanel === 'settings' ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              aria-label="Quality and Server settings"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline font-mono-num">{quality}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePanel('none');
                setIsLocked(true);
              }}
              className="min-h-[44px] min-w-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Lock screen controls"
              title="Lock Screen"
            >
              <Lock className="w-4 h-4" />
            </button>

            {!useCanvasStream && typeof document !== 'undefined' && 'pictureInPictureEnabled' in document && (
              <button
                type="button"
                onClick={() => {
                  const vid = videoRef.current;
                  if (vid && document.pictureInPictureEnabled) {
                    if (document.pictureInPictureElement) {
                      document.exitPictureInPicture().catch(() => {});
                    } else {
                      vid.requestPictureInPicture().catch(() => {});
                    }
                  }
                }}
                className="hidden sm:flex min-h-[44px] min-w-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors cursor-pointer"
                aria-label="Picture in Picture"
                title="Picture in Picture"
              >
                <PictureInPicture2 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              className="min-h-[44px] min-w-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Floating Settings / Subtitles / Episodes Drawer */}
      {activePanel !== 'none' && (
        <div
          className="absolute bottom-24 right-4 sm:right-8 z-40 w-[300px] sm:w-[340px] max-h-[60vh] overflow-y-auto rounded-xl bg-[#141418]/95 backdrop-blur-md border border-white/15 p-4 shadow-2xl space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          {activePanel === 'settings' && (
            <>
              <div>
                <h4 className="text-xs font-semibold text-zinc-400 mb-2">Stream Server Mirror</h4>
                <div className="grid grid-cols-1 gap-1.5">
                  {servers.map((srv, idx) => (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => handleServerSwitch(idx)}
                      className={`px-3 py-2 rounded-lg text-xs text-left flex items-center justify-between cursor-pointer ${
                        idx === serverIdx ? 'bg-[#E11D48] text-white font-semibold' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      <span>{srv.label}</span>
                      <span className="font-mono-num opacity-80">{srv.maxQuality}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-zinc-400 mb-2">Video Quality</h4>
                <div className="grid grid-cols-3 gap-1.5">
                  {QUALITIES.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuality(q)}
                      className={`py-2 rounded-lg text-xs font-mono-num cursor-pointer ${
                        quality === q ? 'bg-white text-black font-semibold' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-zinc-400 mb-2">Playback Speed</h4>
                <div className="grid grid-cols-5 gap-1">
                  {SPEEDS.map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => setPlaybackRate(spd)}
                      className={`py-2 rounded-lg text-xs font-mono-num cursor-pointer ${
                        playbackRate === spd ? 'bg-white text-black font-semibold' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-zinc-400 mb-2">Screen Aspect Ratio</h4>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'contain', label: 'Fit' },
                    { id: 'cover', label: 'Zoom Fill' },
                    { id: 'fill', label: 'Stretch' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setAspectMode(mode.id as 'contain' | 'cover' | 'fill')}
                      className={`py-2 rounded-lg text-xs cursor-pointer ${
                        aspectMode === mode.id ? 'bg-white text-black font-semibold' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {activePanel === 'subtitles' && (
            <>
              <div>
                <h4 className="text-xs font-semibold text-zinc-400 mb-2">Audio Track</h4>
                <div className="flex flex-wrap gap-1.5">
                  {item.languages.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setSelectedLang(lang)}
                      className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${
                        selectedLang === lang ? 'bg-[#E11D48] text-white font-semibold' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-zinc-400 mb-2">Subtitles / CC</h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: 'off', label: 'Off' },
                    { id: 'en', label: 'English CC' },
                    { id: 'hi', label: 'Hindi' },
                    { id: 'es', label: 'Spanish' },
                  ].map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSubtitleLang(sub.id as 'off' | 'en' | 'hi' | 'es')}
                      className={`py-2 rounded-lg text-xs cursor-pointer ${
                        subtitleLang === sub.id ? 'bg-white text-black font-semibold' : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-zinc-400 mb-2">Caption Style</h4>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex gap-1">
                    {(['sm', 'md', 'lg'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSubtitleSize(sz)}
                        className={`px-2.5 py-1 rounded text-xs uppercase cursor-pointer ${
                          subtitleSize === sz ? 'bg-white text-black font-semibold' : 'bg-white/5 text-zinc-300'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSubtitleBox((b) => !b)}
                    className={`px-2.5 py-1 rounded text-xs cursor-pointer ${
                      subtitleBox ? 'bg-white text-black font-semibold' : 'bg-white/5 text-zinc-300'
                    }`}
                  >
                    Backdrop: {subtitleBox ? 'On' : 'Off'}
                  </button>
                </div>
              </div>
            </>
          )}

          {activePanel === 'episodes' && item.seasons && (
            <div className="space-y-3">
              {item.seasons.map((season) => (
                <div key={season.number} className="space-y-1.5">
                  <h4 className="text-xs font-semibold text-zinc-400">{season.title}</h4>
                  {season.episodes.map((ep) => {
                    const current = ep.id === episode?.id;
                    return (
                      <button
                        key={ep.id}
                        type="button"
                        onClick={() => {
                          onSelectEpisode(ep, season.number);
                          setActivePanel('none');
                        }}
                        className={`w-full p-2.5 rounded-lg text-left flex items-center justify-between gap-2 cursor-pointer ${
                          current ? 'bg-[#E11D48] text-white' : 'bg-white/5 hover:bg-white/10 text-zinc-200'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">
                            E{ep.number}. {ep.title}
                          </div>
                          <div className="text-[11px] opacity-75 font-mono-num">{ep.duration}</div>
                        </div>
                        <Play className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
