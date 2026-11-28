import { IonIcon, IonSkeletonText } from '@ionic/react';
import { closeOutline, locateOutline, thermometerOutline, trendingUpOutline, waterOutline } from 'ionicons/icons';
import type { PointData } from '../../../helpers/openMeteo';
import type { Coords } from '../../../helpers/types';
import { formatCoord, formatElevation, formatHumidity, formatTemp } from '../../../helpers/formatters';
import ErrorBanner from '../../Shared/ErrorBanner/Index';
import styles from './Index.module.scss';

interface Props {
  coords: Coords;
  data: PointData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClose?: () => void;
  compact?: boolean;
}

export default function WeatherCard({ coords, data, loading, error, onRetry, onClose, compact = false }: Props) {
  return (
    <section className={[styles.card, compact && styles.compact].filter(Boolean).join(' ')}>
      <header className={styles.header}>
        <span className={styles.place}>
          <IonIcon icon={locateOutline} />
          {formatCoord(coords.lat)}, {formatCoord(coords.lon)}
          <small>± {Math.round(coords.accuracy)} m</small>
        </span>
        {onClose && (
          <button type="button" className={styles.close} onClick={onClose} aria-label="Ocultar clima">
            <IonIcon icon={closeOutline} />
          </button>
        )}
      </header>

      {error ? (
        <ErrorBanner title="Clima no disponible" message={error} onRetry={onRetry} retrying={loading} className={styles.error} />
      ) : (
        <div className={styles.grid}>
          <Stat icon={thermometerOutline} label="Temperatura" value={data && formatTemp(data.temperatura_c)} loading={loading} />
          <Stat icon={waterOutline} label="Humedad" value={data && formatHumidity(data.humedad_pct)} loading={loading} />
          <Stat icon={trendingUpOutline} label="Elevación" value={data && formatElevation(data.elevation)} loading={loading} />
        </div>
      )}
    </section>
  );
}

function Stat({ icon, label, value, loading }: { icon: string; label: string; value: string | null; loading: boolean }) {
  return (
    <div className={styles.stat}>
      <IonIcon icon={icon} className={styles.statIcon} />
      {loading || !value ? <IonSkeletonText animated className={styles.skeleton} /> : <strong>{value}</strong>}
      <small>{label}</small>
    </div>
  );
}
