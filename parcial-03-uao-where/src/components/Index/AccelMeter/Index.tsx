import type { AccelSample } from '../../../helpers/types';
import { formatAccel } from '../../../helpers/formatters';
import styles from './Index.module.scss';

const MAX = 20;
const AXES = ['x', 'y', 'z'] as const;

export default function AccelMeter({ value, active }: { value: AccelSample | null; active: boolean }) {
  return (
    <div className={`${styles.meter} ${active ? styles.active : ''}`}>
      {AXES.map((axis) => {
        const v = value?.[axis] ?? 0;
        const pct = Math.min(1, Math.abs(v) / MAX) * 50;
        return (
          <div key={axis} className={styles.row}>
            <span className={`${styles.axis} ${styles[axis]}`}>{axis.toUpperCase()}</span>
            <div className={styles.track}>
              <span className={styles.zero} />
              <span
                className={`${styles.fill} ${styles[axis]}`}
                style={v >= 0 ? { left: '50%', width: `${pct}%` } : { right: '50%', width: `${pct}%` }}
              />
            </div>
            <strong className={styles.value}>{value ? formatAccel(v) : '—'}</strong>
          </div>
        );
      })}
      <small className={styles.unit}>m/s² (incluye gravedad)</small>
    </div>
  );
}
