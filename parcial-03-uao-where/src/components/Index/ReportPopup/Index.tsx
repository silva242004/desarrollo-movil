import { IonIcon } from '@ionic/react';
import { calendarOutline, thermometerOutline, waterOutline, trendingUpOutline } from 'ionicons/icons';
import { CATEGORY_STYLE } from '../../../helpers/constants';
import { formatDate, formatElevation, formatHumidity, formatTemp } from '../../../helpers/formatters';
import type { Reporte } from '../../../helpers/types';
import styles from './Index.module.scss';

export default function ReportPopup({ report }: { report: Reporte }) {
  const style = CATEGORY_STYLE[report.categoria] ?? CATEGORY_STYLE.Otro;

  return (
    <div className={styles.popup}>
      <header className={styles.header} style={{ background: style.color }}>
        <span className={styles.icon} dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 24 24">${style.icon}</svg>` }} />
        <strong>{report.categoria}</strong>
      </header>
      <div className={styles.body}>
        <p className={styles.desc}>{report.descripcion}</p>
        <p className={styles.date}>
          <IonIcon icon={calendarOutline} />
          {formatDate(report.created_at)}
        </p>
        <div className={styles.stats}>
          <div>
            <IonIcon icon={thermometerOutline} />
            <span>{formatTemp(report.temperatura_c)}</span>
            <small>Temp.</small>
          </div>
          <div>
            <IonIcon icon={waterOutline} />
            <span>{formatHumidity(report.humedad_pct)}</span>
            <small>Humedad</small>
          </div>
          <div>
            <IonIcon icon={trendingUpOutline} />
            <span>{formatElevation(report.elevation)}</span>
            <small>Elevación</small>
          </div>
        </div>
      </div>
    </div>
  );
}
