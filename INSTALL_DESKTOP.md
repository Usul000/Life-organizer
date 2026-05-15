# 🖥️ Instalación en Escritorio — Windows y macOS

El Organizador de Vida puede ejecutarse como **aplicación nativa de escritorio** usando [Electron](https://www.electronjs.org/) o [Tauri](https://tauri.app/). También puedes ejecutarlo simplemente desde el navegador sin instalar nada extra.

---

## ⚡ Opción rápida — Ejecutar desde el navegador

Si solo quieres usarlo en tu ordenador sin instalación adicional:

```bash
git clone https://github.com/tu-usuario/organizador-vida.git
cd organizador-vida
npm install
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173). Puedes dejarlo abierto como una pestaña fija en tu navegador.

---

## 🔵 Opción A: App nativa con Electron

> Genera un instalador `.exe` (Windows) o `.dmg` (macOS) que cualquier usuario puede instalar sin tener Node.js.

### Requisitos

| Herramienta | Versión | Descarga |
|-------------|---------|----------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| Git | 2.x | [git-scm.com](https://git-scm.com) |
| Python | 3.x | Requerido por algunas dependencias nativas |

### Paso 1 — Instala las dependencias de Electron

```bash
npm install --save-dev electron electron-builder concurrently wait-on
```

### Paso 2 — Crea el proceso principal de Electron

Crea el archivo `electron/main.js`:

```javascript
const { app, BrowserWindow } = require('electron');
const path = require('path');

const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 780,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, '../public/icons/icon-512.png'),
    titleBarStyle: 'hiddenInset', // estilo macOS elegante
    backgroundColor: '#0f172a',
    title: 'Organizador de Vida',
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
    win.webContents.openDevTools();
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
```

### Paso 3 — Actualiza `package.json`

Añade o modifica estas secciones:

```json
{
  "main": "electron/main.js",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "electron:dev": "concurrently \"vite\" \"wait-on http://localhost:5173 && electron .\"",
    "electron:build:win": "npm run build && electron-builder --win",
    "electron:build:mac": "npm run build && electron-builder --mac",
    "electron:build:all": "npm run build && electron-builder --win --mac --linux"
  },
  "build": {
    "appId": "com.tuusuario.vidaorganizer",
    "productName": "Organizador de Vida",
    "directories": {
      "output": "release"
    },
    "files": [
      "dist/**/*",
      "electron/**/*"
    ],
    "win": {
      "target": ["nsis", "portable"],
      "icon": "public/icons/icon-512.png"
    },
    "mac": {
      "target": ["dmg", "zip"],
      "icon": "public/icons/icon-512.png",
      "category": "public.app-category.productivity"
    },
    "linux": {
      "target": ["AppImage", "deb"],
      "icon": "public/icons/icon-512.png",
      "category": "Utility"
    }
  }
}
```

### Paso 4 — Ejecutar en modo desarrollo

```bash
npm run electron:dev
```

Esto abrirá la ventana nativa de Electron con la app cargada.

---

### 📦 Generar instaladores

#### Windows (.exe)

```bash
npm run electron:build:win
```

Los archivos generados en `release/`:
- `Organizador de Vida Setup 1.0.0.exe` → instalador con asistente
- `Organizador de Vida 1.0.0.exe` → versión portable (sin instalación)

> **Nota:** Para firmar digitalmente el instalador en Windows (evitar avisos de SmartScreen) necesitas un certificado de código. Puedes obtenerlo en [SSL.com](https://www.ssl.com) o [DigiCert](https://www.digicert.com).

#### macOS (.dmg)

```bash
npm run electron:build:mac
```

Los archivos generados en `release/`:
- `Organizador de Vida-1.0.0.dmg` → imagen de disco para instalar arrastrando a Aplicaciones
- `Organizador de Vida-1.0.0-mac.zip` → versión comprimida

> **Nota:** Para distribuir fuera de la Mac App Store sin avisos de Gatekeeper, necesitas notarizar la app con una cuenta de **Apple Developer** ($99/año).

---

## 🟠 Opción B: App nativa con Tauri (recomendada para binarios ligeros)

> Tauri genera apps **10x más ligeras** que Electron (~5 MB vs ~150 MB) usando el WebView del sistema operativo.

### Requisitos adicionales para Tauri

**Windows:** Instala [WebView2 Runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) y [Visual Studio Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/).

**macOS:** Instala Xcode Command Line Tools:
```bash
xcode-select --install
```

**Ambos:** Instala Rust:
```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### Instalar Tauri

```bash
npm install --save-dev @tauri-apps/cli
npx tauri init
```

Durante la inicialización usa:
- **App name:** `Organizador de Vida`
- **Window title:** `Organizador de Vida`
- **Web assets:** `../dist`
- **Dev server URL:** `http://localhost:5173`
- **Dev command:** `npm run dev`
- **Build command:** `npm run build`

### Ejecutar en desarrollo

```bash
npx tauri dev
```

### Generar instaladores

```bash
# Windows → genera .msi y .exe
# macOS → genera .dmg y .app
npx tauri build
```

Los instaladores se generan en `src-tauri/target/release/bundle/`.

---

## 🆚 Comparativa Electron vs Tauri

| | Electron | Tauri |
|---|---|---|
| Tamaño del instalador | ~150 MB | ~5 MB |
| Uso de RAM | ~200 MB | ~30 MB |
| Velocidad de compilación | Media | Más lenta (compila Rust) |
| Compatibilidad | Excelente | Muy buena |
| Lenguaje backend | JavaScript | Rust |
| Ideal para | Prototipos rápidos | Producción y distribución |

---

## ❓ Problemas frecuentes

| Problema | Plataforma | Solución |
|----------|-----------|----------|
| `electron: command not found` | Ambas | Ejecuta `npm install` primero |
| Ventana en blanco al abrir | Ambas | Verifica que `dist/` existe (`npm run build`) |
| Aviso de seguridad al instalar | Windows | Normal sin certificado de código; pulsa "Más información → Ejecutar de todas formas" |
| Gatekeeper bloquea la app | macOS | Clic derecho → Abrir → Abrir en el diálogo |
| Error de Rust en Tauri | Ambas | Ejecuta `rustup update` para actualizar Rust |
| WebView2 no encontrado | Windows | Instala [WebView2 Runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/) |
