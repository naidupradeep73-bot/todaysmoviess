import React, { useState } from 'react';
import { MediaItem } from '../types/media';

interface MediaArtworkProps {
  item: MediaItem;
  variant?: 'poster' | 'backdrop';
  className?: string;
}

export const MediaArtwork: React.FC<MediaArtworkProps> = ({
  item,
  variant = 'poster',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const src = variant === 'backdrop' ? item.backdropImage || item.posterImage : item.posterImage || item.backdropImage;

  if (src && !imgFailed) {
    return (
      <img
        src={src}
        alt={`${item.title} artwork`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
        loading="lazy"
      />
    );
  }

  const [bg, accent, fg] = item.artwork.palette;
  const motif = item.artwork.motif;

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none flex flex-col justify-between p-4 ${className}`}
      style={{
        background: `radial-gradient(120% 90% at 80% 15%, ${accent}33 0%, ${bg} 68%, #070709 100%)`,
      }}
    >
      {/* Bespoke geometric cinema motif */}
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-75 pointer-events-none"
        aria-hidden="true"
      >
        {motif === 'orbital' && (
          <g fill="none" stroke={accent} strokeOpacity="0.45">
            <circle cx="190" cy="140" r="88" strokeWidth="1.2" />
            <ellipse cx="190" cy="140" rx="145" ry="42" transform="rotate(-18 190 140)" strokeWidth="1.5" />
            <circle cx="235" cy="95" r="14" fill={accent} fillOpacity="0.28" stroke="none" />
          </g>
        )}
        {motif === 'noir' && (
          <g stroke={accent} strokeOpacity="0.35" fill="none">
            <line x1="0" y1="60" x2="300" y2="190" strokeWidth="1" />
            <line x1="0" y1="110" x2="300" y2="240" strokeWidth="1" />
            <rect x="48" y="40" width="96" height="220" fill={accent} fillOpacity="0.08" strokeOpacity="0.25" />
            <circle cx="220" cy="120" r="46" fill={accent} fillOpacity="0.14" stroke="none" />
          </g>
        )}
        {motif === 'crimson' && (
          <g fill="none">
            <polygon points="0,400 135,130 270,400" fill={accent} fillOpacity="0.16" />
            <polygon points="110,400 220,175 300,400" fill={fg} fillOpacity="0.06" />
            <circle cx="150" cy="95" r="42" stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" />
          </g>
        )}
        {motif === 'abyssal' && (
          <g fill="none" stroke={accent} strokeOpacity="0.32">
            <path d="M0 120 Q75 95 150 120 T300 120" strokeWidth="1.4" />
            <path d="M0 165 Q75 140 150 165 T300 165" strokeWidth="1.1" />
            <path d="M0 210 Q75 185 150 210 T300 210" strokeWidth="0.9" />
            <polygon points="150,70 250,310 50,310" fill={accent} fillOpacity="0.09" stroke="none" />
          </g>
        )}
        {motif === 'moonlit' && (
          <g fill="none">
            <circle cx="150" cy="125" r="68" fill={fg} fillOpacity="0.12" />
            <circle cx="150" cy="125" r="82" stroke={accent} strokeOpacity="0.3" strokeWidth="1" />
            <path d="M20 275 Q150 245 280 275" stroke={accent} strokeOpacity="0.45" strokeWidth="2" />
          </g>
        )}
        {(motif === 'hotel' || motif === 'grid') && (
          <g stroke={accent} strokeOpacity="0.24" fill="none">
            <rect x="34" y="34" width="232" height="332" strokeWidth="1" />
            <line x1="150" y1="34" x2="150" y2="366" strokeWidth="0.8" />
            <line x1="34" y1="180" x2="266" y2="180" strokeWidth="0.8" />
            <circle cx="150" cy="180" r="54" fill={accent} fillOpacity="0.1" />
          </g>
        )}
        {(motif === 'prism' || motif === 'waves' || motif === 'horizon') && (
          <g fill="none" stroke={accent} strokeOpacity="0.35">
            <polygon points="150,55 245,235 55,235" fill={accent} fillOpacity="0.1" strokeWidth="1.2" />
            <line x1="20" y1="255" x2="280" y2="255" strokeWidth="1" />
            <line x1="50" y1="275" x2="250" y2="275" strokeWidth="0.8" strokeOpacity="0.2" />
          </g>
        )}
      </svg>

      {/* Top editorial credit */}
      <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-num tracking-wide text-white/65">
        <span>{item.year}</span>
        <span>{item.quality}</span>
      </div>

      {/* Center-bottom bespoke poster typography */}
      <div className="relative z-10 mt-auto pt-8">
        <div
          className="h-0.5 w-8 mb-2.5"
          style={{ backgroundColor: accent }}
          aria-hidden="true"
        />
        <p className="text-[11px] font-medium text-white/65 truncate mb-1">
          {item.director}
        </p>
        <h4
          className="font-display font-bold text-lg leading-tight tracking-tight line-clamp-2"
          style={{ color: fg }}
        >
          {item.title}
        </h4>
        <p className="mt-1.5 text-[11px] text-white/55 truncate">
          {item.genres.join(' · ')}
        </p>
      </div>
    </div>
  );
};
