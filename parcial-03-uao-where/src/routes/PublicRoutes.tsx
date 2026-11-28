import type { ReactElement } from 'react';
import { useAuth } from '../hooks/useAuth';
import Loader from '../components/Shared/Loader/Index';
import RedirectOnce from './RedirectOnce';

export default function PublicRoutes({ children }: { children: ReactElement }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader fullScreen text="Cargando…" />;
  return user ? <RedirectOnce to="/map" /> : children;
}
