const dateFormat = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
export const formatTemp = (c: number) => `${c.toFixed(1)} °C`;
export const formatHumidity = (pct: number) => `${Math.round(pct)} %`;
export const formatElevation = (m: number) => `${Math.round(m)} m`;
export const formatCoord = (n: number) => n.toFixed(5);
export const formatAccel = (n: number) => n.toFixed(2);
