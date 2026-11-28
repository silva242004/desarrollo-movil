import type { Categoria } from './constants';

export interface Reporte {
  id: number;
  created_at: string;
  user_id: string;
  categoria: Categoria;
  descripcion: string;
  latitud: number;
  longitud: number;
  accel_x: number;
  accel_y: number;
  accel_z: number;
  elevation: number;
  temperatura_c: number;
  humedad_pct: number;
}

export type NuevoReporte = Omit<Reporte, 'id' | 'created_at' | 'user_id'>;

export interface Coords {
  lat: number;
  lon: number;
  accuracy: number;
}

export interface AccelSample {
  x: number;
  y: number;
  z: number;
}
