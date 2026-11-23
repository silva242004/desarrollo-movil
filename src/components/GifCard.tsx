import type { Gif } from '../types';

interface Props {
  gif: Gif;
  onSelect: (gif: Gif) => void;
}

// Una celda de la grilla. Usa la version "fixed_width" (200 px de ancho),
// que es la recomendada por GIPHY para listas porque pesa menos.
export default function GifCard({ gif, onSelect }: Props) {
  const img = gif.images.fixed_width;
  const ratio = Number(img.height) / Number(img.width) || 1;
  return (
    <button
      type="button"
      className="gif-card"
      style={{ aspectRatio: `1 / ${ratio}` }}
      onClick={() => onSelect(gif)}
      aria-label={gif.title || 'GIF sin titulo'}
    >
      <img src={img.url} alt={gif.title} loading="lazy" />
    </button>
  );
}
