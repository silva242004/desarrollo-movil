import { useContext } from 'react';
import { ReportsContext } from '../context/ReportsContext';

export function useReports() {
  const ctx = useContext(ReportsContext);
  if (!ctx) throw new Error('useReports debe usarse dentro de ReportsProvider');
  return ctx;
}
