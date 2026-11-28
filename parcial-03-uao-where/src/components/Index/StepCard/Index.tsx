import type { ReactNode } from 'react';
import { IonIcon } from '@ionic/react';
import { checkmark } from 'ionicons/icons';
import styles from './Index.module.scss';

export type StepState = 'pending' | 'active' | 'done';

const LABELS: Record<StepState, string> = {
  pending: 'Pendiente',
  active: 'En curso',
  done: 'Completo',
};

interface Props {
  number: number;
  title: string;
  state: StepState;
  children: ReactNode;
}

export default function StepCard({ number, title, state, children }: Props) {
  return (
    <section className={`${styles.card} ${styles[state]}`}>
      <header className={styles.header}>
        <span className={styles.badge}>{state === 'done' ? <IonIcon icon={checkmark} /> : number}</span>
        <h2>{title}</h2>
        <span className={styles.status}>{LABELS[state]}</span>
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
