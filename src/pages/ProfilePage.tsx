import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
  useIonRouter,
  useIonToast,
} from '@ionic/react';
import { CameraSource } from '@capacitor/camera';
import { cameraOutline, imagesOutline, logOutOutline, trashOutline } from 'ionicons/icons';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { useAvatar } from '../hooks/useAvatar';
import UserAvatar, { displayName } from '../components/UserAvatar';

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth();
  const { tasks } = useTasks();
  const { busy, capture, remove } = useAvatar(user?.id ?? null);
  const router = useIonRouter();
  const [presentToast] = useIonToast();
  const hasAvatar = Boolean(user?.user_metadata?.avatar_url);

  const run = async (action: () => Promise<string | null>, ok: string) => {
    const message = await action();
    if (message) {
      presentToast({ message, duration: 3000, color: 'danger' });
      return;
    }
    await refreshUser();
    presentToast({ message: ok, duration: 1500, color: 'success' });
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login', 'root', 'replace');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tasks" />
          </IonButtons>
          <IonTitle>Perfil</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <div className="profile-head">
          {busy ? <div className="avatar-busy"><IonSpinner /></div> : <UserAvatar user={user} size={120} />}
          <h2>{displayName(user)}</h2>
          <p>{user?.email}</p>
        </div>

        <IonButton expand="block" disabled={busy}
          onClick={() => run(() => capture(CameraSource.Camera), 'Foto de perfil actualizada')}>
          <IonIcon slot="start" icon={cameraOutline} />
          Tomar foto
        </IonButton>
        <IonButton expand="block" fill="outline" disabled={busy}
          onClick={() => run(() => capture(CameraSource.Photos), 'Foto de perfil actualizada')}>
          <IonIcon slot="start" icon={imagesOutline} />
          Elegir de la galeria
        </IonButton>
        {hasAvatar && (
          <IonButton expand="block" fill="clear" color="danger" disabled={busy}
            onClick={() => run(remove, 'Foto eliminada')}>
            <IonIcon slot="start" icon={trashOutline} />
            Quitar foto
          </IonButton>
        )}

        <IonList inset>
          <IonItem>
            <IonLabel>Tareas</IonLabel>
            <IonLabel slot="end">{tasks.length}</IonLabel>
          </IonItem>
          <IonItem>
            <IonLabel>Completadas</IonLabel>
            <IonLabel slot="end">{tasks.filter((t) => t.completed).length}</IonLabel>
          </IonItem>
        </IonList>

        <IonButton expand="block" color="medium" onClick={handleLogout}>
          <IonIcon slot="start" icon={logOutOutline} />
          Cerrar sesion
        </IonButton>
      </IonContent>
    </IonPage>
  );
}
