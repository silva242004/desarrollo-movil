import type { ReactNode } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import BrandLogo from '../../Shared/BrandLogo/Index';
import styles from './Index.module.scss';

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export default function AuthLayout({ title, subtitle, children }: Props) {
  return (
    <IonPage>
      <IonContent fullscreen className={styles.content}>
        <div className={styles.wrap}>
          <div className={styles.decor} aria-hidden="true" />
          <div className={styles.card}>
            <BrandLogo size="lg" />
            <p className={styles.tagline}>Reporta lo que encuentres en el campus</p>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.subtitle}>{subtitle}</p>
            {children}
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
}
