import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonItemDivider,
  IonItemGroup,
  IonLabel,
  IonList,
  IonNote,
  IonPage,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  useIonViewWillEnter,
} from '@ionic/react';
import { trashOutline } from 'ionicons/icons';
import TrackingMap from '../components/TrackingMap';
import { useFilesystem } from '../hooks/useFilesystem';
import type { Track } from '../types';
import { dayKey, formatDay, formatDistance, formatDuration, formatTime } from '../utils/geo';

// Historial: los recorridos guardados como JSON, agrupados por dia.
function HistoryPage() {
  const { listTracks, deleteTrack } = useFilesystem();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setTracks(await listTracks());
    setLoading(false);
  }, [listTracks]);

  useEffect(() => {
    load();
  }, [load]);

  // Al volver a esta pagina (Ionic la deja montada) se recarga la lista:
  // puede haber un recorrido nuevo guardado desde el mapa.
  useIonViewWillEnter(() => {
    load();
  });

  const days = useMemo(() => {
    const groups = new Map<string, Track[]>();
    for (const track of tracks) {
      const key = dayKey(track.startedAt);
      groups.set(key, [...(groups.get(key) ?? []), track]);
    }
    return [...groups.entries()];
  }, [tracks]);

  const selected = tracks.find((t) => t.id === selectedId) ?? null;

  const handleDelete = async (id: string) => {
    await deleteTrack(id);
    if (selectedId === id) setSelectedId(null);
    await load();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/" />
          </IonButtons>
          <IonTitle>Historial</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {selected && (
          <>
            <TrackingMap points={selected.points} current={null} fit height={260} />
            <IonText color="medium">
              <p>
                {formatDay(dayKey(selected.startedAt))}, {formatTime(selected.startedAt)} -{' '}
                {formatTime(selected.endedAt)} · {formatDistance(selected.distance)} · detenido por:{' '}
                {selected.stopReason}
              </p>
            </IonText>
          </>
        )}

        {loading ? (
          <div className="ion-text-center ion-padding">
            <IonSpinner name="crescent" />
          </div>
        ) : days.length === 0 ? (
          <p className="ion-text-center">
            Todavia no hay recorridos. Inicia y deten un tracking en el mapa para guardar uno.
          </p>
        ) : (
          <IonList>
            {days.map(([key, dayTracks]) => (
              <IonItemGroup key={key}>
                <IonItemDivider>
                  <IonLabel>{formatDay(key)}</IonLabel>
                  <IonNote slot="end">
                    {formatDistance(dayTracks.reduce((sum, t) => sum + t.distance, 0))} en total
                  </IonNote>
                </IonItemDivider>
                {dayTracks.map((t) => (
                  <IonItem
                    key={t.id}
                    button
                    detail={false}
                    color={t.id === selectedId ? 'light' : undefined}
                    onClick={() => setSelectedId(t.id)}
                  >
                    <IonLabel>
                      <h2>
                        {formatTime(t.startedAt)} - {formatTime(t.endedAt)}
                      </h2>
                      <p>
                        {formatDistance(t.distance)} · {formatDuration(t.endedAt - t.startedAt)} ·{' '}
                        {t.points.length} puntos
                      </p>
                    </IonLabel>
                    <IonButton
                      slot="end"
                      fill="clear"
                      color="danger"
                      aria-label="Eliminar recorrido"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(t.id);
                      }}
                    >
                      <IonIcon icon={trashOutline} slot="icon-only" />
                    </IonButton>
                  </IonItem>
                ))}
              </IonItemGroup>
            ))}
          </IonList>
        )}
      </IonContent>
    </IonPage>
  );
}

export default HistoryPage;
