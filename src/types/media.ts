export type OttPlatform =
  | 'Netflix'
  | 'Prime Video'
  | 'Hotstar'
  | 'SonyLIV'
  | 'Zee5'
  | 'JioCinema'
  | 'Max'
  | 'Apple TV+'
  | 'Crunchyroll'
  | 'MX Player';

export type MediaType = 'movie' | 'series' | 'anime' | 'live';

export type RegionTag =
  | 'Hollywood'
  | 'Bollywood'
  | 'South Dubbed'
  | 'K-Drama'
  | 'Anime'
  | 'Live TV';

export type NavSection = 'home' | 'movies' | 'series' | 'live' | 'mylist';

export type VideoQuality = 'Auto' | '4K UHD' | '1080p' | '720p' | '480p' | '360p';

export interface StreamServer {
  id: string;
  label: string;
  url: string;
  maxQuality: '4K UHD' | '1080p' | '720p';
}

export interface SubtitleCue {
  start: number;
  end: number;
  en: string;
  hi: string;
  es: string;
}

export interface Episode {
  id: string;
  number: number;
  title: string;
  duration: string;
  durationSeconds: number;
  synopsis: string;
  servers: StreamServer[];
}

export interface Season {
  number: number;
  title: string;
  episodes: Episode[];
}

export interface ArtworkTheme {
  palette: [string, string, string];
  motif:
    | 'orbital'
    | 'noir'
    | 'crimson'
    | 'abyssal'
    | 'moonlit'
    | 'hotel'
    | 'prism'
    | 'waves'
    | 'grid'
    | 'horizon';
}

export interface MediaItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  type: MediaType;
  platform: OttPlatform;
  genres: string[];
  year: number;
  rating: number;
  maturity: string;
  duration: string;
  durationSeconds: number;
  quality: '4K UHD' | '1080p HD';
  languages: string[];
  cast: string[];
  director: string;
  region: RegionTag;
  isTrending?: boolean;
  isFeatured?: boolean;
  topTenRank?: number;
  posterImage?: string;
  backdropImage?: string;
  artwork: ArtworkTheme;
  servers: StreamServer[];
  seasons?: Season[];
  subtitles: SubtitleCue[];
}

export interface WatchProgress {
  mediaId: string;
  episodeId?: string;
  seasonNumber?: number;
  currentTime: number;
  duration: number;
  updatedAt: number;
}

export interface OfflineDownload {
  mediaId: string;
  quality: '1080p' | '720p';
  sizeMb: number;
  downloadedAt: number;
}

export interface PlatformInfo {
  id: OttPlatform;
  name: string;
  monogram: string;
  accent: string;
  categoryNote: string;
}
