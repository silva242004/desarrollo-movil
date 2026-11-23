import { useEffect, useState } from 'react';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonNote,
  IonPage,
  IonText,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/react';
import { cameraOutline, playOutline, stopOutline, timeOutline } from 'ionicons/icons';
import TrackingMap from '../components/TrackingMap';
import StatusChips from '../components/StatusChips';
import PlacesPanel from '../components/PlacesPanel';
import { useCamera } from '../hooks/useCamera';
import { useFilesystem } from '../hooks/useFilesystem';
import { useTracking } from '../hooks/useTracking';
import { hasOpenCageKey, reverseGeocode } from '../services/opencage';
import type { Place } from '../types';
import { formatDistance, formatDuration, formatTime } from '../utils/geo';
import { addWatermark } from '../utils/watermark';

function MapPage() {
  const t = useTracking();
  const { takePhoto } = useCamera();
  const { savePhoto } = useFilesystem();

  const current = t.position ? { lat: t.position.coords.latitude, lng: t.position.coords.longitude } : null;

  // ---- Direccion actual (OpenCage). Solo con conexion. ----
  const [address, setAddress] = useState<string | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  // Se redondea a 3 decimales (~100 m): la direccion solo se vuelve a pedir
  // cuando el usuario se movio de verdad, no en cada lectura del GPS.
  const roundedLat = current ? current.lat.toFixed(3) : null;
  const roundedLng = current ? current.lng.toFixed(3) : null;
  const { connected } = t;
  useEffect(() => {
    if (!current || !connected || !hasOpenCageKey) return;
    let cancelled = false;
    reverseGeocode(current.lat, current.lng)
      .then((a) => {
        if (cancelled) return;
        setAddress(a);
        setAddressError(null);
      })
      .catch((e: unknown) => {
        if (!cancelled) setAddressError(e instanceof Error ? e.message : 'No se pudo obtener la direccion');
      });
    return () => {
      cancelled = true;
    };
  }, [roundedLat, roundedLng, connected]);

  // ---- Lugares cercanos ----
  const [places, setPlaces] = useState<Place[]>([]);
  const [focus, setFocus] = useState<{ lat: number; lng: number } | null>(null);

  // ---- Foto con marca de agua de la ubicacion ----
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);

  const handlePhoto = async () => {
    setPhotoMessage(null);
    try {
      const original = await takePhoto();
      if (!original) return;
      const lines = [
        current
          ? `Lat ${current.lat.toFixed(5)}   Lng ${current.lng.toFixed(5)}`
          : 'Ubicacion no disponible',
        ...(address ? [address] : []),
        new Date().toLocaleString('es-CO'),
      ];
      setPhoto(await addWatermark(original, lines));
    } catch (e) {
      setPhotoMessage(e instanceof Error ? e.message : 'No se pudo tomar la foto');
    }
  };

  const handleSavePhoto = async () => {
    if (!photo) return;
    try {
      const path = await savePhoto(photo);
      setPhotoMessage(`Foto guardada en ${path}`);
    } catch {
      setPhotoMessage('No se pudo guardar la foto');
    }
    setPhoto(null);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Mapa y tracking</IonTitle>
          <IonButtons slot="end">
            <IonButton routerLink="/history" routerDirection="forward">
              <IonIcon icon={timeOutline} slot="start" />
              Historial
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <StatusChips
          connected={t.connected}
          batteryLevel={t.batteryLevel}
          charging={t.charging}
          auto={t.auto}
          moving={t.moving}
        />

        <TrackingMap current={current} points={t.points} places={places} focus={focus} follow={t.tracking} />

        {t.gpsError && (
          <IonText color="danger">
            <p>GPS: {t.gpsError}</p>
          </IonText>
        )}

        <IonCard>
          <IonCardContent>
            <strong>Direccion actual</strong>
            <p>
              {!hasOpenCageKey
                ? 'Configura VITE_OPENCAGE_KEY para ver la direccion.'
                : !t.connected
                  ? 'Sin conexion: no se puede obtener la direccion.'
                  : (addressError ?? address ?? 'Buscando...')}
            </p>
          </IonCardContent>
        </IonCard>

        {t.tracking ? (
          <IonButton expand="block" color="danger" onClick={t.stopTracking}>
            <IonIcon icon={stopOutline} slot="start" />
            Detener tracking
          </IonButton>
        ) : (
          <IonButton expand="block" onClick={t.startTracking}>
            <IonIcon icon={playOutline} slot="start" />
            Iniciar tracking
          </IonButton>
        )}

        <IonItem lines="none">
          <IonToggle checked={t.auto} onIonChange={(e) => t.setAuto(e.detail.checked)}>
            Modo automatico (segun movimiento)
          </IonToggle>
        </IonItem>

        <IonList>
          <IonItem lines="none">
            <IonLabel>Puntos</IonLabel>
            <IonNote slot="end">{t.points.length}</IonNote>
          </IonItem>
          <IonItem lines="none">
            <IonLabel>Distancia</IonLabel>
            <IonNote slot="end">{formatDistance(t.distance)}</IonNote>
          </IonItem>
          <IonItem lines="none">
            <IonLabel>Tiempo</IonLabel>
            <IonNote slot="end">{formatDuration(t.elapsed)}</IonNote>
          </IonItem>
        </IonList>

        <IonButton expand="block" fill="outline" onClick={handlePhoto}>
          <IonIcon icon={cameraOutline} slot="start" />
          Foto con ubicacion
        </IonButton>
        {photoMessage && (
          <IonText color="medium">
            <p>{photoMessage}</p>
          </IonText>
        )}

        <PlacesPanel
          position={current}
          connected={t.connected}
          onPlaces={setPlaces}
          onSelect={(p) => setFocus({ lat: p.lat, lng: p.lng })}
        />

        <h3>Eventos</h3>
        {t.events.length === 0 ? (
          <IonNote>Aqui aparecen las alertas del tracking.</IonNote>
        ) : (
          <IonList>
            {t.events.map((e) => (
              <IonItem key={e.id} lines="none">
                <IonLabel className="ion-text-wrap">
                  <p>{formatTime(e.time)}</p>
                  <h3>{e.text}</h3>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}
      </IonContent>

      <IonModal isOpen={photo !== null} onDidDismiss={() => setPhoto(null)}>
        <IonHeader>
          <IonToolbar>
            <IonTitle>Foto con ubicacion</IonTitle>
            <IonButtons slot="end">
              <IonButton onClick={() => setPhoto(null)}>Cerrar</IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="ion-padding">
          {photo && <IonImg src={photo} alt="Foto con marca de agua" />}
          <IonButton expand="block" className="ion-margin-top" onClick={handleSavePhoto}>
            Guardar en el telefono
          </IonButton>
        </IonContent>
      </IonModal>
    </IonPage>
  );
}

export default MapPage;
