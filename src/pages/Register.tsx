import { useState } from 'react';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonPage,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  useIonRouter,
} from '@ionic/react';
import { useAuth } from '../hooks/useAuth';
import SetupNotice from '../components/SetupNotice';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { register } = useAuth();
  const router = useIonRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleRegister = async () => {
    if (!name.trim()) return setError('Escribe tu nombre');
    if (!EMAIL_RE.test(email.trim())) return setError('El email no es valido');
    if (password.length < 6) return setError('El password debe tener al menos 6 caracteres');
    if (password !== confirm) return setError('Los passwords no coinciden');

    setBusy(true);
    const result = await register(name.trim(), email.trim(), password);
    setBusy(false);
    if (!result.ok) return setError(result.error);
    if (result.needsConfirmation) setSentTo(email.trim());
    else router.push('/tasks', 'root', 'replace');
  };

  const clear = () => setError(null);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/login" />
          </IonButtons>
          <IonTitle>Crear cuenta</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <SetupNotice />
        {sentTo ? (
          <IonCard>
            <IonCardContent>
              <h2>Revisa tu correo</h2>
              <p>
                Supabase envio un enlace de confirmacion a <strong>{sentTo}</strong>. Confirma la cuenta y luego
                inicia sesion.
              </p>
              <IonButton expand="block" className="ion-margin-top" routerLink="/login" routerDirection="back">
                Ir al login
              </IonButton>
            </IonCardContent>
          </IonCard>
        ) : (
          <>
            <IonList inset>
              <IonItem>
                <IonInput label="Nombre" labelPlacement="floating" value={name}
                  onIonInput={(e) => { setName(e.detail.value ?? ''); clear(); }} />
              </IonItem>
              <IonItem>
                <IonInput label="Email" labelPlacement="floating" type="email" autocomplete="email" value={email}
                  onIonInput={(e) => { setEmail(e.detail.value ?? ''); clear(); }} />
              </IonItem>
              <IonItem>
                <IonInput label="Password" labelPlacement="floating" type="password" autocomplete="new-password"
                  helperText="Minimo 6 caracteres" value={password}
                  onIonInput={(e) => { setPassword(e.detail.value ?? ''); clear(); }} />
              </IonItem>
              <IonItem>
                <IonInput label="Confirmar password" labelPlacement="floating" type="password"
                  autocomplete="new-password" value={confirm}
                  onIonInput={(e) => { setConfirm(e.detail.value ?? ''); clear(); }} />
              </IonItem>
            </IonList>

            {error && (
              <IonText color="danger">
                <p className="ion-padding-start">{error}</p>
              </IonText>
            )}

            <IonButton expand="block" className="ion-margin-top" disabled={busy} onClick={handleRegister}>
              {busy ? <IonSpinner name="dots" /> : 'Registrarme'}
            </IonButton>
          </>
        )}
      </IonContent>
    </IonPage>
  );
}
