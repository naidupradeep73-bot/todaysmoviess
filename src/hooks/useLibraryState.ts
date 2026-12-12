import { useCallback, useEffect, useState } from 'react';
import { OfflineDownload, WatchProgress } from '../types/media';

const STORAGE_KEYS = {
  watchlist: 'todaysmovie_watchlist_v1',
  progress: 'todaysmovie_progress_v1',
  downloads: 'todaysmovie_downloads_v1',
  searches: 'todaysmovie_searches_v1',
  tvMode: 'todaysmovie_tv_mode_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function useLibraryState() {
  const [watchlist, setWatchlist] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.watchlist, ['orbital-horizon', 'bombay-nocturne'])
  );
  const [progressMap, setProgressMap] = useState<Record<string, WatchProgress>>(() =>
    readJson<Record<string, WatchProgress>>(STORAGE_KEYS.progress, {})
  );
  const [downloads, setDownloads] = useState<Record<string, OfflineDownload>>(() =>
    readJson<Record<string, OfflineDownload>>(STORAGE_KEYS.downloads, {})
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.searches, ['Bombay Nocturne', 'Sci-Fi', 'Anime'])
  );
  const [tvMode, setTvMode] = useState<boolean>(() =>
    readJson<boolean>(STORAGE_KEYS.tvMode, false)
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(watchlist));
    } catch {
      // ignore storage quota errors
    }
  }, [watchlist]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progressMap));
    } catch {
      // ignore
    }
  }, [progressMap]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.downloads, JSON.stringify(downloads));
    } catch {
      // ignore
    }
  }, [downloads]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.searches, JSON.stringify(recentSearches));
    } catch {
      // ignore
    }
  }, [recentSearches]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.tvMode, JSON.stringify(tvMode));
    } catch {
      // ignore
    }
    if (tvMode) {
      document.documentElement.classList.add('tv-mode-active');
    } else {
      document.documentElement.classList.remove('tv-mode-active');
    }
  }, [tvMode]);

  const toggleWatchlist = useCallback((mediaId: string) => {
    setWatchlist((prev) =>
      prev.includes(mediaId) ? prev.filter((id) => id !== mediaId) : [mediaId, ...prev]
    );
  }, []);

  const isInWatchlist = useCallback(
    (mediaId: string) => watchlist.includes(mediaId),
    [watchlist]
  );

  const saveProgress = useCallback(
    (mediaId: string, currentTime: number, duration: number, episodeId?: string, seasonNumber?: number) => {
      if (!duration || duration < 10) return;
      setProgressMap((prev) => ({
        ...prev,
        [mediaId]: {
          mediaId,
          episodeId,
          seasonNumber,
          currentTime,
          duration,
          updatedAt: Date.now(),
        },
      }));
    },
    []
  );

  const removeProgress = useCallback((mediaId: string) => {
    setProgressMap((prev) => {
      const next = { ...prev };
      delete next[mediaId];
      return next;
    });
  }, []);

  const saveOfflineDownload = useCallback((mediaId: string, quality: '1080p' | '720p' = '1080p') => {
    setDownloads((prev) => ({
      ...prev,
      [mediaId]: {
        mediaId,
        quality,
        sizeMb: quality === '1080p' ? 1420 : 680,
        downloadedAt: Date.now(),
      },
    }));
  }, []);

  const removeOfflineDownload = useCallback((mediaId: string) => {
    setDownloads((prev) => {
      const next = { ...prev };
      delete next[mediaId];
      return next;
    });
  }, []);

  const addRecentSearch = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setRecentSearches((prev) => [trimmed, ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase())].slice(0, 6));
  }, []);

  return {
    watchlist,
    progressMap,
    downloads,
    recentSearches,
    tvMode,
    setTvMode,
    toggleWatchlist,
    isInWatchlist,
    saveProgress,
    removeProgress,
    saveOfflineDownload,
    removeOfflineDownload,
    addRecentSearch,
  };
}
