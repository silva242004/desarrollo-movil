import { IonIcon } from '@ionic/react';
import { alertCircle, closeOutline, refreshOutline } from 'ionicons/icons';
import styles from './Index.module.scss';

interface Props {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  onClose?: () => void;
  retrying?: boolean;
  className?: string;
}

export default function ErrorBanner({
  title,
  message,
  onRetry,
  retryLabel = 'Reintentar',
  onClose,
  retrying = false,
  className,
}: Props) {
  return (
    <div className={[styles.banner, className].filter(Boolean).join(' ')} role="alert">
      <IonIcon icon={alertCircle} className={styles.icon} />
      <div className={styles.body}>
        {title && <strong>{title}</strong>}
        <p>{message}</p>
        {onRetry && (
          <button type="button" className={styles.retry} onClick={onRetry} disabled={retrying}>
            <IonIcon icon={refreshOutline} className={retrying ? styles.spin : undefined} />
            {retrying ? 'Reintentando…' : retryLabel}
          </button>
        )}
      </div>
      {onClose && (
        <button type="button" className={styles.close} onClick={onClose} aria-label="Cerrar">
          <IonIcon icon={closeOutline} />
        </button>
      )}
    </div>
  );
}
