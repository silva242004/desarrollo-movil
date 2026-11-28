import { useMemo, useState, type CSSProperties } from 'react';
import { IonContent, IonIcon, IonPage, useIonRouter, useIonToast } from '@ionic/react';
import {
  arrowBackOutline,
  checkmarkCircle,
  locateOutline,
  pulseOutline,
  refreshOutline,
  saveOutline,
} from 'ionicons/icons';
import StepCard, { type StepState } from '../../components/Index/StepCard/Index';
import WeatherCard from '../../components/Index/WeatherCard/Index';
import AccelMeter from '../../components/Index/AccelMeter/Index';
import Button from '../../components/Shared/Button/Index';
import ErrorBanner from '../../components/Shared/ErrorBanner/Index';
import { CATEGORIAS, CATEGORY_STYLE, DESC_MAX, DESC_MIN, isCategoria, type Categoria } from '../../helpers/constants';
import type { NuevoReporte } from '../../helpers/types';
import { useLocation } from '../../hooks/useLocation';
import { useAccelerometer } from '../../hooks/useAccelerometer';
import { useReports } from '../../hooks/useReports';
import styles from './Index.module.scss';

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

function buildReport(
  loc: ReturnType<typeof useLocation>,
  accel: ReturnType<typeof useAccelerometer>['sample'],
  categoria: Categoria | null,
  descripcion: string
): NuevoReporte | null {
  const desc = descripcion.trim();
  if (!loc.coords || !loc.weather || !accel || !isCategoria(categoria)) return null;
  if (desc.length < DESC_MIN || desc.length > DESC_MAX) return null;
  const report: NuevoReporte = {
    categoria,
    descripcion: desc,
    latitud: loc.coords.lat,
    longitud: loc.coords.lon,
    accel_x: accel.x,
    accel_y: accel.y,
    accel_z: accel.z,
    elevation: loc.weather.elevation,
    temperatura_c: loc.weather.temperatura_c,
    humedad_pct: loc.weather.humedad_pct,
  };
  const numbers = Object.values(report).filter((v) => typeof v !== 'string');
  return numbers.every(finite) ? report : null;
}

export default function NewReport() {
  const router = useIonRouter();
  const [toast] = useIonToast();
  const location = useLocation();
  const accel = useAccelerometer();
  const { createReport } = useReports();

  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [descripcion, setDescripcion] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const step1Done = Boolean(location.coords && location.weather);
  const step2Done = accel.status === 'done' && accel.sample !== null;
  const descLen = descripcion.trim().length;
  const step3Done = isCategoria(categoria) && descLen >= DESC_MIN;

  const step1: StepState = step1Done ? 'done' : 'active';
  const step2: StepState = step2Done ? 'done' : step1Done || accel.status === 'capturing' ? 'active' : 'pending';
  const step3: StepState = step3Done ? 'done' : step1Done && step2Done ? 'active' : 'pending';

  const draft = useMemo(
    () => buildReport(location, accel.sample, categoria, descripcion),
    [location, accel.sample, categoria, descripcion]
  );

  const goBack = () => {
    if (router.canGoBack()) router.goBack();
    else router.push('/map', 'root', 'replace');
  };

  const save = async () => {
    const report = buildReport(location, accel.sample, categoria, descripcion);
    if (!report) {
      setSaveError('Faltan datos: completa los tres pasos antes de guardar.');
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await createReport(report);
      await toast({
        message: 'Reporte guardado. ¡Gracias por ayudar al campus!',
        duration: 2200,
        color: 'success',
        position: 'top',
        icon: checkmarkCircle,
        cssClass: 'uw-toast',
      });
      accel.reset();
      setCategoria(null);
      setDescripcion('');
      goBack();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'No se pudo guardar el reporte.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <IonPage>
      <header className={styles.header}>
        <button type="button" className={styles.back} onClick={goBack} aria-label="Volver al mapa">
          <IonIcon icon={arrowBackOutline} />
        </button>
        <div>
          <h1>Nuevo reporte</h1>
          <p>Tres pasos y listo</p>
        </div>
      </header>

      <IonContent className={styles.content}>
        <div className={styles.steps}>
          <StepCard number={1} title="Ubicación" state={step1}>
            {location.coords ? (
              <WeatherCard
                compact
                coords={location.coords}
                data={location.weather}
                loading={location.weatherLoading}
                error={location.weatherError}
                onRetry={location.retryWeather}
              />
            ) : (
              <p className={styles.muted}>Aún no tenemos tu ubicación. Ubícate para continuar.</p>
            )}
            {location.error && (
              <ErrorBanner className={styles.inlineError} message={location.error.message} />
            )}
            <Button
              variant={location.coords ? 'ghost' : 'primary'}
              block
              className={styles.stepBtn}
              loading={location.locating}
              onClick={location.locate}
              icon={<IonIcon icon={locateOutline} />}
            >
              {location.coords ? 'Actualizar ubicación' : location.error ? 'Reintentar' : 'Ubicarme'}
            </Button>
          </StepCard>

          <StepCard number={2} title="Movimiento" state={step2}>
            <p className={styles.muted}>
              {accel.status === 'capturing'
                ? 'Capturando… mueve el teléfono.'
                : 'Capturamos el acelerómetro durante 3 segundos y guardamos la última lectura.'}
            </p>
            <AccelMeter value={accel.status === 'capturing' ? accel.live : accel.sample ?? accel.live} active={accel.status === 'capturing'} />
            {accel.status === 'capturing' && (
              <div className={styles.progress}>
                <span style={{ width: `${accel.progress * 100}%` }} />
              </div>
            )}
            {accel.error && <ErrorBanner className={styles.inlineError} message={accel.error} />}
            <Button
              variant={step2Done ? 'ghost' : 'primary'}
              block
              className={styles.stepBtn}
              loading={accel.status === 'capturing'}
              onClick={accel.capture}
              icon={<IonIcon icon={step2Done || accel.error ? refreshOutline : pulseOutline} />}
            >
              {accel.status === 'capturing'
                ? 'Capturando…'
                : step2Done
                  ? 'Repetir captura'
                  : accel.error
                    ? 'Repetir captura'
                    : 'Capturar movimiento'}
            </Button>
          </StepCard>

          <StepCard number={3} title="Hallazgo" state={step3}>
            <p className={styles.label}>Categoría</p>
            <div className={styles.chips} role="radiogroup" aria-label="Categoría">
              {CATEGORIAS.map((c) => {
                const selected = categoria === c;
                return (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`${styles.chip} ${selected ? styles.chipOn : ''}`}
                    style={{ '--chip-color': CATEGORY_STYLE[c].color } as CSSProperties}
                    onClick={() => setCategoria(c)}
                  >
                    <span dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 24 24">${CATEGORY_STYLE[c].icon}</svg>` }} />
                    {c}
                  </button>
                );
              })}
            </div>

            <label className={styles.label} htmlFor="descripcion">
              Descripción
            </label>
            <textarea
              id="descripcion"
              className={styles.textarea}
              maxLength={DESC_MAX}
              rows={4}
              placeholder="Ej.: hay un hueco frente a la entrada del edificio Central"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value.slice(0, DESC_MAX))}
            />
            <div className={styles.counter}>
              <span className={descLen > 0 && descLen < DESC_MIN ? styles.warn : ''}>
                {descLen > 0 && descLen < DESC_MIN ? `Mínimo ${DESC_MIN} caracteres` : ''}
              </span>
              <span>
                {descripcion.length}/{DESC_MAX}
              </span>
            </div>
          </StepCard>

          {saveError && (
            <ErrorBanner title="No se guardó el reporte" message={saveError} onRetry={save} retrying={saving} />
          )}
        </div>
      </IonContent>

      <footer className={styles.footer}>
        <Button
          variant="success"
          block
          disabled={!draft}
          loading={saving}
          onClick={save}
          icon={<IonIcon icon={saveOutline} />}
        >
          Guardar reporte
        </Button>
      </footer>
    </IonPage>
  );
}
