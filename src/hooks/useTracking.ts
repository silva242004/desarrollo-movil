import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALERT_COOLDOWN_MS,
  AUTO_STOP_MS,
  BATTERY_CHECK_MS,
  FAST_SPEED_MS,
  LOW_BATTERY_LEVEL,
  MIN_STEP_METERS,
  MOVING_STEP_METERS,
  STILL_LIMIT_MS,
} from '../config';
import type { AppEvent, Track, TrackPoint } from '../types';
import { formatDistance, haversine, totalDistance } from '../utils/geo';
import { useBattery } from './useBattery';
import { useFilesystem } from './useFilesystem';
import { useGeolocation } from './useGeolocation';
import { useHaptics } from './useHaptics';
import { useMotionDetector } from './useMotionDetector';
import { useNetwork } from './useNetwork';
import { useNotifier } from './useNotifier';

// Hook principal del Challenge 08: junta los sensores de las clases 06-08 y
// decide cuando iniciar/detener el tracking y cuando avisar al usuario.
//
//  - GPS (useGeolocation) .............. puntos del recorrido
//  - Haptics ........................... vibra al iniciar
//  - Device (bateria) .................. detiene el tracking con bateria baja
//  - Motion (acelerometro) ............. modo automatico: inicia/detiene segun movimiento
//  - Network ........................... alerta si se pierde la conexion
//  - Filesystem ........................ guarda el recorrido en un JSON al detener
//  - Local notifications ............... alertas inteligentes
export function useTracking() {
  const { connected } = useNetwork();
  const { level: batteryLevel, charging } = useBattery(BATTERY_CHECK_MS);
  const { position, error: gpsError, getCurrent, startWatching, stopWatching } = useGeolocation();
  const haptics = useHaptics();
  const { notify } = useNotifier();
  const { saveTrack } = useFilesystem();

  const [auto, setAuto] = useState(false);
  const { moving } = useMotionDetector(auto);

  const [tracking, setTracking] = useState(false);
  const [points, setPoints] = useState<TrackPoint[]>([]);
  const [events, setEvents] = useState<AppEvent[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [lastSaved, setLastSaved] = useState<Track | null>(null);

  // Refs: valores que los efectos y callbacks necesitan leer al instante,
  // sin esperar a un nuevo render.
  const trackingRef = useRef(false);
  const pointsRef = useRef<TrackPoint[]>([]);
  const startedAt = useRef(0);
  const lastMoveAt = useRef(0);
  const anchor = useRef<TrackPoint | null>(null);
  const lastAlert = useRef<Record<string, number>>({});

  const log = useCallback((text: string) => {
    setEvents((prev) => [{ id: Date.now() + Math.random(), time: Date.now(), text }, ...prev].slice(0, 30));
  }, []);

  // Notificacion inteligente: se envia una vez y no se repite hasta pasado
  // el tiempo de espera (para no spamear al usuario).
  const alertOnce = useCallback(
    (key: string, title: string, body: string) => {
      const last = lastAlert.current[key] ?? 0;
      if (Date.now() - last < ALERT_COOLDOWN_MS) return;
      lastAlert.current[key] = Date.now();
      log(`${title}: ${body}`);
      notify(title, body);
    },
    [log, notify],
  );

  // Al abrir la pantalla se pide la posicion actual para centrar el mapa.
  useEffect(() => {
    getCurrent();
  }, [getCurrent]);

  const start = useCallback(
    async (reason: 'manual' | 'auto' = 'manual') => {
      if (trackingRef.current) return;
      trackingRef.current = true;
      startedAt.current = Date.now();
      lastMoveAt.current = Date.now();
      anchor.current = null;
      pointsRef.current = [];
      setPoints([]);
      setLastSaved(null);
      setNow(Date.now());
      setTracking(true);
      haptics.vibrate(300); // vibra al iniciar
      log(reason === 'auto' ? 'Tracking iniciado (movimiento detectado)' : 'Tracking iniciado');
      await startWatching();
    },
    [haptics, log, startWatching],
  );

  const stop = useCallback(
    async (reason = 'manual') => {
      if (!trackingRef.current) return;
      trackingRef.current = false;
      setTracking(false);
      await stopWatching();

      const pts = pointsRef.current;
      if (pts.length < 2) {
        log(`Tracking detenido (${reason}). Muy pocos puntos para guardar.`);
        return;
      }
      const track: Track = {
        id: String(startedAt.current),
        startedAt: startedAt.current,
        endedAt: Date.now(),
        distance: totalDistance(pts),
        points: pts,
        stopReason: reason,
      };
      try {
        await saveTrack(track);
        setLastSaved(track);
        log(`Recorrido guardado en JSON: ${formatDistance(track.distance)} (${reason})`);
      } catch {
        log('No se pudo guardar el recorrido');
      }
    },
    [log, saveTrack, stopWatching],
  );

  // Cada posicion nueva del GPS se convierte en un punto del recorrido.
  useEffect(() => {
    if (!trackingRef.current || !position) return;
    if (position.timestamp < startedAt.current) return; // lectura vieja, anterior al inicio
    const point: TrackPoint = {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      time: position.timestamp,
      speed: position.coords.speed,
    };
    const last = pointsRef.current[pointsRef.current.length - 1];
    if (last && haversine(last, point) < MIN_STEP_METERS) return; // ruido del GPS
    pointsRef.current = [...pointsRef.current, point];
    setPoints(pointsRef.current);

    // "Hubo movimiento real" = se alejo MOVING_STEP_METERS del ultimo ancla.
    if (!anchor.current || haversine(anchor.current, point) >= MOVING_STEP_METERS) {
      anchor.current = point;
      lastMoveAt.current = Date.now();
    }
    if (point.speed !== null && point.speed > FAST_SPEED_MS) {
      alertOnce('fast', 'Movimiento rapido', `Te mueves a ${Math.round(point.speed * 3.6)} km/h`);
    }
  }, [position, alertOnce]);

  // Reloj (tiempo transcurrido) + alerta de "mucho tiempo sin moverse".
  useEffect(() => {
    if (!tracking) return;
    const id = setInterval(() => {
      setNow(Date.now());
      if (Date.now() - lastMoveAt.current > STILL_LIMIT_MS) {
        alertOnce('still', 'Sin movimiento', `Llevas ${Math.round(STILL_LIMIT_MS / 60000)} minutos sin moverte`);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [tracking, alertOnce]);

  // Bateria baja: se detiene el tracking (y se guarda lo recorrido).
  useEffect(() => {
    if (tracking && batteryLevel !== null && batteryLevel <= LOW_BATTERY_LEVEL && !charging) {
      alertOnce('battery', 'Bateria baja', `Bateria al ${Math.round(batteryLevel * 100)}%: tracking detenido`);
      stop('bateria baja');
    }
  }, [tracking, batteryLevel, charging, alertOnce, stop]);

  // Se pierde la conexion con el tracking activo: se avisa (el recorrido
  // sigue guardandose porque el GPS no necesita internet).
  const wasConnected = useRef(true);
  useEffect(() => {
    if (wasConnected.current && !connected && trackingRef.current) {
      alertOnce('offline', 'Sin conexion', 'Se perdio internet; el recorrido se sigue guardando en el telefono');
    }
    wasConnected.current = connected;
  }, [connected, alertOnce]);

  // Modo automatico: el acelerometro decide. Si se mueve y no hay tracking,
  // inicia; si esta quieto AUTO_STOP_MS mientras hay tracking, se detiene.
  useEffect(() => {
    if (!auto) return;
    if (moving) {
      if (!trackingRef.current) start('auto');
      return;
    }
    if (!tracking) return;
    const timer = setTimeout(() => stop('sin movimiento'), AUTO_STOP_MS);
    return () => clearTimeout(timer);
  }, [auto, moving, tracking, start, stop]);

  const distance = useMemo(() => totalDistance(points), [points]);
  const elapsed = tracking
    ? now - startedAt.current
    : lastSaved
      ? lastSaved.endedAt - lastSaved.startedAt
      : 0;

  return {
    connected,
    batteryLevel,
    charging,
    position,
    gpsError,
    tracking,
    points,
    distance,
    elapsed,
    auto,
    setAuto,
    moving,
    events,
    lastSaved,
    startTracking: () => start('manual'),
    stopTracking: () => stop('manual'),
  };
}
