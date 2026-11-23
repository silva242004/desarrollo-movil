import { useCallback, useState } from 'react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { supabase, AVATARS_BUCKET } from '../lib/supabase';
import { friendlyError } from '../lib/errors';

// Toma una foto con la camara (o la galeria), la sube al bucket "avatars"
// en la carpeta del usuario y guarda la URL publica en su perfil
// (user_metadata.avatar_url).
export function useAvatar(userId: string | null) {
  const [busy, setBusy] = useState(false);

  const capture = useCallback(
    async (source: CameraSource): Promise<string | null> => {
      if (!userId) return 'No hay sesion.';
      let dataUrl: string | undefined;
      try {
        const photo = await Camera.getPhoto({
          source,
          resultType: CameraResultType.DataUrl,
          quality: 70,
          width: 512,
          correctOrientation: true,
          allowEditing: false,
        });
        dataUrl = photo.dataUrl;
      } catch (err) {
        const msg = (err as Error).message ?? '';
        if (/cancel/i.test(msg)) return null; // el usuario cerro la camara
        return `No se pudo usar la camara: ${msg}`;
      }
      if (!dataUrl) return 'La camara no devolvio una imagen.';

      setBusy(true);
      try {
        const blob = await (await fetch(dataUrl)).blob();
        const path = `${userId}/avatar.jpg`;
        const { error: upErr } = await supabase.storage
          .from(AVATARS_BUCKET)
          .upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
        if (upErr) return friendlyError(upErr);

        const { data } = supabase.storage.from(AVATARS_BUCKET).getPublicUrl(path);
        // El parametro ?v= evita que el telefono muestre la foto vieja en cache.
        const url = `${data.publicUrl}?v=${Date.now()}`;
        const { error: metaErr } = await supabase.auth.updateUser({ data: { avatar_url: url } });
        if (metaErr) return friendlyError(metaErr);
        return null;
      } catch (err) {
        return friendlyError(err);
      } finally {
        setBusy(false);
      }
    },
    [userId]
  );

  const remove = useCallback(async (): Promise<string | null> => {
    if (!userId) return 'No hay sesion.';
    setBusy(true);
    try {
      const { error } = await supabase.storage.from(AVATARS_BUCKET).remove([`${userId}/avatar.jpg`]);
      if (error) return friendlyError(error);
      const { error: metaErr } = await supabase.auth.updateUser({ data: { avatar_url: null } });
      return metaErr ? friendlyError(metaErr) : null;
    } finally {
      setBusy(false);
    }
  }, [userId]);

  return { busy, capture, remove };
}
