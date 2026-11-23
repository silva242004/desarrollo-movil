import { useState } from 'react';
import {
  IonButton,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonLabel,
  IonPage,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { alertCircleOutline, imagesOutline, keyOutline } from 'ionicons/icons';
import GifGrid from '../components/GifGrid';
import GifDetailModal from '../components/GifDetailModal';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useGifSearch } from '../hooks/useGifSearch';
import { GIPHY_KEY } from '../services/giphy';
import type { Gif, Rating } from '../types';

const SUGGESTIONS = ['smile', 'gatos', 'party', 'programming', 'goal', 'thank you'];
const RATINGS: Rating[] = ['g', 'pg', 'pg-13'];

export default function SearchPage() {
  const [text, setText] = useState('');
  const [rating, setRating] = useState<Rating>('g');
  const [selected, setSelected] = useState<Gif | null>(null);
  const query = useDebouncedValue(text, 400);
  const { gifs, total, loading, error, hasMore, loadMore, retry } = useGifSearch(query, rating);

  const searching = query.trim().length > 0;
  const firstLoad = loading && gifs.length === 0;

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar color="primary">
          <IonTitle>GIF Finder</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar
            value={text}
            placeholder="Buscar GIFs..."
            debounce={0}
            onIonInput={(e) => setText(e.detail.value ?? '')}
            onIonClear={() => setText('')}
            enterkeyhint="search"
          />
        </IonToolbar>
        <IonToolbar>
          <IonSegment value={rating} onIonChange={(e) => setRating(e.detail.value as Rating)}>
            {RATINGS.map((r) => (
              <IonSegmentButton key={r} value={r}>
                <IonLabel>{r.toUpperCase()}</IonLabel>
              </IonSegmentButton>
            ))}
          </IonSegment>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {!GIPHY_KEY && (
          <div className="state-box">
            <IonIcon icon={keyOutline} color="warning" />
            <h2>Falta la API key</h2>
            <p>
              Copia <code>.env.example</code> como <code>.env</code>, pega tu key de GIPHY en{' '}
              <code>VITE_GIPHY_KEY</code> y reinicia <code>npm run dev</code>.
            </p>
          </div>
        )}

        {GIPHY_KEY && !searching && (
          <div className="state-box">
            <IonIcon icon={imagesOutline} color="medium" />
            <h2>Busca un GIF</h2>
            <p>Escribe arriba o prueba con una sugerencia:</p>
            <div>
              {SUGGESTIONS.map((s) => (
                <IonChip key={s} onClick={() => setText(s)}>
                  {s}
                </IonChip>
              ))}
            </div>
          </div>
        )}

        {searching && error && (
          <div className="state-box">
            <IonIcon icon={alertCircleOutline} color="danger" />
            <h2>Algo fallo</h2>
            <p>{error}</p>
            <IonButton onClick={retry}>Reintentar</IonButton>
          </div>
        )}

        {searching && firstLoad && (
          <div className="state-box">
            <IonSpinner name="crescent" />
          </div>
        )}

        {searching && !loading && !error && gifs.length === 0 && (
          <div className="state-box">
            <h2>Sin resultados</h2>
            <p>No hay GIFs para "{query.trim()}" con clasificacion {rating.toUpperCase()}.</p>
          </div>
        )}

        {gifs.length > 0 && (
          <>
            <IonText color="medium">
              <p className="result-count">
                {total.toLocaleString('es-CO')} resultados para "{query.trim()}"
              </p>
            </IonText>
            <GifGrid gifs={gifs} onSelect={setSelected} />
          </>
        )}

        <IonInfiniteScroll
          disabled={!hasMore || !!error}
          onIonInfinite={async (e) => {
            await loadMore();
            e.target.complete();
          }}
        >
          <IonInfiniteScrollContent loadingText="Cargando mas GIFs..." />
        </IonInfiniteScroll>

        {/* GIPHY pide mostrar la atribucion en las apps que usan su API. */}
        <p className="attribution">Powered by GIPHY</p>
      </IonContent>

      <GifDetailModal gif={selected} onClose={() => setSelected(null)} />
    </IonPage>
  );
}
