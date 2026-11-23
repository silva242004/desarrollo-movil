// Umbrales del tracking. Se dejan juntos para ajustarlos facilmente.
export const LOW_BATTERY_LEVEL = 0.15; // 15%: por debajo se detiene el tracking
export const BATTERY_CHECK_MS = 30_000; // cada cuanto se revisa la bateria
export const MIN_STEP_METERS = 5; // un punto nuevo solo se guarda si se movio 5 m (filtra el ruido del GPS)
export const MOVING_STEP_METERS = 15; // desde 15 m se considera que hubo movimiento real
export const STILL_LIMIT_MS = 5 * 60_000; // 5 min sin moverse -> notificacion
export const FAST_SPEED_MS = 25; // 25 m/s = 90 km/h -> notificacion de movimiento rapido
export const AUTO_STOP_MS = 30_000; // en modo automatico, 30 s quieto detiene el tracking
export const MOTION_THRESHOLD = 0.6; // m/s2 de variacion del acelerometro para considerar "en movimiento"
export const ALERT_COOLDOWN_MS = 10 * 60_000; // no repetir la misma alerta antes de 10 min
