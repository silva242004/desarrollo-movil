import { useContext } from 'react';
import { LocationContext } from '../context/LocationContext';

export function useLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) throw new Error('useLocation debe usarse dentro de LocationProvider');
  return ctx;
}
