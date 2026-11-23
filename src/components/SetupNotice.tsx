import { IonCard, IonCardContent, IonCardHeader, IonCardTitle } from '@ionic/react';
import { isSupabaseConfigured } from '../lib/supabase';

// Se muestra solo si falta el .env.
export default function SetupNotice() {
  if (isSupabaseConfigured) return null;
  return (
    <IonCard color="warning">
      <IonCardHeader>
        <IonCardTitle>Falta configurar Supabase</IonCardTitle>
      </IonCardHeader>
      <IonCardContent>
        Copia <code>.env.example</code> como <code>.env</code>, pega la Project URL y la publishable key,
        y reinicia <code>npm run dev</code>.
      </IonCardContent>
    </IonCard>
  );
}
