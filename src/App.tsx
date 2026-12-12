import React, { useEffect, useMemo, useState } from 'react';
import { BookmarkCheck, Download, Play, Trash2 } from 'lucide-react';
import { AppPlatformModal } from './components/AppPlatformModal';
import { CinemaPlayer } from './components/CinemaPlayer';
import { DetailModal } from './components/DetailModal';
import { HeroSpotlight } from './components/HeroSpotlight';
import { MediaCard } from './components/MediaCard';
import { MediaRow } from './components/MediaRow';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PlatformHubBar } from './components/PlatformHubBar';
import { SearchOverlay } from './components/SearchOverlay';
import { TopNav } from './components/TopNav';
import { CATALOG, PLATFORMS } from './data/catalog';
import { useLibraryState } from './hooks/useLibraryState';
import { useMovies } from './hooks/useMovies';
import { Episode, MediaItem, NavSection, OttPlatform, RegionTag } from './types/media';

interface ActiveStream {
  item: MediaItem;
  episode?: Episode;
  seasonNumber?: number;
  initialTime?: number;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [selectedPlatform, setSelectedPlatform] = useState<OttPlatform | 'All'>('All');
  const [selectedRegion, setSelectedRegion] = useState<RegionTag | 'All'>('All');
  const [selectedGenre, setSelectedGenre] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'rating' | 'newest' | 'title'>('rating');

  const [catalogItems, setCatalogItems] = useState<MediaItem[]>(CATALOG);
  const { movies: supabaseMovies, loading: moviesLoading } = useMovies();
  const [searchOpen, setSearchOpen] = useState(false);
  const [appModalOpen, setAppModalOpen] = useState(false);
  const [inspectedItem, setInspectedItem] = useState<MediaItem | null>(null);
  const [activeStream, setActiveStream] = useState<ActiveStream | null>(null);

  const {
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
  } = useLibraryState();

  // Load movies from Supabase; keep the bundled catalog as a fallback.
  useEffect(() => {
    if (!moviesLoading && supabaseMovies.length > 0) {
      setCatalogItems(supabaseMovies);
    }
  }, [supabaseMovies, moviesLoading]);

  // Global "/" search shortcut & TV Remote D-Pad arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !inInput && !activeStream) {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }

      if (
        tvMode &&
        !inInput &&
        !activeStream &&
        (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'ArrowDown' || e.key === 'ArrowUp')
      ) {
        const focusables = Array.from(
          document.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [role="button"][tabindex="0"], select:not([disabled])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        e.preventDefault();
        const currentIdx = focusables.indexOf(document.activeElement as HTMLElement);
        const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowDown' ? 4 : -4;
        const nextIdx =
          currentIdx === -1
            ? 0
            : (currentIdx + step + focusables.length) % focusables.length;
        focusables[nextIdx]?.focus();
        focusables[nextIdx]?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStream, tvMode]);

  const handlePlay = (item: MediaItem, episode?: Episode, seasonNumber?: number) => {
    const savedProgress = progressMap[item.id];
    let targetEp = episode;
    let targetSeason = seasonNumber;
    let resumeTime = 0;

    if (!targetEp && item.seasons && item.seasons.length > 0) {
      if (savedProgress?.episodeId) {
        for (const s of item.seasons) {
          const found = s.episodes.find((ep) => ep.id === savedProgress.episodeId);
          if (found) {
            targetEp = found;
            targetSeason = s.number;
            resumeTime = savedProgress.currentTime;
            break;
          }
        }
      }
      if (!targetEp) {
        targetEp = item.seasons[0].episodes[0];
        targetSeason = item.seasons[0].number;
      }
    } else if (savedProgress && (!targetEp || savedProgress.episodeId === targetEp.id)) {
      resumeTime = savedProgress.currentTime;
    }

    setInspectedItem(null);
    setActiveStream({
      item,
      episode: targetEp,
      seasonNumber: targetSeason,
      initialTime: resumeTime,
    });
  };

  // Filtered catalog based on active section + OTT platform + region
  const platformRegionFiltered = useMemo(() => {
    return catalogItems.filter((item) => {
      if (selectedPlatform !== 'All' && item.platform !== selectedPlatform) return false;
      if (selectedRegion !== 'All' && item.region !== selectedRegion) return false;
      return true;
    });
  }, [catalogItems, selectedPlatform, selectedRegion]);

  // Hero items dynamically adapt to selected OTT platform
  const heroItems = useMemo(() => {
    const featured = platformRegionFiltered.filter((i) => i.isFeatured || i.backdropImage);
    if (featured.length > 0) return featured.slice(0, 4);
    if (platformRegionFiltered.length > 0) return platformRegionFiltered.slice(0, 3);
    return catalogItems.slice(0, 4);
  }, [catalogItems, platformRegionFiltered]);

  // Continue Watching items sorted by most recently watched
  const continueWatchingItems = useMemo(() => {
    return Object.values(progressMap)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((prog) => catalogItems.find((c) => c.id === prog.mediaId))
      .filter((item): item is MediaItem => Boolean(item));
  }, [catalogItems, progressMap]);

  // Section-filtered grid items for Movies / Series / Live & Anime
  const directoryItems = useMemo(() => {
    let base = platformRegionFiltered;
    if (activeSection === 'movies') {
      base = base.filter((i) => i.type === 'movie');
    } else if (activeSection === 'series') {
      base = base.filter((i) => i.type === 'series');
    } else if (activeSection === 'live') {
      base = base.filter((i) => i.type === 'live' || i.type === 'anime');
    }

    if (selectedGenre !== 'All') {
      base = base.filter((i) => i.genres.includes(selectedGenre));
    }

    return [...base].sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return b.year - a.year;
      return a.title.localeCompare(b.title);
    });
  }, [platformRegionFiltered, activeSection, selectedGenre, sortBy]);

  const availableGenres = useMemo(() => {
    const set = new Set<string>();
    catalogItems.forEach((item) => {
      if (
        (activeSection === 'movies' && item.type === 'movie') ||
        (activeSection === 'series' && item.type === 'series') ||
        (activeSection === 'live' && (item.type === 'live' || item.type === 'anime')) ||
        activeSection === 'home'
      ) {
        item.genres.forEach((g) => set.add(g));
      }
    });
    return ['All', ...Array.from(set).sort()];
  }, [catalogItems, activeSection]);

  const watchlistItems = useMemo(
    () => watchlist.map((id) => catalogItems.find((c) => c.id === id)).filter((i): i is MediaItem => Boolean(i)),
    [catalogItems, watchlist]
  );

  const offlineItems = useMemo(
    () =>
      Object.values(downloads)
        .map((dl) => ({ dl, item: catalogItems.find((c) => c.id === dl.mediaId) }))
        .filter((entry): entry is { dl: typeof entry.dl; item: MediaItem } => Boolean(entry.item)),
    [catalogItems, downloads]
  );

  const isFilteredHome = selectedPlatform !== 'All' || selectedRegion !== 'All';

  return (
    <div className="min-h-screen bg-[#0A0A0C] text-[#F4F4F6] flex flex-col pb-16 md:pb-0">
      <TopNav
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          setSelectedGenre('All');
        }}
        onOpenSearch={() => setSearchOpen(true)}
        watchlistCount={watchlist.length}
      />

      <main className="flex-1">
        {/* Home Experience */}
        {activeSection === 'home' && (
          <>
            <HeroSpotlight
              items={heroItems}
              onPlay={(item) => handlePlay(item)}
              onInspect={(item) => setInspectedItem(item)}
              isInWatchlist={isInWatchlist}
              onToggleWatchlist={toggleWatchlist}
            />

            <PlatformHubBar
              selectedPlatform={selectedPlatform}
              onSelectPlatform={setSelectedPlatform}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
              tvMode={tvMode}
              onOpenAppModal={() => setAppModalOpen(true)}
            />

            {/* Continue Watching (Auto-Resume) */}
            {continueWatchingItems.length > 0 && !isFilteredHome && (
              <MediaRow
                title="Continue Watching"
                subtitle="Pick up right where you left off"
                items={continueWatchingItems}
                onPlay={(item) => handlePlay(item)}
                onInspect={(item) => setInspectedItem(item)}
                isInWatchlist={isInWatchlist}
                onToggleWatchlist={toggleWatchlist}
                progressMap={progressMap}
                layout="landscape"
              />
            )}

            {/* Filtered Grid when a specific OTT Platform or Region is chosen */}
            {isFilteredHome ? (
              <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6">
                <div className="flex items-center justify-between gap-4 mb-5">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                      {selectedPlatform === 'All' ? 'All Platforms' : selectedPlatform}
                      {selectedRegion !== 'All' ? ` · ${selectedRegion}` : ''}
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 mt-0.5 font-mono-num">
                      {platformRegionFiltered.length} titles available
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlatform('All');
                      setSelectedRegion('All');
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#141418] hover:bg-[#1C1C24] border border-white/10 text-xs font-medium text-zinc-300 cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>

                {platformRegionFiltered.length === 0 ? (
                  <div className="py-16 text-center rounded-2xl bg-[#141418] border border-white/[0.06]">
                    <p className="text-sm font-medium text-zinc-300">
                      No titles found for this platform and language combination.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlatform('All');
                        setSelectedRegion('All');
                      }}
                      className="mt-4 min-h-[40px] px-4 py-2 rounded-lg bg-[#E11D48] text-white text-xs font-semibold cursor-pointer"
                    >
                      Show All Catalog
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
                    {platformRegionFiltered.map((item) => (
                      <MediaCard
                        key={item.id}
                        item={item}
                        onPlay={(i) => handlePlay(i)}
                        onInspect={(i) => setInspectedItem(i)}
                        inWatchlist={isInWatchlist(item.id)}
                        onToggleWatchlist={toggleWatchlist}
                        progress={progressMap[item.id]}
                      />
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <>
                <MediaRow
                  title="Top 10 Trending Today"
                  subtitle="Most-watched across Netflix, Prime Video, Hotstar, JioCinema & SonyLIV"
                  items={catalogItems.filter((i) => i.topTenRank !== undefined).sort(
                    (a, b) => (a.topTenRank || 99) - (b.topTenRank || 99)
                  )}
                  onPlay={(item) => handlePlay(item)}
                  onInspect={(item) => setInspectedItem(item)}
                  isInWatchlist={isInWatchlist}
                  onToggleWatchlist={toggleWatchlist}
                  progressMap={progressMap}
                  showRanks
                />

                <MediaRow
                  title="Bollywood & South Hindi Dubbed"
                  subtitle="Regional blockbusters and Mumbai neo-noir originals"
                  items={catalogItems.filter(
                    (i) => i.region === 'Bollywood' || i.region === 'South Dubbed'
                  )}
                  onPlay={(item) => handlePlay(item)}
                  onInspect={(item) => setInspectedItem(item)}
                  isInWatchlist={isInWatchlist}
                  onToggleWatchlist={toggleWatchlist}
                  progressMap={progressMap}
                />

                <MediaRow
                  title="Global Originals & Prestige Cinema"
                  subtitle="4K UHD premieres from Netflix, Max, Apple TV+ & Prime Video"
                  items={catalogItems.filter(
                    (i) => i.region === 'Hollywood' || i.platform === 'Apple TV+' || i.platform === 'Max'
                  )}
                  onPlay={(item) => handlePlay(item)}
                  onInspect={(item) => setInspectedItem(item)}
                  isInWatchlist={isInWatchlist}
                  onToggleWatchlist={toggleWatchlist}
                  progressMap={progressMap}
                />

                <MediaRow
                  title="Anime & K-Drama Vault"
                  subtitle="Simulcast Japanese anime (Sub & Dub) and Korean thrillers"
                  items={catalogItems.filter(
                    (i) => i.region === 'Anime' || i.region === 'K-Drama'
                  )}
                  onPlay={(item) => handlePlay(item)}
                  onInspect={(item) => setInspectedItem(item)}
                  isInWatchlist={isInWatchlist}
                  onToggleWatchlist={toggleWatchlist}
                  progressMap={progressMap}
                />

                <MediaRow
                  title="Live Sports & 24/7 Channels"
                  subtitle="Instant multi-server broadcast streams"
                  items={catalogItems.filter((i) => i.type === 'live')}
                  onPlay={(item) => handlePlay(item)}
                  onInspect={(item) => setInspectedItem(item)}
                  isInWatchlist={isInWatchlist}
                  onToggleWatchlist={toggleWatchlist}
                  progressMap={progressMap}
                  layout="landscape"
                />
              </>
            )}
          </>
        )}

        {/* Movies / Web Series / Live & Anime Directory Views */}
        {(activeSection === 'movies' || activeSection === 'series' || activeSection === 'live') && (
          <>
            <PlatformHubBar
              selectedPlatform={selectedPlatform}
              onSelectPlatform={setSelectedPlatform}
              selectedRegion={selectedRegion}
              onSelectRegion={setSelectedRegion}
              tvMode={tvMode}
              onOpenAppModal={() => setAppModalOpen(true)}
            />

            <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    {activeSection === 'movies'
                      ? 'Feature Movies'
                      : activeSection === 'series'
                      ? 'Web Series'
                      : 'Live Channels & Anime'}
                  </h1>
                  <p className="text-sm text-zinc-400 mt-1 font-mono-num">
                    {directoryItems.length} titles ready to stream
                  </p>
                </div>

                {/* Genre + Sort Toolbar */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 overflow-x-auto carousel-scroll">
                    {availableGenres.map((genre) => (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => setSelectedGenre(genre)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selectedGenre === genre
                            ? 'bg-white text-[#0A0A0C] font-semibold'
                            : 'bg-[#141418] text-zinc-300 border border-white/[0.08] hover:text-white'
                        }`}
                      >
                        {genre}
                      </button>
                    ))}
                  </div>

                  <select
                    aria-label="Sort titles"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'rating' | 'newest' | 'title')}
                    className="min-h-[38px] px-3 rounded-lg bg-[#141418] border border-white/10 text-xs font-medium text-zinc-200 cursor-pointer"
                  >
                    <option value="rating">Top Rated</option>
                    <option value="newest">Newest First</option>
                    <option value="title">Title A–Z</option>
                  </select>
                </div>
              </div>

              {directoryItems.length === 0 ? (
                <div className="py-16 text-center rounded-2xl bg-[#141418] border border-white/[0.06]">
                  <p className="text-sm font-medium text-zinc-300">
                    No matching titles under this filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlatform('All');
                      setSelectedRegion('All');
                      setSelectedGenre('All');
                    }}
                    className="mt-4 min-h-[40px] px-4 py-2 rounded-lg bg-[#E11D48] text-white text-xs font-semibold cursor-pointer"
                  >
                    Clear Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
                  {directoryItems.map((item) => (
                    <MediaCard
                      key={item.id}
                      item={item}
                      onPlay={(i) => handlePlay(i)}
                      onInspect={(i) => setInspectedItem(i)}
                      inWatchlist={isInWatchlist(item.id)}
                      onToggleWatchlist={toggleWatchlist}
                      progress={progressMap[item.id]}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Personal Library: Watchlist, Continue Watching & Offline Downloads */}
        {activeSection === 'mylist' && (
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  My Library
                </h1>
                <p className="text-sm text-zinc-400 mt-1">
                  Saved watchlist, auto-resume history, and offline downloads stored on this device.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAppModalOpen(true)}
                className="min-h-[42px] px-4 py-2 rounded-lg bg-[#141418] hover:bg-[#1C1C24] border border-white/10 text-xs sm:text-sm font-medium text-zinc-200 cursor-pointer self-start sm:self-auto"
              >
                Install Mobile / Desktop App
              </button>
            </div>

            {/* Watchlist Grid */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <BookmarkCheck className="w-5 h-5 text-[#E11D48]" />
                <h2 className="font-display text-lg font-bold text-white">
                  Saved Watchlist ({watchlistItems.length})
                </h2>
              </div>

              {watchlistItems.length === 0 ? (
                <div className="p-8 rounded-xl bg-[#141418] border border-white/[0.07] text-center">
                  <p className="text-sm text-zinc-300">Your watchlist is currently empty.</p>
                  <button
                    type="button"
                    onClick={() => setActiveSection('home')}
                    className="mt-3 min-h-[40px] px-4 py-2 rounded-lg bg-[#E11D48] text-white text-xs font-semibold cursor-pointer"
                  >
                    Explore Catalog
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
                  {watchlistItems.map((item) => (
                    <MediaCard
                      key={item.id}
                      item={item}
                      onPlay={(i) => handlePlay(i)}
                      onInspect={(i) => setInspectedItem(i)}
                      inWatchlist
                      onToggleWatchlist={toggleWatchlist}
                      progress={progressMap[item.id]}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Continue Watching Management */}
            {continueWatchingItems.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-white/[0.06]">
                <h2 className="font-display text-lg font-bold text-white">
                  Resume History ({continueWatchingItems.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {continueWatchingItems.map((item) => {
                    const prog = progressMap[item.id];
                    const pct = prog && prog.duration > 0 ? Math.round((prog.currentTime / prog.duration) * 100) : 0;
                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl bg-[#141418] border border-white/[0.07] flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-white truncate">{item.title}</h3>
                          <p className="text-xs text-zinc-400 font-mono-num mt-0.5">
                            {item.platform} · {pct}% watched
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handlePlay(item)}
                            className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#E11D48] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Resume</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeProgress(item.id)}
                            className="min-h-[38px] min-w-[38px] rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
                            aria-label={`Clear watch history for ${item.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Offline Downloads */}
            <div className="space-y-4 pt-4 border-t border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-[#E11D48]" />
                <h2 className="font-display text-lg font-bold text-white">
                  Offline Downloads ({offlineItems.length})
                </h2>
              </div>

              {offlineItems.length === 0 ? (
                <p className="text-sm text-zinc-400">
                  Open any title and select Save Offline to watch without an internet connection.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {offlineItems.map(({ dl, item }) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-[#141418] border border-white/[0.07] flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-white truncate">{item.title}</h3>
                        <p className="text-xs text-zinc-400 font-mono-num mt-0.5">
                          {dl.quality} · {dl.sizeMb} MB · Ready offline
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handlePlay(item)}
                          className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white text-[#0A0A0C] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Play Offline</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeOfflineDownload(item.id)}
                          className="min-h-[38px] min-w-[38px] rounded-lg bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
                          aria-label={`Delete offline copy of ${item.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-white/[0.06] mt-12 py-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="font-display text-base font-bold text-white">todaysmovie</span>
            <p className="text-xs text-zinc-500">
              Unified Web & Mobile OTT streaming hub across {PLATFORMS.length} platforms.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-zinc-400">
            <button
              type="button"
              onClick={() => setAppModalOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Install Web & Mobile App
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Global Search
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('mylist')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Offline Library
            </button>
            <a
              href="/api/download-zip"
              download="todaysmovie.zip"
              className="hover:text-white transition-colors"
            >
              Download Zip
            </a>
          </div>
        </div>
      </footer>

      <MobileBottomNav
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec);
          setSelectedGenre('All');
        }}
      />

      <OfflineIndicator />

      <SearchOverlay
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onInspect={(item) => setInspectedItem(item)}
        onPlay={(item) => handlePlay(item)}
        recentSearches={recentSearches}
        onRecordSearch={addRecentSearch}
      />

      <DetailModal
        item={inspectedItem}
        onClose={() => setInspectedItem(null)}
        onPlay={handlePlay}
        inWatchlist={inspectedItem ? isInWatchlist(inspectedItem.id) : false}
        onToggleWatchlist={toggleWatchlist}
        progress={inspectedItem ? progressMap[inspectedItem.id] : undefined}
        offlineDownload={inspectedItem ? downloads[inspectedItem.id] : undefined}
        onSaveOffline={saveOfflineDownload}
        onRemoveOffline={removeOfflineDownload}
      />

      <AppPlatformModal
        isOpen={appModalOpen}
        onClose={() => setAppModalOpen(false)}
        tvMode={tvMode}
        onToggleTvMode={setTvMode}
      />

      {activeStream && (
        <CinemaPlayer
          item={activeStream.item}
          episode={activeStream.episode}
          seasonNumber={activeStream.seasonNumber}
          initialTime={activeStream.initialTime}
          onClose={() => setActiveStream(null)}
          onSaveProgress={saveProgress}
          onSelectEpisode={(ep, sNum) =>
            setActiveStream((prev) =>
              prev ? { ...prev, episode: ep, seasonNumber: sNum, initialTime: 0 } : null
            )
          }
        />
      )}
    </div>
  );
}
