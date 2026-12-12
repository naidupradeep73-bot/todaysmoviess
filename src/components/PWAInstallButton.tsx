import React, { useState } from 'react';
import { CheckCircle2, Download, Share } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return (
      <div className="inline-flex items-center gap-2 text-xs font-medium text-zinc-300">
        <CheckCircle2 className="w-4 h-4 text-[#E11D48]" />
        <span>Installed as App</span>
      </div>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>Install todaysmovie App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Share className="w-4 h-4" />
          <span>Install on iPhone / iPad</span>
        </button>

        {showGuide && (
          <div className="mt-3 p-4 rounded-xl bg-[#18181F] border border-white/10 text-xs text-zinc-300 space-y-2">
            <p className="font-semibold text-white">Install on iOS Safari</p>
            <p>1. Tap the Share icon in the Safari toolbar.</p>
            <p>2. Scroll down and tap Add to Home Screen.</p>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-1 text-zinc-400 hover:text-white underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
      </>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setShowGuide((s) => !s)}
        className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
      >
        <Download className="w-4 h-4" />
        <span>Install Mobile / Desktop App</span>
      </button>
      {showGuide && (
        <p className="text-xs text-zinc-400 leading-relaxed">
          Open your browser menu (or address bar install icon) and select{' '}
          <span className="text-zinc-200 font-medium">Install todaysmovie</span> or{' '}
          <span className="text-zinc-200 font-medium">Add to Home Screen</span> to launch standalone on Android, Windows, or macOS.
        </p>
      )}
    </div>
  );
};
