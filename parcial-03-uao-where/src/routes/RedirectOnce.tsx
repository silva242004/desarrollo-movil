import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

// IonRouterOutlet deja montadas las páginas anteriores; <Navigate> se volvería a disparar en cada cambio de ruta.
export default function RedirectOnce({ to }: { to: string }) {
  const navigate = useNavigate();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    navigate(to, { replace: true });
  }, [navigate, to]);
  return null;
}
