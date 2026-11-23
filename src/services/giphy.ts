import type { GiphySearchResponse, Rating } from '../types';

// La API key se lee del .env (VITE_GIPHY_KEY). Vite solo expone al
// navegador las variables que empiezan por VITE_.
export const GIPHY_KEY: string = import.meta.env.VITE_GIPHY_KEY ?? '';

const BASE_URL = 'https://api.giphy.com/v1/gifs';
export const PAGE_SIZE = 24;

export interface SearchOptions {
  query: string;
  offset?: number;
  rating?: Rating;
  lang?: string;
  signal?: AbortSignal;
}

export class GiphyError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'GiphyError';
    this.status = status;
  }
}

// Search endpoint: https://developers.giphy.com/docs/api/endpoint#search
// Se llama con fetch, armando los parametros con URLSearchParams como en la
// diapositiva del challenge.
export async function searchGifs({
  query,
  offset = 0,
  rating = 'g',
  lang = 'es',
  signal,
}: SearchOptions): Promise<GiphySearchResponse> {
  if (!GIPHY_KEY) {
    throw new GiphyError('Falta la API key de GIPHY (VITE_GIPHY_KEY en el archivo .env).');
  }

  const params = new URLSearchParams({
    api_key: GIPHY_KEY,
    q: query,
    limit: String(PAGE_SIZE),
    offset: String(offset),
    rating,
    lang,
  });

  let resp: Response;
  try {
    resp = await fetch(`${BASE_URL}/search?${params}`, { signal });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new GiphyError('No se pudo conectar con GIPHY. Revisa tu conexion a internet.');
  }

  if (!resp.ok) {
    if (resp.status === 401 || resp.status === 403) {
      throw new GiphyError('GIPHY rechazo la API key. Revisa VITE_GIPHY_KEY en el .env.', resp.status);
    }
    if (resp.status === 429) {
      throw new GiphyError('Se alcanzo el limite de peticiones de GIPHY. Intenta en un rato.', resp.status);
    }
    throw new GiphyError(`GIPHY respondio con error ${resp.status}.`, resp.status);
  }

  return (await resp.json()) as GiphySearchResponse;
}
