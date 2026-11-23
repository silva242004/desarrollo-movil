import { Route } from 'react-router-dom';
import { IonApp, IonRouterOutlet } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import MapPage from './pages/MapPage';
import HistoryPage from './pages/HistoryPage';

// Challenge 08 - App de mapas completada con sensores: red, bateria,
// movimiento, haptics, camara, filesystem, notificaciones y OpenCage.
function App() {
  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          <Route path="/" element={<MapPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
}

export default App;
