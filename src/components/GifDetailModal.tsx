import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonTitle,
  IonToolbar,
  useIonToast,
} from '@ionic/react';
import { Share } from '@capacitor/share';
import { copyOutline, openOutline, shareSocialOutline } from 'ionicons/icons';
import type { Gif } from '../types';

interface Props {
  gif: Gif | null;
  onClose: () => void;
}

export default function GifDetailModal({ gif, onClose }: Props) {
  const [presentToast] = useIonToast();

  const share = async () => {
    if (!gif) return;
    try {
      const { value } = await Share.canShare();
      if (value) {
        await Share.share({ title: gif.title, url: gif.url, dialogTitle: 'Compartir GIF' });
        return;
      }
    } catch {
      // El usuario cerro el dialogo o el navegador no soporta Web Share.
      return;
    }
    await copyLink();
  };

  const copyLink = async () => {
    if (!gif) return;
    try {
      await navigator.clipboard.writeText(gif.url);
      presentToast({ message: 'Enlace copiado', duration: 1500, position: 'bottom' });
    } catch {
      presentToast({ message: 'No se pudo copiar el enlace', duration: 1500, color: 'danger' });
    }
  };

  const original = gif?.images.original;

  return (
    <IonModal isOpen={gif !== null} onDidDismiss={onClose}>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Detalle</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>Cerrar</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {gif && original && (
          <>
            <img
              className="gif-detail-img"
              src={original.url}
              alt={gif.title}
              style={{ aspectRatio: `${original.width} / ${original.height}` }}
            />
            <IonList inset>
              <IonItem>
                <IonLabel>
                  <h2>{gif.title || 'Sin titulo'}</h2>
                  <p>{gif.username ? `@${gif.username}` : 'Autor desconocido'}</p>
                </IonLabel>
              </IonItem>
              <IonItem>
                <IonLabel>Clasificacion</IonLabel>
                <IonLabel slot="end">{gif.rating.toUpperCase()}</IonLabel>
              </IonItem>
              <IonItem>
                <IonLabel>Tamano original</IonLabel>
                <IonLabel slot="end">
                  {original.width} x {original.height}
                </IonLabel>
              </IonItem>
            </IonList>
            <IonButton expand="block" onClick={share}>
              <IonIcon slot="start" icon={shareSocialOutline} />
              Compartir
            </IonButton>
            <IonButton expand="block" fill="outline" onClick={copyLink}>
              <IonIcon slot="start" icon={copyOutline} />
              Copiar enlace
            </IonButton>
            <IonButton expand="block" fill="clear" href={gif.url} target="_blank" rel="noreferrer">
              <IonIcon slot="start" icon={openOutline} />
              Ver en GIPHY
            </IonButton>
          </>
        )}
      </IonContent>
    </IonModal>
  );
}
