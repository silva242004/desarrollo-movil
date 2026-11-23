import { IonChip, IonIcon, IonLabel } from '@ionic/react';
import {
  batteryChargingOutline,
  batteryFullOutline,
  batteryHalfOutline,
  cloudOfflineOutline,
  walkOutline,
  wifiOutline,
} from 'ionicons/icons';
import { LOW_BATTERY_LEVEL } from '../config';

interface Props {
  connected: boolean;
  batteryLevel: number | null;
  charging: boolean;
  auto: boolean;
  moving: boolean;
}

// Estado de los sensores: red, bateria y (si el modo automatico esta
// activo) movimiento.
function StatusChips({ connected, batteryLevel, charging, auto, moving }: Props) {
  const low = batteryLevel !== null && batteryLevel <= LOW_BATTERY_LEVEL && !charging;
  const batteryIcon = charging
    ? batteryChargingOutline
    : batteryLevel !== null && batteryLevel < 0.5
      ? batteryHalfOutline
      : batteryFullOutline;

  return (
    <div>
      <IonChip color={connected ? 'success' : 'danger'}>
        <IonIcon icon={connected ? wifiOutline : cloudOfflineOutline} />
        <IonLabel>{connected ? 'Con conexion' : 'Sin conexion'}</IonLabel>
      </IonChip>
      {batteryLevel !== null && (
        <IonChip color={low ? 'danger' : 'medium'}>
          <IonIcon icon={batteryIcon} />
          <IonLabel>Bateria {Math.round(batteryLevel * 100)}%</IonLabel>
        </IonChip>
      )}
      {auto && (
        <IonChip color={moving ? 'primary' : 'medium'}>
          <IonIcon icon={walkOutline} />
          <IonLabel>{moving ? 'En movimiento' : 'Quieto'}</IonLabel>
        </IonChip>
      )}
    </div>
  );
}

export default StatusChips;
