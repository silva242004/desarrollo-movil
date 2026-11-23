import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { Place, TrackPoint } from '../types';

interface LatLng {
  lat: number;
  lng: number;
}

// Marcadores hechos con un circulo CSS (divIcon): asi no dependemos de las
// imagenes por defecto de Leaflet, que se rompen con los bundlers.
const dot = (color: string, size: number) =>
  L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 0 4px rgba(0,0,0,.5)"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
const currentIcon = dot('#3880ff', 18);
const placeIcon = dot('#f4a942', 14);
const startIcon = dot('#2dd36f', 14);

// Leaflet calcula el tamano del mapa al crearlo. Dentro de una pagina de
// Ionic (que se anima al entrar) el contenedor a veces todavia mide 0, y
// el mapa sale gris o cortado: invalidateSize lo recalcula.
function Resizer() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 350);
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [map]);
  return null;
}

// Mantiene el mapa centrado en la posicion actual.
function Follow({ target, enabled }: { target: LatLng | null; enabled: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (enabled && target) map.setView([target.lat, target.lng], Math.max(map.getZoom(), 16));
  }, [map, target, enabled]);
  return null;
}

// Ajusta el zoom para que se vea todo el recorrido.
function FitBounds({ points }: { points: TrackPoint[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 1) {
      map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), {
        padding: [24, 24],
      });
    }
  }, [map, points]);
  return null;
}

// Va hacia un lugar cuando el usuario lo elige en la lista.
function FlyTo({ target }: { target: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], 17);
  }, [map, target]);
  return null;
}

interface Props {
  current?: LatLng | null;
  points?: TrackPoint[];
  places?: Place[];
  focus?: LatLng | null;
  follow?: boolean;
  fit?: boolean;
  height?: number | string;
}

// Mapa con Leaflet + OpenStreetMap (Clase 08): posicion actual, recorrido
// como linea y lugares cercanos.
function TrackingMap({ current = null, points = [], places = [], focus = null, follow = false, fit = false, height = 300 }: Props) {
  // Cali por defecto mientras llega la primera posicion.
  const center: [number, number] = current ? [current.lat, current.lng] : [3.4516, -76.532];

  return (
    <div style={{ height, borderRadius: 12, overflow: 'hidden' }} data-testid="map">
      <MapContainer center={center} zoom={15} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Resizer />
        <Follow target={current} enabled={follow} />
        {fit && <FitBounds points={points} />}
        <FlyTo target={focus} />

        {points.length > 1 && <Polyline positions={points.map((p) => [p.lat, p.lng] as [number, number])} color="#3880ff" weight={5} />}
        {points.length > 0 && <Marker position={[points[0].lat, points[0].lng]} icon={startIcon}><Popup>Inicio</Popup></Marker>}
        {current && <Marker position={[current.lat, current.lng]} icon={currentIcon}><Popup>Tu posicion</Popup></Marker>}
        {places.map((p) => (
          <Marker key={`${p.lat},${p.lng},${p.name}`} position={[p.lat, p.lng]} icon={placeIcon}>
            <Popup>{p.name}</Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default TrackingMap;
