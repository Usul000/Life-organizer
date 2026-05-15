// src/hooks/useVidaState.js
// Hook personalizado para gestionar el estado global del Organizador de Vida

import { useState, useEffect } from 'react';

const DEFAULT_STATE = {
  tasks: [],
  habits: [],
  goals: [],
  notes: '',
  energy: 3,
};

/**
 * Hook principal del Organizador de Vida.
 * Gestiona el estado completo y lo persiste en localStorage.
 *
 * @param {string} storageKey - Clave de localStorage (por defecto 'vida_organizer')
 * @returns {{ state, setState, resetState, exportData, importData }}
 *
 * @example
 * const { state, setState } = useVidaState();
 * // Añadir tarea:
 * setState(s => ({ ...s, tasks: [...s.tasks, nuevaTarea] }));
 */
export function useVidaState(storageKey = 'vida_organizer') {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? { ...DEFAULT_STATE, ...JSON.parse(saved) } : DEFAULT_STATE;
    } catch {
      return DEFAULT_STATE;
    }
  });

  // Persistir en localStorage en cada cambio
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch (err) {
      console.warn('[useVidaState] No se pudo guardar en localStorage:', err);
    }
  }, [state, storageKey]);

  /**
   * Exporta todos los datos como JSON descargable
   */
  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `organizador-vida-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Importa datos desde un archivo JSON
   * @param {File} file - Archivo JSON exportado previamente
   */
  async function importData(file) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      setState({ ...DEFAULT_STATE, ...parsed });
      return { success: true };
    } catch {
      return { success: false, error: 'El archivo no tiene el formato correcto' };
    }
  }

  /**
   * Reinicia todos los datos al estado vacío
   */
  function resetState() {
    setState(DEFAULT_STATE);
  }

  return { state, setState, resetState, exportData, importData };
}
