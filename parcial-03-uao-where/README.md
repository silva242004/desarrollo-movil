# UAO Where — reportes del campus

**Parcial 03 · Desarrollo de Software para Plataformas Móviles (UAO)**
Autor: Alex Silva

UAO Where es una app móvil para reportar hallazgos en el campus de la UAO: obstáculos, daños de infraestructura u otros. Cada reporte guarda dónde se hizo, el clima y la elevación de ese punto, y una lectura del acelerómetro del teléfono. Todos los usuarios autenticados ven los reportes de todos en un mapa.

## Capturas

| Login | Nuevo reporte (pasos 2 y 3) | Mapa con popup de un reporte |
|---|---|---|
| <img src="docs/capturas/01-login.jpg" width="240"> | <img src="docs/capturas/02-nuevo-reporte.png" width="240"> | <img src="docs/capturas/03-pantalla-telefono.png" width="240"> |

## Stack

| Capa | Tecnología |
|---|---|
| UI | Ionic 9 + React 19 + TypeScript, módulos SCSS, Poppins (Google Fonts) |
| Build | Vite 8 |
| Nativo | Capacitor 8 (Android), `@capacitor/geolocation`, `@capacitor/motion` |
| Mapa | Leaflet 1.9 + react-leaflet 5, teselas de OpenStreetMap |
| Backend | Supabase (Auth + Postgres con RLS) vía `@supabase/supabase-js` |
| Clima | Open-Meteo: `/v1/forecast` y `/v1/elevation` |

## Estructura

```
src/
  helpers/     supabaseClient, openMeteo, formatters, constants, errors, types
  context/     AuthContext, ReportsContext, LocationContext
  hooks/       useAuth, useReports, useLocation, useAccelerometer, useWeather
  pages/       Login, Register, Map, NewReport (Index.tsx + Index.module.scss)
  components/
    Index/     AuthLayout, TextField, WeatherCard, ReportPopup, StepCard, AccelMeter, markerIcons
    Shared/    Button, Loader, ErrorBanner, BrandLogo
  routes/      AppRoutes, UserRoutes (protegidas), PublicRoutes
  theme/       variables.css (paleta), map.css (marcadores de Leaflet)
supabase/schema.sql
```

## Configuración

### 1. Variables de entorno

Copia `.env.example` a `.env` y llena los valores de tu proyecto (Supabase → Project Settings → API):

```
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-o-publishable-key
```

El `.env` está en `.gitignore`; no se sube al repositorio.

### 2. Supabase

1. **Authentication → Sign In / Providers → Email**: desactiva **Confirm email** para que el registro entre directo.
2. **SQL Editor**: pega y ejecuta [`supabase/schema.sql`](supabase/schema.sql). Crea la tabla `reportes`, activa RLS y agrega dos políticas:
   - cualquier usuario autenticado **lee** todos los reportes;
   - cada usuario solo **crea** reportes con su propio `user_id`.

### 3. Correr en el navegador (solo UI)

```
npm install
npm run dev
```

En el PC no hay acelerómetro, así que el paso 2 de "Nuevo reporte" solo se puede probar en el teléfono.

### 4. Correr en Android

```
npm run build
npx cap sync android
npx cap run android
```

Si `npx cap run android` falla con "gradlew no se reconoce" (pasa con rutas que tienen espacios), compila desde `android/`:

```
cd android
.\gradlew.bat assembleDebug
adb install -r app\build\outputs\apk\debug\app-debug.apk
```

Necesita `ANDROID_HOME` apuntando al SDK (por ejemplo `%LOCALAPPDATA%\Android\Sdk`) y un JDK 21.

## Requisitos del enunciado e implementación

| Requisito | Implementación |
|---|---|
| Login y registro con Supabase | `context/AuthContext.tsx` (`signInWithPassword`, `signUp`, `onAuthStateChange`); `pages/Login`, `pages/Register` |
| La sesión persiste al reabrir la app | `helpers/supabaseClient.ts` con `persistSession: true`; `routes/PublicRoutes.tsx` manda directo a `/map` si hay sesión |
| Rutas protegidas y logout | `routes/UserRoutes.tsx` redirige a `/login` sin sesión; botón de salir en la barra del mapa |
| Errores de auth en español | `helpers/errors.ts` (`authError`): credenciales inválidas, correo ya registrado, contraseña corta, sin conexión |
| Mapa Leaflet centrado en la UAO | `pages/Map/Index.tsx` (`3.3537, -76.5223`, zoom 17, OSM con atribución) |
| Un marcador por reporte | `context/ReportsContext.tsx` carga `select * … order by created_at desc`; marcadores `divIcon` por categoría en `components/Index/markerIcons.ts` |
| Popup: categoría, descripción, fecha, temperatura, humedad, elevación | `components/Index/ReportPopup` (fecha en `es-CO`) |
| Ubicarme: permiso, centrar, marcador temporal | `context/LocationContext.tsx` (`requestPermissions` + `getCurrentPosition` con alta precisión y 10 s); marcador azul con pulso |
| Clima y elevación en cada toque de Ubicarme | `helpers/openMeteo.ts`: `Promise.all` de `/v1/forecast` (`current.temperature_2m`, `current.relative_humidity_2m`) y `/v1/elevation` (`elevation[0]`), timeout de 8 s con `AbortController`, verifica `res.ok` |
| WeatherCard con temperatura, humedad y elevación | `components/Index/WeatherCard` (flotante en el mapa y dentro del paso 1) |
| Acelerómetro 3 s en vivo | `hooks/useAccelerometer.ts`: `Motion.addListener('accel')` con `accelerationIncludingGravity`, barras y números en vivo (`components/Index/AccelMeter`) |
| Guarda la última muestra válida y deja de escuchar | Solo acepta x, y, z finitos; `listener.remove()` a los 3 s, al desmontar y en `useIonViewWillLeave` |
| Categoría (3 opciones) y descripción | Chips `Obstáculo`, `Infraestructura`, `Otro`; textarea de 280 caracteres con contador |
| Guardar solo con datos completos | `pages/NewReport`: botón deshabilitado hasta tener todo; `buildReport` valida de nuevo al enviar |
| Confirmación y marcador nuevo | Toast; el reporte se agrega al estado sin recargar, se vuelve al mapa y se abre su popup |
| Todas las columnas se llenan | El insert envía las 11 columnas de datos + `user_id`; `id` y `created_at` los pone Postgres |
| Mensaje + reintento ante fallas | `components/Shared/ErrorBanner` con **Reintentar**: permiso negado (y bloqueado → Ajustes), GPS sin señal o apagado, clima/elevación, carga de reportes, insert (sin perder el formulario) y acelerómetro sin muestras |
| UI propia | Paleta azul/verde en `theme/variables.css`, componentes con `.module.scss`, Poppins, bordes de 14–16 px |

## Pruebas en el dispositivo

Probado en un Xiaomi 23129RA5FL con Android 13 (APK debug):

- Registro e inicio de sesión; al cerrar la app a la fuerza y abrirla de nuevo entra directo al mapa.
- Ubicarme centra el mapa, pone el marcador con pulso y muestra temperatura, humedad y elevación.
- El acelerómetro cambia en vivo durante 3 s y se queda con la última lectura.
- Guardar muestra el toast, suma el marcador sin recargar y abre su popup.
- Con el permiso de ubicación bloqueado aparece el mensaje que manda a Ajustes, con Reintentar.
- Un permiso "Solo esta vez" que ya venció se vuelve a pedir, no se trata como bloqueado.

## Manejo de errores

| Caso | Comportamiento |
|---|---|
| Permiso de ubicación negado | Mensaje + Reintentar. Si Android ya no muestra el diálogo, explica cómo activarlo en Ajustes |
| GPS apagado, sin señal o timeout | Mensaje + Reintentar |
| Falla clima o elevación | ErrorBanner + Reintentar dentro de la WeatherCard; el mapa sigue usable |
| Falla carga de reportes | Banner arriba del mapa + Reintentar |
| Falla el insert | Banner + Reintentar; el formulario se conserva |
| Sin muestras del acelerómetro | Mensaje + Repetir captura |
