import { useCallback, useEffect, useRef, useState } from 'react';
import { IonContent, IonIcon, IonPage, useIonRouter, useIonViewDidEnter } from '@ionic/react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import type { Map as LeafletMap, Marker as LeafletMarker } from 'leaflet';
import { addOutline, layersOutline, locateOutline, logOutOutline } from 'ionicons/icons';
import BrandLogo from '../../components/Shared/BrandLogo/Index';
import Button from '../../components/Shared/Button/Index';
import ErrorBanner from '../../components/Shared/ErrorBanner/Index';
import ReportPopup from '../../components/Index/ReportPopup/Index';
import WeatherCard from '../../components/Index/WeatherCard/Index';
import { categoryIcon, hereIcon } from '../../components/Index/markerIcons';
import { CATEGORIAS, CATEGORY_STYLE, MAP_ZOOM, UAO_CENTER } from '../../helpers/constants';
import { useAuth } from '../../hooks/useAuth';
import { useReports } from '../../hooks/useReports';
import { useLocation } from '../../hooks/useLocation';
import styles from './Index.module.scss';

export default function MapPage() {
  const router = useIonRouter();
  const { signOut, user } = useAuth();
  const { reports, loading, error, reload, focusId, clearFocus } = useReports();
  const location = useLocation();
  const { coords, locate, locateCount } = location;

  const [map, setMap] = useState<LeafletMap | null>(null);
  const markers = useRef(new Map<number, LeafletMarker>());
  const [showWeather, setShowWeather] = useState(true);
  const [showLegend, setShowLegend] = useState(false);
  const [locError, setLocError] = useState(true);

  const fixSize = useCallback(() => {
    if (!map) return;
    map.invalidateSize();
    setTimeout(() => map.invalidateSize(), 250);
  }, [map]);

  const openFocused = useCallback(() => {
    if (!map || focusId == null) return;
    const marker = markers.current.get(focusId);
    if (!marker) return;
    map.setView(marker.getLatLng(), Math.max(map.getZoom(), MAP_ZOOM), { animate: true });
    setTimeout(() => marker.openPopup(), 300);
    clearFocus();
  }, [map, focusId, clearFocus]);

  // Sin invalidateSize el mapa sale gris o cortado al entrar a la vista de Ionic.
  useIonViewDidEnter(() => {
    fixSize();
    openFocused();
  }, [fixSize, openFocused]);

  useEffect(() => {
    fixSize();
  }, [fixSize]);

  useEffect(() => {
    if (map && coords && locateCount > 0) {
      map.flyTo([coords.lat, coords.lon], Math.max(map.getZoom(), MAP_ZOOM), { duration: 0.8 });
    }
  }, [map, coords, locateCount]);

  const onLocate = async () => {
    setShowWeather(true);
    setLocError(true);
    await locate();
  };

  const onLogout = async () => {
    await signOut();
    router.push('/login', 'root', 'replace');
  };

  return (
    <IonPage>
      <IonContent fullscreen scrollY={false} className={styles.content}>
        <div className={styles.mapWrap}>
          <MapContainer
            center={UAO_CENTER}
            zoom={MAP_ZOOM}
            zoomControl={false}
            className={styles.map}
            ref={setMap}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              maxZoom={19}
            />
            {reports.map((r) => (
              <Marker
                key={r.id}
                position={[r.latitud, r.longitud]}
                icon={categoryIcon(r.categoria)}
                ref={(m) => {
                  if (m) markers.current.set(r.id, m);
                  else markers.current.delete(r.id);
                }}
              >
                <Popup>
                  <ReportPopup report={r} />
                </Popup>
              </Marker>
            ))}
            {coords && (
              <Marker position={[coords.lat, coords.lon]} icon={hereIcon} zIndexOffset={1000} interactive={false} />
            )}
          </MapContainer>
        </div>

        <header className={styles.topbar}>
          <div className={styles.brandBox}>
            <BrandLogo size="sm" />
            <span className={styles.count}>
              {loading ? 'Cargando…' : `${reports.length} reporte${reports.length === 1 ? '' : 's'}`}
            </span>
          </div>
          <button type="button" className={styles.iconBtn} onClick={() => setShowLegend((s) => !s)} aria-label="Leyenda">
            <IonIcon icon={layersOutline} />
          </button>
          <button type="button" className={styles.iconBtn} onClick={onLogout} aria-label="Cerrar sesión" title={user?.email ?? ''}>
            <IonIcon icon={logOutOutline} />
          </button>
        </header>

        {showLegend && (
          <div className={styles.legend}>
            {CATEGORIAS.map((c) => (
              <span key={c}>
                <i style={{ background: CATEGORY_STYLE[c].color }} />
                {c}
              </span>
            ))}
            <span>
              <i className={styles.hereDot} />
              Tu ubicación
            </span>
          </div>
        )}

        <div className={styles.topAlerts}>
          {error && <ErrorBanner title="No se cargaron los reportes" message={error} onRetry={reload} retrying={loading} />}
        </div>

        <div className={styles.bottom}>
          {location.error && locError && (
            <ErrorBanner
              title="Sin ubicación"
              message={location.error.message}
              onRetry={onLocate}
              retrying={location.locating}
              onClose={() => setLocError(false)}
            />
          )}

          {coords && showWeather && (
            <WeatherCard
              coords={coords}
              data={location.weather}
              loading={location.weatherLoading}
              error={location.weatherError}
              onRetry={location.retryWeather}
              onClose={() => setShowWeather(false)}
            />
          )}

          <div className={styles.actions}>
            <Button
              variant="light"
              round
              className={styles.locateBtn}
              onClick={onLocate}
              loading={location.locating}
              icon={<IonIcon icon={locateOutline} />}
            >
              Ubicarme
            </Button>
            <Button
              variant="success"
              round
              className={styles.newBtn}
              disabled={!coords}
              onClick={() => router.push('/new-report', 'forward')}
              icon={<IonIcon icon={addOutline} />}
            >
              Nuevo reporte
            </Button>
          </div>
          {!coords && <p className={styles.hint}>Toca Ubicarme para habilitar "Nuevo reporte".</p>}
        </div>
      </IonContent>
    </IonPage>
  );
}
