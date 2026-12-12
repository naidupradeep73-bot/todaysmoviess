import React, { useEffect } from 'react';
import { FileArchive, Laptop, Smartphone, Tv, X } from 'lucide-react';
import { PLATFORMS } from '../data/catalog';
import { PWAInstallButton } from './PWAInstallButton';

interface AppPlatformModalProps {
  isOpen: boolean;
  onClose: () => void;
  tvMode: boolean;
  onToggleTvMode: (next: boolean) => void;
}

export const AppPlatformModal: React.FC<AppPlatformModalProps> = ({
  isOpen,
  onClose,
  tvMode,
  onToggleTvMode,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="todaysmovie Web, Mobile and TV Apps"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#111115] border border-white/12 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              todaysmovie Web, Mobile & TV App
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Run seamlessly in your browser or install as a standalone app across Android, iOS, Desktop, and Smart TV.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 text-white flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close app settings"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Platform Capabilities */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-[#16161C] border border-white/[0.07] space-y-1.5">
            <Laptop className="w-5 h-5 text-[#E11D48]" />
            <h3 className="text-sm font-semibold text-white">Web Cinema</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Multi-server 4K player with instant keyboard shortcuts and zero-login access.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#16161C] border border-white/[0.07] space-y-1.5">
            <Smartphone className="w-5 h-5 text-[#E11D48]" />
            <h3 className="text-sm font-semibold text-white">Mobile PWA App</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Install directly to home screen with offline saved library and thumb navigation.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#16161C] border border-white/[0.07] space-y-1.5">
            <Tv className="w-5 h-5 text-[#E11D48]" />
            <h3 className="text-sm font-semibold text-white">Android TV Mode</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              High-visibility focus rings tailored for D-pad remotes and living-room screens.
            </p>
          </div>
        </div>

        {/* Install + TV Mode Controls */}
        <div className="p-5 rounded-xl bg-[#16161C] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-white">Install Standalone Application</h3>
            <p className="text-xs text-zinc-400">
              Works offline with cached catalog & synced Watchlist.
            </p>
          </div>
          <PWAInstallButton />
        </div>

        <div className="p-5 rounded-xl bg-[#16161C] border border-white/[0.08] flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-white">TV Remote Focus Navigation</h3>
            <p className="text-xs text-zinc-400">
              Highlights focused posters and controls for Smart TV D-pad and arrow keys.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleTvMode(!tvMode)}
            className={`min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              tvMode
                ? 'bg-[#E11D48] text-white'
                : 'bg-white/10 hover:bg-white/15 text-zinc-200'
            }`}
          >
            {tvMode ? 'TV Mode: On' : 'TV Mode: Off'}
          </button>
        </div>

        <div className="p-5 rounded-xl bg-[#16161C] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-white">Download Complete Project (.zip)</h3>
            <p className="text-xs text-zinc-400">
              Export the full React, Express, and PWA source bundle as todaysmovie.zip.
            </p>
          </div>
          <a
            href="/api/download-zip"
            download="todaysmovie.zip"
            className="min-h-[42px] px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <FileArchive className="w-4 h-4 text-[#E11D48]" />
            <span>Download Zip</span>
          </a>
        </div>

        {/* Integrated OTT Hubs */}
        <div className="space-y-2.5 pt-2 border-t border-white/[0.07]">
          <h3 className="text-xs font-semibold text-zinc-400">
            All Integrated OTT Hubs ({PLATFORMS.length})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PLATFORMS.map((p) => (
              <div
                key={p.id}
                className="px-3 py-2 rounded-lg bg-[#16161C] border border-white/[0.06] flex items-center gap-2"
              >
                <span
                  className="w-5 h-5 rounded text-[10px] font-display font-bold flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: p.accent,
                    color: p.id === 'Apple TV+' ? '#0A0A0C' : '#FFFFFF',
                  }}
                >
                  {p.monogram}
                </span>
                <span className="text-xs font-medium text-zinc-200 truncate">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
