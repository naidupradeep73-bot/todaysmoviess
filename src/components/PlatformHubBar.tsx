import React from 'react';
import { MonitorSmartphone, Tv } from 'lucide-react';
import { PLATFORMS } from '../data/catalog';
import { OttPlatform, RegionTag } from '../types/media';

interface PlatformHubBarProps {
  selectedPlatform: OttPlatform | 'All';
  onSelectPlatform: (platform: OttPlatform | 'All') => void;
  selectedRegion: RegionTag | 'All';
  onSelectRegion: (region: RegionTag | 'All') => void;
  tvMode: boolean;
  onOpenAppModal: () => void;
}

const REGIONS: (RegionTag | 'All')[] = [
  'All',
  'Hollywood',
  'Bollywood',
  'South Dubbed',
  'K-Drama',
  'Anime',
  'Live TV',
];

export const PlatformHubBar: React.FC<PlatformHubBarProps> = ({
  selectedPlatform,
  onSelectPlatform,
  selectedRegion,
  onSelectRegion,
  tvMode,
  onOpenAppModal,
}) => {
  return (
    <section
      aria-label="OTT platform switcher and filters"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 pb-2 space-y-4"
    >
      {/* Multi-OTT Hub Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto carousel-scroll pb-1">
          <button
            type="button"
            onClick={() => onSelectPlatform('All')}
            className={`min-h-[42px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              selectedPlatform === 'All'
                ? 'bg-white text-[#0A0A0C] border-white'
                : 'bg-[#141418] text-zinc-300 border-white/10 hover:border-white/25 hover:text-white'
            }`}
          >
            All Platforms
          </button>

          {PLATFORMS.map((plat) => {
            const active = selectedPlatform === plat.id;
            return (
              <button
                key={plat.id}
                type="button"
                onClick={() => onSelectPlatform(plat.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-[#1C1C24] text-white border-white/30'
                    : 'bg-[#141418] text-zinc-300 border-white/[0.08] hover:border-white/20 hover:text-white'
                }`}
              >
                <span
                  className="w-5 h-5 rounded text-[11px] font-display font-bold flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: active ? plat.accent : `${plat.accent}24`,
                    color: active ? (plat.id === 'Apple TV+' ? '#0A0A0C' : '#FFFFFF') : plat.accent,
                  }}
                  aria-hidden="true"
                >
                  {plat.monogram}
                </span>
                <span>{plat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Dual-Platform Web + Mobile App / TV Remote Hub Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAppModal}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-[#141418] hover:bg-[#1C1C24] border border-white/10 text-xs sm:text-sm font-medium text-zinc-200 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {tvMode ? <Tv className="w-4 h-4 text-[#E11D48]" /> : <MonitorSmartphone className="w-4 h-4 text-[#E11D48]" />}
            <span>{tvMode ? 'TV & Mobile App (On)' : 'Mobile & TV App'}</span>
          </button>
        </div>
      </div>

      {/* Region / Language Segmented Row */}
      <div className="flex items-center gap-1.5 overflow-x-auto carousel-scroll pb-1 border-b border-white/[0.06]">
        {REGIONS.map((reg) => {
          const active = selectedRegion === reg;
          return (
            <button
              key={reg}
              type="button"
              onClick={() => onSelectRegion(reg)}
              className={`min-h-[40px] px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer relative ${
                active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span>{reg === 'All' ? 'All Languages & Regions' : reg}</span>
              {active && (
                <span
                  className="absolute left-2 right-2 bottom-0 h-[2px] bg-[#E11D48]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};
