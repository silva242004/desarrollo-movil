import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { IonSpinner } from '@ionic/react';
import styles from './Index.module.scss';

type Variant = 'primary' | 'success' | 'ghost' | 'danger' | 'light';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: ReactNode;
  loading?: boolean;
  block?: boolean;
  round?: boolean;
}

export default function Button({
  variant = 'primary',
  icon,
  loading = false,
  block = false,
  round = false,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: Props) {
  const classes = [
    styles.button,
    styles[variant],
    block && styles.block,
    round && styles.round,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...rest}>
      {loading ? <IonSpinner name="crescent" className={styles.spinner} /> : icon}
      {children && <span>{children}</span>}
    </button>
  );
}
