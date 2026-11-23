import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Geolocation, type Position } from '@capacitor/geolocation';
import { errorMessage } from './errorMessage';

// @capacitor/geolocation: GPS del telefono.
//  - getCurrent: una lectura (getCurrentPosition)
//  - startWatching / stopWatching: seguimiento continuo (watchPosition)
export function useGeolocation() {
  const [position, setPosition] = useState<Position | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [watching, setWatching] = useState(false);
  const watchId = useRef<string | null>(null);

  const ensurePermission = async () => {
    if (!Capacitor.isNativePlatform()) return;
    const status = await Geolocation.requestPermissions();
    if (status.location !== 'granted') throw new Error('Permiso de ubicacion denegado');
  };

  const getCurrent = useCallback(async () => {
    try {
      await ensurePermission();
      setPosition(await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 }));
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  const startWatching = useCallback(async () => {
    if (watchId.current) return;
    try {
      await ensurePermission();
      watchId.current = await Geolocation.watchPosition({ enableHighAccuracy: true }, (pos, err) => {
        if (err) setError(errorMessage(err));
        else if (pos) {
          setPosition(pos);
          setError(null);
        }
      });
      setWatching(true);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, []);

  const stopWatching = useCallback(async () => {
    if (!watchId.current) return;
    const id = watchId.current;
    watchId.current = null;
    await Geolocation.clearWatch({ id });
    setWatching(false);
  }, []);

  // Al desmontar se cierra el seguimiento (si no, sigue gastando GPS).
  useEffect(
    () => () => {
      if (watchId.current) Geolocation.clearWatch({ id: watchId.current });
    },
    [],
  );

  return { position, error, watching, getCurrent, startWatching, stopWatching };
}
