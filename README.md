# Challenge 09 - Buscador de GIFs con la API de GIPHY

> 1. Create an account in https://developers.giphy.com/
> 2. Add one App and read api documentation from GIPHY
> 3. Create a new project to search and show Gifs, you could search by writing in an input field, then show the Gifs in screen.
> 4. Set the api key into environment variables (.env)
> 5. Use search api to get gifs from Giphy
> 6. Implement Fetch / Axios to call the api.

App en Ionic React + TypeScript (Clase 11: API requests).

| Punto de la consigna | Donde esta resuelto |
|---|---|
| Cuenta y App en GIPHY | App tipo **API** (no SDK) en el dashboard de developers.giphy.com. |
| Buscar escribiendo en un input y mostrar los GIFs | `src/pages/SearchPage.tsx`: `IonSearchbar` + grilla `src/components/GifGrid.tsx`. Busca sola mientras se escribe, con debounce de 400 ms (`src/hooks/useDebouncedValue.ts`) para no gastar una peticion por tecla. |
| API key en `.env` | `VITE_GIPHY_KEY`, leida en `src/services/giphy.ts` con `import.meta.env`. `.env` esta en `.gitignore`; se sube solo `.env.example`. |
| Search API | `GET https://api.giphy.com/v1/gifs/search` con `api_key`, `q`, `limit`, `offset`, `rating` y `lang`. |
| Fetch / Axios | `fetch` + `URLSearchParams`, igual que el ejemplo de la diapositiva (`src/services/giphy.ts`). |

Extras:

- **Scroll infinito** (`IonInfiniteScroll`): pide la siguiente pagina con `offset` (24 GIFs por pagina).
- **Filtro de clasificacion** G / PG / PG-13 (`IonSegment`), que se manda como `rating`.
- **Detalle** en un `IonModal`: GIF en tamano original, autor, clasificacion, compartir (`@capacitor/share`), copiar enlace y abrir en GIPHY.
- **Estados**: sin key, sin resultados, error de red, key rechazada (401/403) y limite de peticiones (429), con boton de reintentar.
- Si el usuario sigue escribiendo, la peticion anterior se cancela con `AbortController`.
- Atribucion "Powered by GIPHY", que GIPHY pide en las apps que usan su API.

Estructura: `src/services/giphy.ts` (llamada a la API), `src/hooks/` (busqueda y debounce), `src/components/` (grilla, tarjeta y modal), `src/pages/SearchPage.tsx`.

## Capturas

<table>
  <tr>
    <td align="center"><img src="docs/capturas/01-inicio.png" width="220"><br>Inicio con sugerencias</td>
    <td align="center"><img src="docs/capturas/02-resultados.png" width="220"><br>Busqueda "smile" con la API real (telefono)</td>
    <td align="center"><img src="docs/capturas/03-detalle.png" width="220"><br>Detalle del GIF (telefono)</td>
  </tr>
</table>

## Configurar la API key

1. En https://developers.giphy.com/dashboard/ -> **Create an App** -> elegir **API** (no SDK).
2. Copiar `.env.example` como `.env` y pegar la key:

   ```
   VITE_GIPHY_KEY=tu_api_key
   ```

3. Reiniciar `npm run dev` (Vite lee el `.env` al arrancar).

La key beta permite 100 busquedas por hora.

## Correrlo

```bash
npm install
npm run dev
```

En el telefono (Android):

```bash
npm run build
npx cap sync android
npx cap open android   # y Run en Android Studio
```

La carpeta `android/` ya esta creada. Solo necesita el permiso de internet, que Capacitor agrega por defecto.
