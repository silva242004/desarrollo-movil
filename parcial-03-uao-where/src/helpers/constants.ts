export const CATEGORIAS = ['Obstáculo', 'Infraestructura', 'Otro'] as const;
export type Categoria = (typeof CATEGORIAS)[number];

const ICON_OBSTACULO =
  '<path d="M12 2 1 21h22L12 2Zm1 16h-2v-2h2v2Zm0-4h-2v-4h2v4Z"/>';
const ICON_INFRA =
  '<path d="M22.7 19 13.6 9.9c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4Z"/>';
const ICON_OTRO =
  '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z"/>';

export const CATEGORY_STYLE: Record<Categoria, { color: string; icon: string; label: string }> = {
  Obstáculo: { color: '#E8833A', icon: ICON_OBSTACULO, label: 'Obstáculo' },
  Infraestructura: { color: '#7B4FD6', icon: ICON_INFRA, label: 'Infraestructura' },
  Otro: { color: '#1FA37A', icon: ICON_OTRO, label: 'Otro' },
};

export const UAO_CENTER: [number, number] = [3.3537, -76.5223];
export const MAP_ZOOM = 17;

export const ACCEL_CAPTURE_MS = 3000;
export const DESC_MIN = 3;
export const DESC_MAX = 280;
export const API_TIMEOUT_MS = 8000;
export const GPS_TIMEOUT_MS = 10000;

export function isCategoria(value: unknown): value is Categoria {
  return typeof value === 'string' && (CATEGORIAS as readonly string[]).includes(value);
}
