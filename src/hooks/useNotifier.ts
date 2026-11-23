import { useCallback } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';

// @capacitor/local-notifications: muestra una notificacion "ahora" (se
// programa medio segundo adelante). Pide el permiso la primera vez.
export function useNotifier() {
  const notify = useCallback(async (title: string, body: string) => {
    try {
      const current = await LocalNotifications.checkPermissions();
      if (current.display !== 'granted') {
        const requested = await LocalNotifications.requestPermissions();
        if (requested.display !== 'granted') return;
      }
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Date.now() % 2_000_000_000,
            title,
            body,
            schedule: { at: new Date(Date.now() + 500) },
          },
        ],
      });
    } catch {
      // Si las notificaciones no estan disponibles, la alerta igual queda
      // en el registro de eventos de la pantalla.
    }
  }, []);

  return { notify };
}
