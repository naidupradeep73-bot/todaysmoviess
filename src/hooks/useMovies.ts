import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { MediaItem } from '../types/media';

interface MovieRow {
  id: string | number;
  created_at?: string | null;
  title?: string | null;
  description?: string | null;
  poster_url?: string | null;
  video_url?: string | null;
  category?: string | null;
}

export function useMovies() {
  const [movies, setMovies] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchMovies() {
      try {
        const { data, error } = await supabase
          .from('movies')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Supabase movie loading error:', error.message);
          return;
        }

        const rows = (data ?? []) as MovieRow[];

        const formattedMovies: MediaItem[] = rows.map((movie) => {
          const releaseYear = movie.created_at
            ? new Date(movie.created_at).getFullYear()
            : new Date().getFullYear();

          return {
            id: String(movie.id),
            title: movie.title?.trim() || 'Untitled',
            tagline: movie.description || '',
            description: movie.description || '',
            type: 'movie',
            platform: 'MX Player',
            genres: movie.category ? [movie.category] : [],
            year: Number.isNaN(releaseYear) ? new Date().getFullYear() : releaseYear,
            rating: 0,
            maturity: 'U',
            duration: 'Unknown',
            durationSeconds: 0,
            quality: '1080p HD',
            languages: ['English'],
            cast: [],
            director: 'Unknown',
            region: 'Hollywood',
            posterImage: movie.poster_url || undefined,
            backdropImage: movie.poster_url || undefined,
            artwork: {
              palette: ['#141414', '#252525', '#444444'],
              motif: 'noir',
            },
            servers: movie.video_url
              ? [
                  {
                    id: `server-${movie.id}`,
                    label: 'Main Server',
                    url: movie.video_url,
                    maxQuality: '1080p',
                  },
                ]
              : [],
            subtitles: [],
          };
        });

        if (active) {
          setMovies(formattedMovies);
        }
      } catch (error) {
        console.error('Unexpected movie loading error:', error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMovies();

    return () => {
      active = false;
    };
  }, []);

  return { movies, loading };
}
