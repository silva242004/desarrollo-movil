import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { AuthProvider } from './context/AuthContext';
import { ReportsProvider } from './context/ReportsContext';
import { LocationProvider } from './context/LocationContext';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <AuthProvider>
          <ReportsProvider>
            <LocationProvider>
              <AppRoutes />
            </LocationProvider>
          </ReportsProvider>
        </AuthProvider>
      </IonReactRouter>
    </IonApp>
  );
}
