import L from 'leaflet';
import { CATEGORY_STYLE, type Categoria } from '../../helpers/constants';

const cache = new Map<Categoria, L.DivIcon>();

export function categoryIcon(categoria: Categoria): L.DivIcon {
  const cached = cache.get(categoria);
  if (cached) return cached;
  const { color, icon } = CATEGORY_STYLE[categoria] ?? CATEGORY_STYLE.Otro;
  const divIcon = L.divIcon({
    className: 'uw-marker',
    html: `<div class="uw-pin" style="--pin-color:${color}"><svg viewBox="0 0 24 24">${icon}</svg></div>`,
    iconSize: [36, 36],
    // La punta del pin (cuadrado rotado 45°) queda 25 px bajo el centro.
    iconAnchor: [18, 43],
    popupAnchor: [0, -40],
  });
  cache.set(categoria, divIcon);
  return divIcon;
}

export const hereIcon = L.divIcon({
  className: 'uw-marker',
  html: '<div class="uw-here"><span class="uw-here__pulse"></span><span class="uw-here__dot"></span></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});
