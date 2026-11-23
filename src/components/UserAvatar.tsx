import { IonAvatar } from '@ionic/react';
import type { User } from '@supabase/supabase-js';

export function displayName(user: User | null): string {
  const name = user?.user_metadata?.full_name as string | undefined;
  return name?.trim() || user?.email?.split('@')[0] || 'Usuario';
}

interface Props {
  user: User | null;
  size?: number;
}

// Foto del bucket "avatars" o, si no hay, la inicial del nombre.
export default function UserAvatar({ user, size = 36 }: Props) {
  const url = user?.user_metadata?.avatar_url as string | undefined;
  const initial = displayName(user).charAt(0).toUpperCase();
  return (
    <IonAvatar style={{ width: size, height: size }}>
      {url ? (
        <img src={url} alt="Foto de perfil" />
      ) : (
        <div className="avatar-initial" style={{ fontSize: size * 0.45 }}>
          {initial}
        </div>
      )}
    </IonAvatar>
  );
}
