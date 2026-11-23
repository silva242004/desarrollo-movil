// Solo los campos de la respuesta de GIPHY que usa la app.
// Documentacion: https://developers.giphy.com/docs/api/schema#gif-object
export interface GiphyImage {
  url: string;
  width: string;
  height: string;
}

export interface Gif {
  id: string;
  title: string;
  url: string; // pagina del GIF en giphy.com
  rating: string;
  username: string;
  images: {
    fixed_width: GiphyImage;
    original: GiphyImage;
  };
}

export interface GiphySearchResponse {
  data: Gif[];
  pagination: { total_count: number; count: number; offset: number };
  meta: { status: number; msg: string };
}

export type Rating = 'g' | 'pg' | 'pg-13' | 'r';
