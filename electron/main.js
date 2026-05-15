// electron/main.js — Proceso principal de Electron

const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const os = require('os');

const isDev = process.env.NODE_ENV === 'development';
const isMac = process.platform === 'darwin';

// ─── Crear ventana principal ───────────────────────────────────────────────
function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../public/icons/icon-512.png'),
    titleBarStyle: isMac ? 'hiddenInset' : 'default',
    backgroundColor: '#0f172a',
    title: 'Organizador de Vida',
    show: false, // no mostrar hasta que esté listo (evita flash blanco)
  });

  // Mostrar cuando el contenido esté listo
  win.once('ready-to-show', () => {
    win.show();
    if (isDev) win.webContents.openDevTools();
  });

  // Cargar la app
  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // Abrir enlaces externos en el navegador del sistema
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  return win;
}

// ─── Menú de la aplicación ─────────────────────────────────────────────────
function buildMenu() {
  const template = [
    ...(isMac ? [{
      label: app.name,
      submenu: [
        { role: 'about', label: 'Acerca de Organizador de Vida' },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide', label: 'Ocultar' },
        { role: 'hideOthers', label: 'Ocultar otras' },
        { role: 'unhide', label: 'Mostrar todo' },
        { type: 'separator' },
        { role: 'quit', label: 'Salir' },
      ],
    }] : []),
    {
      label: 'Archivo',
      submenu: [
        {
          label: 'Exportar datos',
          accelerator: 'CmdOrCtrl+E',
          click: (_, win) => win.webContents.send('export-data'),
        },
        {
          label: 'Importar datos',
          accelerator: 'CmdOrCtrl+I',
          click: (_, win) => win.webContents.send('import-data'),
        },
        { type: 'separator' },
        isMac ? { role: 'close', label: 'Cerrar ventana' } : { role: 'quit', label: 'Salir' },
      ],
    },
    {
      label: 'Editar',
      submenu: [
        { role: 'undo', label: 'Deshacer' },
        { role: 'redo', label: 'Rehacer' },
        { type: 'separator' },
        { role: 'cut', label: 'Cortar' },
        { role: 'copy', label: 'Copiar' },
        { role: 'paste', label: 'Pegar' },
        { role: 'selectAll', label: 'Seleccionar todo' },
      ],
    },
    {
      label: 'Ver',
      submenu: [
        { role: 'reload', label: 'Recargar' },
        { role: 'toggleDevTools', label: 'Herramientas de desarrollo' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Tamaño original' },
        { role: 'zoomIn', label: 'Aumentar zoom' },
        { role: 'zoomOut', label: 'Reducir zoom' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Pantalla completa' },
      ],
    },
    {
      label: 'Ventana',
      submenu: [
        { role: 'minimize', label: 'Minimizar' },
        { role: 'zoom', label: 'Zoom' },
        ...(isMac ? [
          { type: 'separator' },
          { role: 'front', label: 'Traer al frente' },
        ] : [
          { role: 'close', label: 'Cerrar' },
        ]),
      ],
    },
    {
      label: 'Ayuda',
      submenu: [
        {
          label: 'GitHub del proyecto',
          click: () => shell.openExternal('https://github.com/tu-usuario/organizador-vida'),
        },
        {
          label: 'Reportar un problema',
          click: () => shell.openExternal('https://github.com/tu-usuario/organizador-vida/issues'),
        },
        { type: 'separator' },
        {
          label: 'Acerca de',
          click: () => {
            const { dialog } = require('electron');
            dialog.showMessageBox({
              type: 'info',
              title: 'Organizador de Vida',
              message: 'Organizador de Vida',
              detail: `Versión: ${app.getVersion()}\nElectron: ${process.versions.electron}\nNode: ${process.versions.node}\nSistema: ${os.type()} ${os.release()}`,
              buttons: ['Cerrar'],
              icon: path.join(__dirname, '../public/icons/icon-512.png'),
            });
          },
        },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ─── Ciclo de vida de la app ───────────────────────────────────────────────
app.whenReady().then(() => {
  createWindow();
  buildMenu();

  app.on('activate', () => {
    // En macOS, recrear la ventana al pulsar el icono del dock
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (!isMac) app.quit();
});

// ─── IPC — comunicación entre renderer y main ─────────────────────────────
ipcMain.handle('get-app-version', () => app.getVersion());
ipcMain.handle('get-platform', () => process.platform);
