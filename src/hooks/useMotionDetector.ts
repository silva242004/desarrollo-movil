import { useEffect, useState } from 'react';
import { Motion } from '@capacitor/motion';
import type { PluginListenerHandle } from '@capacitor/core';
import { MOTION_THRESHOLD } from '../config';

// @capacitor/motion: detecta si el telefono se esta moviendo. Se calcula la
// magnitud del acelerometro y cuanto varia en las ultimas muestras: quieto
// sobre una mesa la variacion es casi 0; caminando con el telefono es
// bastante mayor. Solo escucha cuando enabled es true (ahorra bateria).
export function useMotionDetector(enabled: boolean) {
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setMoving(false);
      return;
    }
    let active = true;
    let handle: PluginListenerHandle | undefined;
    const samples: number[] = [];
    let lastUpdate = 0;

    Motion.addListener('accel', (event) => {
      const a = event.accelerationIncludingGravity;
      samples.push(Math.sqrt(a.x ** 2 + a.y ** 2 + a.z ** 2));
      if (samples.length > 25) samples.shift();

      const now = Date.now();
      if (samples.length < 10 || now - lastUpdate < 500) return;
      lastUpdate = now;

      const mean = samples.reduce((sum, v) => sum + v, 0) / samples.length;
      const deviation = samples.reduce((sum, v) => sum + Math.abs(v - mean), 0) / samples.length;
      setMoving(deviation > MOTION_THRESHOLD);
    })
      .then((h) => {
        if (active) handle = h;
        else h.remove();
      })
      .catch(() => {
        // Sin sensor de movimiento: "moving" se queda en false.
      });

    return () => {
      active = false;
      handle?.remove();
    };
  }, [enabled]);

  return { moving };
}
