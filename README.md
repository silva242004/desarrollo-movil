# Challenge 08 (Clase 09) - Tareas con Supabase

> 1. Create the project, the tasks table with RLS, and the avatars bucket.
> 2. Registration, login, CRUD, and live list.
> 3. Use Ionic components and camera photo capture.

La diapositiva de la Clase 09 lo titula "Challenge 08", igual que el de mapas de la Clase 08. Por eso esta carpeta se llama `08b`.

App en Ionic React + TypeScript + `@supabase/supabase-js`.

| Punto de la consigna | Donde esta resuelto |
|---|---|
| Tabla `tasks` con RLS | `supabase/schema.sql`: tabla `tasks` (`id`, `title`, `description`, `completed`, `user_id default auth.uid()`, `created_at`) y 4 politicas (ver, crear, editar y borrar **solo mis tareas**), con el mismo formato de la clase. |
| Bucket `avatars` | Mismo SQL: bucket publico `avatars` y politicas para que cada usuario solo escriba en su carpeta `avatars/<uid>/`. |
| Registro y login | `src/hooks/useSupabaseAuth.ts` (custom hook) + `src/context/AuthContext.tsx`. Paginas `Login` y `Register` (nombre, email, password y confirmacion, con validaciones). La sesion queda guardada y no pide login otra vez; logout en Perfil. Los errores de Supabase se traducen al espanol (`src/lib/errors.ts`). |
| CRUD | `src/hooks/useSupabaseTasks.ts`: listar, crear, editar, marcar como completada y eliminar (deslizando el item, con confirmacion). Paginas `TasksList` y `TaskFormPage` (crear/editar). |
| Lista en vivo | Supabase Realtime (`postgres_changes` sobre `tasks`): lo que se cree, edite o borre desde otro telefono o desde el dashboard aparece sin recargar. El chip "En vivo" muestra el estado del canal. |
| Componentes Ionic | `IonList`, `IonItemSliding`, `IonCheckbox`, `IonSegment` (filtro Todas/Pendientes/Hechas), `IonFab`, `IonRefresher`, `IonAlert`, `IonToast`, `IonAvatar`... |
| Foto con la camara | `src/hooks/useAvatar.ts` + pagina `Perfil`: `@capacitor/camera` (camara o galeria), sube la foto a `avatars/<uid>/avatar.jpg` y guarda la URL publica en el perfil del usuario (`user_metadata.avatar_url`). Se ve en el perfil y en la barra de la lista. |

Rutas (`src/routes/AppRoutes.tsx`): `/login`, `/register`, `/tasks`, `/tasks/new`, `/tasks/:id/edit` y `/profile`. Las privadas redirigen al login si no hay sesion.

## Capturas

Tomadas en el navegador con una cuenta y tareas de prueba (las mismas pantallas corren en el telefono).

<table>
  <tr>
    <td align="center"><img src="docs/capturas/01-login.png" width="220"><br>Login</td>
    <td align="center"><img src="docs/capturas/02-lista-en-vivo.png" width="220"><br>Lista con el chip "En vivo" (Realtime)</td>
    <td align="center"><img src="docs/capturas/03-nueva-tarea.png" width="220"><br>Nueva tarea</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/04-eliminar.png" width="220"><br>Eliminar deslizando, con confirmacion</td>
    <td align="center"><img src="docs/capturas/05-perfil.png" width="220"><br>Perfil: foto con la camara y cerrar sesion</td>
  </tr>
</table>

## Configurar Supabase

1. Crear el proyecto en https://supabase.com (Free plan, region **South America (Sao Paulo)**).
2. **SQL Editor -> New query**: pegar todo `supabase/schema.sql` y darle **Run**. Esto crea la tabla, la RLS, activa Realtime y crea el bucket con sus politicas.
3. **Authentication -> Sign In / Providers -> Email**: para probar, desactivar **Confirm email**. Si queda activo, despues de registrarse hay que confirmar desde el correo antes de poder entrar, y el enlace no abre la app del telefono.
4. **Project Settings -> API Keys**: copiar `.env.example` como `.env` y pegar la **Project URL** y la **publishable key** (`sb_publishable_...`). Nunca la secret / service_role, porque se salta la RLS.

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_KEY=sb_publishable_xxxxxxxx
```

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

La carpeta `android/` ya esta creada, con el permiso de camara en `AndroidManifest.xml`.

## Como probar la lista en vivo

Abre la app en el telefono y, al mismo tiempo, en el dashboard ve a **Table Editor -> tasks**. Edita el titulo de una tarea o borra una fila: el cambio aparece en el telefono sin recargar. Tambien funciona con dos dispositivos logueados con la misma cuenta.
