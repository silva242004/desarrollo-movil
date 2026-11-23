import { useCallback, useEffect, useRef, useState } from 'react';
import { PAGE_SIZE, searchGifs } from '../services/giphy';
import type { Gif, Rating } from '../types';

interface State {
  gifs: Gif[];
  total: number;
  nextOffset: number; // offset de la siguiente pagina (lo que ya devolvio la API)
  loading: boolean;
  error: string | null;
}

const EMPTY: State = { gifs: [], total: 0, nextOffset: 0, loading: false, error: null };

// Busca GIFs cada vez que cambia el texto (ya con debounce) o el rating, y
// permite cargar mas paginas con loadMore (scroll infinito).
export function useGifSearch(query: string, rating: Rating) {
  const [state, setState] = useState<State>(EMPTY);
  const controllerRef = useRef<AbortController | null>(null);
  const term = query.trim();

  const run = useCallback(
    async (offset: number) => {
      // Cancela la peticion anterior si el usuario sigue escribiendo.
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const res = await searchGifs({ query: term, offset, rating, signal: controller.signal });
        setState((s) => {
          const base = offset === 0 ? [] : s.gifs;
          // GIPHY a veces repite un GIF entre paginas: se filtran por id.
          const seen = new Set(base.map((g) => g.id));
          const fresh = res.data.filter((g) => !seen.has(g.id));
          return {
            gifs: [...base, ...fresh],
            total: res.pagination.total_count,
            nextOffset: offset + res.data.length,
            loading: false,
            error: null,
          };
        });
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setState((s) => ({ ...s, loading: false, error: (err as Error).message }));
      }
    },
    [term, rating]
  );

  useEffect(() => {
    if (!term) {
      controllerRef.current?.abort();
      setState(EMPTY);
      return;
    }
    run(0);
  }, [term, run]);

  useEffect(() => () => controllerRef.current?.abort(), []);

  // GIPHY no acepta offset mayor a 4999.
  const hasMore = state.nextOffset > 0 && state.nextOffset < state.total && state.nextOffset <= 4999;

  const loadMore = useCallback(async () => {
    if (!term || state.loading || !hasMore) return;
    await run(state.nextOffset);
  }, [term, state.loading, state.nextOffset, hasMore, run]);

  const retry = useCallback(() => run(0), [run]);

  return { ...state, hasMore, loadMore, retry, pageSize: PAGE_SIZE };
}
