import type { Place } from '../types';
import { haversine } from '../utils/geo';

// Servicio para la API de OpenCage (Clase 08: "crear servicios para llamar
// APIs" con fetch). La clave va en .env como VITE_OPENCAGE_KEY.
const BASE_URL = 'https://api.opencagedata.com/geocode/v1/json';
const KEY = import.meta.env.VITE_OPENCAGE_KEY as string | undefined;

export const hasOpenCageKey = Boolean(KEY);

interface OpenCageResponse {
  results: {
    formatted: string;
    geometry: { lat: number; lng: number };
    components?: Record<string, string>;
  }[];
}

async function request(params: Record<string, string>): Promise<OpenCageResponse> {
  if (!KEY) throw new Error('Falta VITE_OPENCAGE_KEY en el archivo .env');
  const url = new URL(BASE_URL);
  Object.entries({ ...params, key: KEY, language: 'es', no_annotations: '1' }).forEach(([k, v]) =>
    url.searchParams.set(k, v),
  );
  const response = await fetch(url);
  if (!response.ok) throw new Error(`OpenCage respondio ${response.status}`);
  return (await response.json()) as OpenCageResponse;
}

// Coordenadas -> direccion legible.
export async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  const data = await request({ q: `${lat},${lng}`, limit: '1' });
  return data.results[0]?.formatted ?? null;
}

// Lugares cercanos: busca un texto ("cafe", "farmacia"...) dando prioridad
// a lo que este cerca de la posicion (parametro proximity) y ordena por
// distancia real.
export async function nearbyPlaces(lat: number, lng: number, query: string): Promise<Place[]> {
  const data = await request({ q: query, proximity: `${lat},${lng}`, limit: '10' });
  return data.results
    .map((r) => ({
      name: r.formatted,
      lat: r.geometry.lat,
      lng: r.geometry.lng,
      distance: haversine({ lat, lng }, { lat: r.geometry.lat, lng: r.geometry.lng }),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 8);
}
