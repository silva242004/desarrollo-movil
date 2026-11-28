import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { IonIcon, useIonRouter } from '@ionic/react';
import { lockClosedOutline, mailOutline, personAddOutline, shieldCheckmarkOutline } from 'ionicons/icons';
import AuthLayout from '../../components/Index/AuthLayout/Index';
import TextField from '../../components/Index/TextField/Index';
import Button from '../../components/Shared/Button/Index';
import ErrorBanner from '../../components/Shared/ErrorBanner/Index';
import { useAuth } from '../../hooks/useAuth';
import styles from './Index.module.scss';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { signUp } = useAuth();
  const router = useIonRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const validate = () => {
    if (!EMAIL_RE.test(email.trim())) return 'Escribe un correo válido.';
    if (password.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
    if (password !== confirm) return 'Las contraseñas no coinciden.';
    return null;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const invalid = validate();
    if (invalid) {
      setError(invalid);
      return;
    }
    setBusy(true);
    setError(null);
    const message = await signUp(email.trim(), password);
    setBusy(false);
    if (message) setError(message);
    else router.push('/map', 'root', 'replace');
  };

  const clear = () => setError(null);

  return (
    <AuthLayout title="Crear cuenta" subtitle="Regístrate con tu correo para empezar a reportar.">
      <form onSubmit={submit} noValidate>
        <TextField
          label="Correo"
          icon={mailOutline}
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="tu@correo.com"
          value={email}
          onChange={(v) => {
            setEmail(v);
            clear();
          }}
        />
        <TextField
          label="Contraseña"
          icon={lockClosedOutline}
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 6 caracteres"
          value={password}
          onChange={(v) => {
            setPassword(v);
            clear();
          }}
        />
        <TextField
          label="Confirmar contraseña"
          icon={shieldCheckmarkOutline}
          type="password"
          autoComplete="new-password"
          placeholder="Repite la contraseña"
          value={confirm}
          onChange={(v) => {
            setConfirm(v);
            clear();
          }}
        />
        {error && <ErrorBanner className={styles.banner} message={error} />}
        <Button type="submit" variant="success" block loading={busy} icon={<IonIcon icon={personAddOutline} />}>
          Crear cuenta
        </Button>
      </form>
      <p className={styles.switch}>
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </AuthLayout>
  );
}
