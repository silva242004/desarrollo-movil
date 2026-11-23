import { useEffect, useState } from 'react';

// Devuelve el valor despues de que deja de cambiar durante `delay` ms.
// Evita llamar a la API con cada tecla.
export function useDebouncedValue<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}
