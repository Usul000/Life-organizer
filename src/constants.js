// src/constants.js
// Constantes globales del Organizador de Vida

export const AREAS = [
  { id: 'salud',      label: 'Salud',      emoji: '🏃', color: '#4ade80' },
  { id: 'trabajo',    label: 'Trabajo',    emoji: '💼', color: '#60a5fa' },
  { id: 'finanzas',   label: 'Finanzas',   emoji: '💰', color: '#facc15' },
  { id: 'relaciones', label: 'Relaciones', emoji: '❤️', color: '#f87171' },
  { id: 'ocio',       label: 'Ocio',       emoji: '🎯', color: '#c084fc' },
  { id: 'personal',   label: 'Personal',   emoji: '🌱', color: '#fb923c' },
];

export const PRIORITIES = ['Alta', 'Media', 'Baja'];

export const PRIORITY_COLORS = {
  Alta: '#ef4444',
  Media: '#facc15',
  Baja: '#4ade80',
};

export const ENERGY_LABELS = ['', 'Agotado', 'Cansado', 'Normal', 'Bien', 'Excelente'];
export const ENERGY_COLORS = ['', '#ef4444', '#f97316', '#facc15', '#4ade80', '#22c55e'];
