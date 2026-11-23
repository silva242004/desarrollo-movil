import { useMemo } from 'react';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

// @capacitor/haptics: respuesta fisica (vibracion). En dispositivos sin
// motor de vibracion las llamadas no hacen nada. El objeto es estable
// (useMemo) para poder usarlo como dependencia de otros hooks.
export function useHaptics() {
  return useMemo(
    () => ({
      impact: (style: ImpactStyle) => Haptics.impact({ style }),
      notification: (type: NotificationType) => Haptics.notification({ type }),
      vibrate: (duration = 500) => Haptics.vibrate({ duration }),
    }),
    [],
  );
}
