import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import type { Track } from '../types';

// @capacitor/filesystem: guarda los recorridos como archivos JSON
// (tracks/track-<id>.json) y las fotos como JPG (photos/photo-<hora>.jpg)
// en la carpeta privada de la app (Directory.Data: no necesita permisos).
const TRACKS_DIR = 'tracks';
const PHOTOS_DIR = 'photos';

// Funciones a nivel de modulo => siempre son las mismas entre renders.
const api = {
  async saveTrack(track: Track) {
    await Filesystem.writeFile({
      path: `${TRACKS_DIR}/track-${track.id}.json`,
      data: JSON.stringify(track),
      directory: Directory.Data,
      encoding: Encoding.UTF8,
      recursive: true,
    });
  },

  async listTracks(): Promise<Track[]> {
    let names: string[];
    try {
      const result = await Filesystem.readdir({ path: TRACKS_DIR, directory: Directory.Data });
      names = result.files.map((f) => f.name).filter((n) => n.endsWith('.json'));
    } catch {
      return []; // la carpeta todavia no existe: no hay recorridos
    }
    const tracks: Track[] = [];
    for (const name of names) {
      try {
        const file = await Filesystem.readFile({
          path: `${TRACKS_DIR}/${name}`,
          directory: Directory.Data,
          encoding: Encoding.UTF8,
        });
        const text = typeof file.data === 'string' ? file.data : await file.data.text();
        tracks.push(JSON.parse(text) as Track);
      } catch {
        // archivo danado: se omite
      }
    }
    return tracks.sort((a, b) => b.startedAt - a.startedAt);
  },

  async deleteTrack(id: string) {
    await Filesystem.deleteFile({ path: `${TRACKS_DIR}/track-${id}.json`, directory: Directory.Data });
  },

  // dataUrl: "data:image/jpeg;base64,...." -> se guarda solo la parte base64.
  async savePhoto(dataUrl: string): Promise<string> {
    const path = `${PHOTOS_DIR}/photo-${Date.now()}.jpg`;
    await Filesystem.writeFile({
      path,
      data: dataUrl.split(',')[1] ?? '',
      directory: Directory.Data,
      recursive: true,
    });
    return path;
  },
};

export function useFilesystem() {
  return api;
}
