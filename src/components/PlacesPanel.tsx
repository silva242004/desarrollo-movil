import { useState } from 'react';
import { IonChip, IonItem, IonLabel, IonList, IonNote, IonSpinner, IonText } from '@ionic/react';
import { hasOpenCageKey, nearbyPlaces } from '../services/opencage';
import type { Place } from '../types';
import { formatDistance } from '../utils/geo';

const CATEGORIES = ['cafe', 'restaurante', 'farmacia', 'supermercado'];

interface Props {
  position: { lat: number; lng: number } | null;
  connected: boolean;
  onPlaces: (places: Place[]) => void;
  onSelect: (place: Place) => void;
}

// Lugares cercanos con la API de OpenCage. Requiere internet: sin conexion
// no se puede consultar y los botones quedan deshabilitados.
function PlacesPanel({ position, connected, onPlaces, onSelect }: Props) {
  const [places, setPlaces] = useState<Place[]>([]);
  const [category, setCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSearch = connected && position !== null && hasOpenCageKey;

  const search = async (query: string) => {
    if (!position) return;
    setCategory(query);
    setLoading(true);
    setError(null);
    try {
      const result = await nearbyPlaces(position.lat, position.lng, query);
      setPlaces(result);
      onPlaces(result);
      if (result.length === 0) setError('No se encontraron lugares cerca');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo buscar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3>Lugares cercanos</h3>
      {!hasOpenCageKey && (
        <IonText color="warning">
          <p>Falta la clave de OpenCage: copia .env.example como .env y pega VITE_OPENCAGE_KEY.</p>
        </IonText>
      )}
      {!connected && (
        <IonText color="danger">
          <p>Sin conexion: no se pueden buscar lugares.</p>
        </IonText>
      )}
      <div>
        {CATEGORIES.map((c) => (
          <IonChip
            key={c}
            outline={category !== c}
            color="primary"
            disabled={!canSearch || loading}
            onClick={() => search(c)}
          >
            <IonLabel>{c}</IonLabel>
          </IonChip>
        ))}
      </div>
      {loading && <IonSpinner name="dots" />}
      {error && (
        <IonText color="danger">
          <p>{error}</p>
        </IonText>
      )}
      <IonList>
        {places.map((p) => (
          <IonItem key={`${p.lat},${p.lng},${p.name}`} button detail={false} onClick={() => onSelect(p)}>
            <IonLabel className="ion-text-wrap">{p.name}</IonLabel>
            <IonNote slot="end">{formatDistance(p.distance)}</IonNote>
          </IonItem>
        ))}
      </IonList>
    </div>
  );
}

export default PlacesPanel;
