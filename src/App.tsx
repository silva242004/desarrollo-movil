import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { AuthProvider } from './context/AuthContext';
import { TasksProvider } from './context/TasksContext';
import AppRoutes from './routes/AppRoutes';

// Challenge 08 de la Clase 09 (Supabase): registro, login, CRUD de tareas
// con RLS, lista en vivo (Realtime) y foto de perfil con la camara (Storage).
export default function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <AuthProvider>
          <TasksProvider>
            <AppRoutes />
          </TasksProvider>
        </AuthProvider>
      </IonReactRouter>
    </IonApp>
  );
}
