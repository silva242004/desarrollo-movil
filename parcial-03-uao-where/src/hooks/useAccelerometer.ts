import { useCallback, useEffect, useRef, useState } from 'react';
import { Motion } from '@capacitor/motion';
import type { PluginListenerHandle } from '@capacitor/core';
import { useIonViewWillLeave } from '@ionic/react';
import { ACCEL_CAPTURE_MS } from '../helpers/constants';
import type { AccelSample } from '../helpers/types';

export type CaptureStatus = 'idle' | 'capturing' | 'done' | 'error';

const isValid = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

async function askIosPermission() {
  const DME = (globalThis as { DeviceMotionEvent?: { requestPermission?: () => Promise<string> } })
    .DeviceMotionEvent;
  if (typeof DME?.requestPermission === 'function') {
    const res = await DME.requestPermission();
    if (res !== 'granted') throw new Error('Permiso de movimiento denegado.');
  }
}

export function useAccelerometer(durationMs = ACCEL_CAPTURE_MS) {
  const [status, setStatus] = useState<CaptureStatus>('idle');
  const [live, setLive] = useState<AccelSample | null>(null);
  const [sample, setSample] = useState<AccelSample | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handle = useRef<PluginListenerHandle | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  const last = useRef<AccelSample | null>(null);
  const run = useRef(0);

  const stop = useCallback(() => {
    run.current++;
    if (timer.current) clearTimeout(timer.current);
    if (ticker.current) clearInterval(ticker.current);
    timer.current = null;
    ticker.current = null;
    handle.current?.remove();
    handle.current = null;
  }, []);

  const capture = useCallback(async () => {
    stop();
    const myRun = run.current;
    last.current = null;
    setSample(null);
    setLive(null);
    setError(null);
    setProgress(0);
    setStatus('capturing');

    try {
      await askIosPermission();
      const h = await Motion.addListener('accel', (event) => {
        // accelerationIncludingGravity porque `acceleration` llega null en varios Android.
        const a = event.accelerationIncludingGravity;
        if (!a || !isValid(a.x) || !isValid(a.y) || !isValid(a.z)) return;
        last.current = { x: a.x, y: a.y, z: a.z };
        setLive(last.current);
      });
      if (myRun !== run.current) {
        h.remove();
        return;
      }
      handle.current = h;
    } catch (err) {
      stop();
      setStatus('error');
      setError(err instanceof Error ? err.message : 'No se pudo acceder al acelerómetro.');
      return;
    }

    const start = Date.now();
    ticker.current = setInterval(() => setProgress(Math.min(1, (Date.now() - start) / durationMs)), 100);
    timer.current = setTimeout(() => {
      stop();
      setProgress(1);
      if (last.current) {
        setSample(last.current);
        setStatus('done');
      } else {
        setStatus('error');
        setError('No llegaron lecturas del acelerómetro. Mueve el teléfono y vuelve a capturar.');
      }
    }, durationMs);
  }, [durationMs, stop]);

  const reset = useCallback(() => {
    stop();
    last.current = null;
    setSample(null);
    setLive(null);
    setProgress(0);
    setError(null);
    setStatus('idle');
  }, [stop]);

  useEffect(() => stop, [stop]);

  // Ionic deja la página montada al salir, así que la limpieza del useEffect llegaría tarde.
  useIonViewWillLeave(() => {
    if (!handle.current) return;
    stop();
    if (last.current) {
      setSample(last.current);
      setStatus('done');
    } else {
      setStatus('idle');
    }
  });

  return { status, live, sample, progress, error, capture, reset };
}
