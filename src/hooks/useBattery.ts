import { useEffect, useState } from 'react';
import { Device } from '@capacitor/device';

// @capacitor/device: nivel de bateria (0 a 1) y si esta cargando, revisado
// cada intervalMs milisegundos.
export function useBattery(intervalMs: number) {
  const [level, setLevel] = useState<number | null>(null);
  const [charging, setCharging] = useState(false);

  useEffect(() => {
    let active = true;
    const read = async () => {
      try {
        const info = await Device.getBatteryInfo();
        if (!active) return;
        setLevel(info.batteryLevel ?? null);
        setCharging(info.isCharging ?? false);
      } catch {
        // Algunos navegadores no exponen la bateria: se ignora.
      }
    };
    read();
    const id = setInterval(read, intervalMs);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [intervalMs]);

  return { level, charging };
}
