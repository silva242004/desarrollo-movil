import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { IonIcon, useIonRouter } from '@ionic/react';
import { lockClosedOutline, logInOutline, mailOutline } from 'ionicons/icons';
import AuthLayout from '../../components/Index/AuthLayout/Index';
import TextField from '../../components/Index/TextField/Index';
import Button from '../../components/Shared/Button/Index';
import ErrorBanner from '../../components/Shared/ErrorBanner/Index';
import { useAuth } from '../../hooks/useAuth';
import { isSupabaseConfigured } from '../../helpers/supabaseClient';
import styles from './Index.module.scss';

export default function Login() {
  const { signIn } = useAuth();
  const router = useIonRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    setBusy(true);
    setError(null);
    const message = await signIn(email.trim(), password);
    setBusy(false);
    if (message) setError(message);
    else router.push('/map', 'root', 'replace');
  };

  return (
    <AuthLayout title="Iniciar sesión" subtitle="Entra para ver y crear reportes del campus.">
      {!isSupabaseConfigured && (
        <ErrorBanner className={styles.banner} message="Falta configurar el .env con las claves de Supabase." />
      )}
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
            setError(null);
          }}
        />
        <TextField
          label="Contraseña"
          icon={lockClosedOutline}
          type="password"
          autoComplete="current-password"
          placeholder="Tu contraseña"
          value={password}
          onChange={(v) => {
            setPassword(v);
            setError(null);
          }}
        />
        {error && <ErrorBanner className={styles.banner} message={error} />}
        <Button type="submit" block loading={busy} icon={<IonIcon icon={logInOutline} />}>
          Entrar
        </Button>
      </form>
      <p className={styles.switch}>
        ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
      </p>
    </AuthLayout>
  );
}
