// electron/preload.js — Puente seguro entre el proceso main y el renderer

const { contextBridge, ipcRenderer } = require('electron');

// Expone una API segura al renderer (la app React)
contextBridge.exposeInMainWorld('electronAPI', {
  // Información de la app
  getVersion: () => ipcRenderer.invoke('get-app-version'),
  getPlatform: () => ipcRenderer.invoke('get-platform'),

  // Escuchar eventos del menú
  onExportData: (callback) => ipcRenderer.on('export-data', callback),
  onImportData: (callback) => ipcRenderer.on('import-data', callback),

  // Limpiar listeners al desmontar
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel),
});
