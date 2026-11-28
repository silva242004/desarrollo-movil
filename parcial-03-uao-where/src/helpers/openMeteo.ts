import { API_TIMEOUT_MS } from './constants';

export interface PointData {
  temperatura_c: number;
  humedad_pct: number;
  elevation: number;
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Open-Meteo respondió ${res.status}`);
  return res.json() as Promise<T>;
}

interface ForecastResponse {
  current?: { temperature_2m?: number; relative_humidity_2m?: number };
}

interface ElevationResponse {
  elevation?: number[];
}

export async function getPointData(lat: number, lon: number): Promise<PointData> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  const q = `latitude=${lat}&longitude=${lon}`;

  try {
    const [forecast, elev] = await Promise.all([
      getJson<ForecastResponse>(
        `https://api.open-meteo.com/v1/forecast?${q}&current=temperature_2m,relative_humidity_2m`,
        controller.signal
      ),
      getJson<ElevationResponse>(`https://api.open-meteo.com/v1/elevation?${q}`, controller.signal),
    ]);

    const data: PointData = {
      temperatura_c: Number(forecast.current?.temperature_2m),
      humedad_pct: Number(forecast.current?.relative_humidity_2m),
      elevation: Number(elev.elevation?.[0]),
    };
    if (!Object.values(data).every(Number.isFinite)) {
      throw new Error('Open-Meteo devolvió datos incompletos.');
    }
    return data;
  } catch (err) {
    if (controller.signal.aborted) throw new Error('El servicio de clima tardó demasiado en responder.');
    if (err instanceof TypeError) throw new Error('No se pudo consultar el clima. Revisa tu conexión.');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
