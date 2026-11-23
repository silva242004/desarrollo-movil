import { useCallback } from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { errorMessage } from './errorMessage';

// @capacitor/camera: devuelve la foto como data URL, o null si el usuario
// cancela.
export function useCamera() {
  const takePhoto = useCallback(async (): Promise<string | null> => {
    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });
      return photo.dataUrl ?? null;
    } catch (e) {
      if (/cancel/i.test(errorMessage(e))) return null;
      throw e;
    }
  }, []);

  return { takePhoto };
}
