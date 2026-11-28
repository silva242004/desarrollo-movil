import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { GPS_TIMEOUT_MS } from '../helpers/constants';
import type { Coords } from '../helpers/types';
import type { PointData } from '../helpers/openMeteo';
import { useWeather } from '../hooks/useWeather';

export type LocationErrorKind = 'denied' | 'denied-forever' | 'disabled' | 'timeout' | 'unavailable';

export interface LocationError {
  kind: LocationErrorKind;
  message: string;
}

export interface LocationContextValue {
  coords: Coords | null;
  locating: boolean;
  error: LocationError | null;
  weather: PointData | null;
  weatherLoading: boolean;
  weatherError: string | null;
  locate: () => Promise<Coords | null>;
  retryWeather: () => void;
  locateCount: number;
}

export const LocationContext = createContext<LocationContextValue | null>(null);

const MESSAGES: Record<LocationErrorKind, string> = {
  denied: 'Necesitamos tu ubicación para ubicarte en el mapa y crear reportes. Toca Reintentar y elige "Permitir".',
  'denied-forever':
    'El permiso de ubicación está bloqueado. Actívalo en Ajustes > Aplicaciones > UAO Where > Permisos > Ubicación y vuelve a intentar.',
  disabled: 'La ubicación del teléfono está apagada. Actívala desde los ajustes rápidos y vuelve a intentar.',
  timeout: 'No obtuvimos señal GPS a tiempo. Acércate a una zona abierta y vuelve a intentar.',
  unavailable: 'No se pudo obtener tu ubicación. Vuelve a intentar.',
};

const fail = (kind: LocationErrorKind): LocationError => ({ kind, message: MESSAGES[kind] });

function classify(err: unknown): LocationError {
  const e = err as { code?: unknown; message?: string };
  const text = `${String(e?.code ?? '')} ${e?.message ?? ''}`;
  // Códigos web de GeolocationPositionError (1 y 3) y códigos OS-PLUG-GLOC-XXXX del plugin nativo.
  if (e?.code === 1 || /GLOC-0003|denied/i.test(text)) return fail('denied');
  if (e?.code === 3 || /GLOC-0010|time ?out|in time/i.test(text)) return fail('timeout');
  if (/GLOC-00(07|09|16|17)|not enabled|turned off/i.test(text)) return fail('disabled');
  return fail('unavailable');
}

const isGranted = (s: { location: string; coarseLocation: string }) =>
  s.location === 'granted' || s.coarseLocation === 'granted';

async function ensurePermission(): Promise<LocationError | null> {
  if (!Capacitor.isNativePlatform()) return null;

  const before = await Geolocation.checkPermissions();
  if (isGranted(before)) return null;

  // Siempre se pide: un permiso "solo esta vez" vencido también se reporta como 'denied'.
  const after = await Geolocation.requestPermissions();
  if (isGranted(after)) return null;
  // Tras pedirlo, 'denied' significa que Android ya no muestra el diálogo (bloqueado).
  return after.location === 'denied' ? fail('denied-forever') : fail('denied');
}

export function LocationProvider({ children }: { children: ReactNode }) {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<LocationError | null>(null);
  const [locateCount, setLocateCount] = useState(0);
  const weather = useWeather();
  const { load } = weather;

  const locate = useCallback(async () => {
    setLocating(true);
    setError(null);
    try {
      const permError = await ensurePermission();
      if (permError) {
        setError(permError);
        return null;
      }
      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: GPS_TIMEOUT_MS,
        maximumAge: 0,
      });
      const next: Coords = {
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
      setCoords(next);
      setLocateCount((n) => n + 1);
      load(next.lat, next.lon);
      return next;
    } catch (err) {
      setError(classify(err));
      return null;
    } finally {
      setLocating(false);
    }
  }, [load]);

  const retryWeather = useCallback(() => {
    if (coords) load(coords.lat, coords.lon);
  }, [coords, load]);

  const value = useMemo(
    () => ({
      coords,
      locating,
      error,
      weather: weather.data,
      weatherLoading: weather.loading,
      weatherError: weather.error,
      locate,
      retryWeather,
      locateCount,
    }),
    [coords, locating, error, weather.data, weather.loading, weather.error, locate, retryWeather, locateCount]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}
