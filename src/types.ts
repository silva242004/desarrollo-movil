export interface TrackPoint {
  lat: number;
  lng: number;
  time: number;
  speed: number | null;
}

// Un recorrido guardado como JSON en el telefono (Filesystem).
export interface Track {
  id: string;
  startedAt: number;
  endedAt: number;
  distance: number; // metros
  points: TrackPoint[];
  stopReason: string;
}

export interface Place {
  name: string;
  lat: number;
  lng: number;
  distance: number; // metros desde la posicion actual
}

export interface AppEvent {
  id: number;
  time: number;
  text: string;
}
