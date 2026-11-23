import type { Gif } from '../types';
import GifCard from './GifCard';

interface Props {
  gifs: Gif[];
  onSelect: (gif: Gif) => void;
}

// Grilla tipo "masonry" con columnas CSS: cada GIF conserva su proporcion.
export default function GifGrid({ gifs, onSelect }: Props) {
  return (
    <div className="gif-grid">
      {gifs.map((gif) => (
        <GifCard key={gif.id} gif={gif} onSelect={onSelect} />
      ))}
    </div>
  );
}
