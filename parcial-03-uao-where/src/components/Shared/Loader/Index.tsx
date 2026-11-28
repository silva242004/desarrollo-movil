import { IonSpinner } from '@ionic/react';
import styles from './Index.module.scss';

export default function Loader({ text, fullScreen = false }: { text?: string; fullScreen?: boolean }) {
  return (
    <div className={fullScreen ? styles.full : styles.inline} role="status">
      <IonSpinner name="crescent" className={styles.spinner} />
      {text && <p>{text}</p>}
    </div>
  );
}
