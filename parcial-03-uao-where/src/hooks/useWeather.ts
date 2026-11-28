import { useCallback, useRef, useState } from 'react';
import { getPointData, type PointData } from '../helpers/openMeteo';

export function useWeather() {
  const [data, setData] = useState<PointData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const load = useCallback(async (lat: number, lon: number) => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    setData(null);
    try {
      const result = await getPointData(lat, lon);
      if (id === requestId.current) setData(result);
    } catch (err) {
      if (id === requestId.current) setError(err instanceof Error ? err.message : 'No se pudo consultar el clima.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, []);

  return { data, loading, error, load };
}
