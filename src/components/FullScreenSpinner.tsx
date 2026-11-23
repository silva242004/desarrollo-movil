import { IonContent, IonPage, IonSpinner } from '@ionic/react';

export default function FullScreenSpinner() {
  return (
    <IonPage>
      <IonContent>
        <div className="center-fill">
          <IonSpinner name="crescent" />
        </div>
      </IonContent>
    </IonPage>
  );
}
