import { useId, useState, type InputHTMLAttributes } from 'react';
import { IonIcon } from '@ionic/react';
import { eyeOffOutline, eyeOutline } from 'ionicons/icons';
import styles from './Index.module.scss';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string;
  icon: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}

export default function TextField({ label, icon, value, onChange, hint, type = 'text', ...rest }: Props) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.control}>
        <IonIcon icon={icon} className={styles.icon} />
        <input
          id={id}
          type={isPassword && show ? 'text' : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.eye}
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            <IonIcon icon={show ? eyeOffOutline : eyeOutline} />
          </button>
        )}
      </div>
      {hint && <small>{hint}</small>}
    </div>
  );
}
