import { Route } from 'react-router-dom';
import { IonRouterOutlet } from '@ionic/react';
import Login from '../pages/Login/Index';
import Register from '../pages/Register/Index';
import MapPage from '../pages/Map/Index';
import NewReport from '../pages/NewReport/Index';
import UserRoutes from './UserRoutes';
import PublicRoutes from './PublicRoutes';
import RedirectOnce from './RedirectOnce';

export default function AppRoutes() {
  return (
    <IonRouterOutlet>
      <Route path="/login" element={<PublicRoutes><Login /></PublicRoutes>} />
      <Route path="/register" element={<PublicRoutes><Register /></PublicRoutes>} />
      <Route path="/map" element={<UserRoutes><MapPage /></UserRoutes>} />
      <Route path="/new-report" element={<UserRoutes><NewReport /></UserRoutes>} />
      <Route path="/" element={<RedirectOnce to="/map" />} />
      <Route path="*" element={<RedirectOnce to="/map" />} />
    </IonRouterOutlet>
  );
}
