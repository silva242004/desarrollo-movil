# Challenge 08 - App de mapas con sensores (tracking)

> Complete the maps app by using different sensors. Some examples:
> Check if you have wifi to get current address, show the map, etc. /
> You could detect if the phone is moving or not, to start/stop tracking /
> Save the tracking in a JSON file, then make a history page to show previous
> tracking in a day / Take a picture and put the current location as a
> watermark / Vibrate the phone on start tracking / Stop tracking when battery
> is low / Create smart notifications (long time without moving, no
> connection, quick moving) / Show nearest places with OpenCage API

La consigna da ejemplos ("some examples") y no dice cuantos son obligatorios:
aqui quedaron **los 8**. Base de la app (Clase 08): mapa con Leaflet +
OpenStreetMap, posicion con `@capacitor/geolocation` y servicio con `fetch`
para OpenCage.

| Idea de la consigna | Donde esta resuelta |
|---|---|
| Revisar la conexion para obtener la direccion y mostrar el mapa | `src/hooks/useNetwork.ts` (`@capacitor/network`). Sin conexion no se pide la direccion (`MapPage.tsx`) ni se buscan lugares (`PlacesPanel.tsx`), y se muestra el chip rojo (`StatusChips.tsx`). La direccion viene de OpenCage: `src/services/opencage.ts` (`reverseGeocode`). |
| Detectar si el telefono se mueve para iniciar/detener el tracking | `src/hooks/useMotionDetector.ts` (`@capacitor/motion`: variacion del acelerometro) + "Modo automatico" en `MapPage.tsx`. Si se mueve y no hay tracking, inicia; si esta quieto 30 s con tracking activo, lo detiene (`useTracking.ts`). |
| Guardar el tracking en un JSON y hacer una pagina de historial del dia | Al detener, `src/hooks/useFilesystem.ts` escribe `tracks/track-<id>.json` (`@capacitor/filesystem`). `src/pages/HistoryPage.tsx` los lista **agrupados por dia** con el total del dia, y al tocar uno dibuja el recorrido en el mapa. Se pueden eliminar. |
| Tomar una foto con la ubicacion actual como marca de agua | Boton "Foto con ubicacion" (`MapPage.tsx`): `src/hooks/useCamera.ts` (`@capacitor/camera`) + `src/utils/watermark.ts` (canvas: latitud, longitud, direccion y fecha sobre la foto). Se puede guardar en el telefono (`photos/`). |
| Vibrar el telefono al iniciar el tracking | `useTracking.ts` -> `haptics.vibrate(300)` (`src/hooks/useHaptics.ts`, `@capacitor/haptics`). |
| Detener el tracking con bateria baja | `src/hooks/useBattery.ts` (`@capacitor/device`, se revisa cada 30 s). Con 15% o menos y sin cargar, `useTracking.ts` guarda lo recorrido, detiene el tracking y avisa. |
| Notificaciones inteligentes (mucho tiempo sin moverse, sin conexion, movimiento rapido) | `useTracking.ts` + `src/hooks/useNotifier.ts` (`@capacitor/local-notifications`). Sin moverse 5 min; se pierde la conexion con el tracking activo; velocidad mayor a 90 km/h. Cada alerta se repite como maximo cada 10 min y queda en la lista "Eventos" de la pantalla. |
| Mostrar lugares cercanos con la API de OpenCage | `src/components/PlacesPanel.tsx` + `nearbyPlaces` en `src/services/opencage.ts`: busca cafe, restaurante, farmacia o supermercado cerca de la posicion (parametro `proximity`), ordena por distancia real y los marca en el mapa. |

Los umbrales (15% de bateria, 5 min, 90 km/h, 30 s...) estan juntos en
`src/config.ts`.

Estructura: `src/hooks/` (un hook por sensor y `useTracking.ts`, que los
junta), `src/components/`, `src/pages/` (`MapPage`, `HistoryPage`),
`src/services/`, `src/utils/`.

Notas:

- **OpenCage no es un buscador de negocios**: es un geocodificador. Los lugares
  cercanos son una busqueda de texto con prioridad por cercania, sirve para la
  consigna pero los resultados pueden ser pocos o poco precisos.
- El mapa necesita internet para descargar los "tiles" de OpenStreetMap. Sin
  conexion se ve el marcador y el recorrido sobre fondo gris; el GPS y el
  guardado del JSON siguen funcionando.
- En segundo plano (pantalla apagada) Android puede pausar el GPS: para un
  tracking real con la app cerrada haria falta un servicio en segundo plano,
  que esta fuera del alcance del challenge.

## Configurar OpenCage

1. Crea una cuenta gratuita en https://opencagedata.com/ y copia tu API key
   (2.500 consultas al dia).
2. Copia `.env.example` como `.env` y pega la clave:

   ```
   VITE_OPENCAGE_KEY=tu_clave
   ```

Sin la clave la app funciona igual, pero no muestra direccion ni lugares (la
pantalla lo avisa).

## Como correrlo en el navegador

```bash
npm install
npm run dev
```

## Como correrlo en el telefono (Android)

```bash
npm install
npm run build
npx cap add android      # solo la primera vez
ionic cap run android    # o: npm run android
```

Despues de `npx cap add android`, agrega en
`android/app/src/main/AndroidManifest.xml`, dentro de `<manifest>`:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-feature android:name="android.hardware.location.gps" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
```

Los permisos de vibracion, notificaciones y estado de red los trae cada
plugin. En Android 13 o superior acepta el permiso de notificaciones cuando
la app lo pida. Si cambias algo en la web: `npm run build` y
`npx cap sync android`.

Para probarlo: inicia el tracking, camina unos metros, detenlo y abre
"Historial". Para ver la bateria baja o los avisos sin esperar, baja los
umbrales de `src/config.ts` mientras pruebas.

## Netlify (opcional)

`public/_redirects` ya trae `/* /index.html 200`. `npm run build` y subir
`dist`. Desplegada como web funciona todo menos lo nativo (vibracion real y
notificaciones del sistema, segun el navegador).
