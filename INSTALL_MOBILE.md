# 📱 Instalación en Móvil — iOS y Android

Hay dos formas de instalar el Organizador de Vida en tu teléfono:

- **Opción A — PWA** (recomendada, sin tiendas): Instala directamente desde el navegador en segundos.
- **Opción B — App nativa** con Capacitor: Genera un `.apk` (Android) o `.ipa` (iOS) para distribuir o publicar en tiendas.

---

## Opción A: PWA (Progressive Web App) ⚡

> Sin código, sin tiendas. Funciona en cualquier dispositivo moderno.

### Paso 1 — Despliega la app (o usa la versión local)

Puedes desplegarla gratis en [Vercel](https://vercel.com) o [Netlify](https://netlify.com):

```bash
# Con Vercel CLI
npm install -g vercel
vercel --prod

# O con Netlify CLI
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

### Paso 2 — Añade el `manifest.json`

Crea el archivo `public/manifest.json`:

```json
{
  "name": "Organizador de Vida",
  "short_name": "MiVida",
  "description": "Tu sistema personal de productividad",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0f172a",
  "theme_color": "#818cf8",
  "orientation": "portrait",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

### Paso 3 — Instala en tu teléfono

**En Android (Chrome):**
1. Abre la URL de tu app en Chrome
2. Pulsa el menú `⋮` → **"Añadir a pantalla de inicio"**
3. Confirma → la app aparece como un icono nativo

**En iPhone/iPad (Safari):**
1. Abre la URL en Safari
2. Pulsa el botón de compartir `⎙`
3. Selecciona **"Añadir a pantalla de inicio"**
4. Confirma → icono instalado

---

## Opción B: App Nativa con Capacitor 🛠️

> Genera archivos `.apk` y `.ipa` reales para publicar en Google Play o App Store.

### Requisitos

| Herramienta | Versión mínima | Descarga |
|-------------|---------------|----------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| Android Studio | 2023+ | Para compilar Android |
| Xcode | 15+ | Para compilar iOS (solo macOS) |
| Java JDK | 17+ | Necesario para Android |

### Paso 1 — Instala dependencias

```bash
npm install
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android @capacitor/ios
```

### Paso 2 — Inicializa Capacitor

```bash
npx cap init "Organizador de Vida" "com.tuusuario.vidaorganizer" --web-dir=dist
```

### Paso 3 — Compila la app web

```bash
npm run build
```

### Paso 4 — Añade las plataformas

```bash
# Android
npx cap add android

# iOS (solo en macOS)
npx cap add ios
```

### Paso 5 — Sincroniza los archivos

```bash
npx cap sync
```

---

### 📱 Compilar para Android

```bash
# Abre Android Studio
npx cap open android
```

En Android Studio:
1. Espera a que Gradle sincronice
2. Conecta tu teléfono por USB (activa **Depuración USB** en Ajustes del móvil)
3. Pulsa **▶ Run** para instalar directamente en tu teléfono
4. Para generar el `.apk`: `Build → Generate Signed APK`

```bash
# O directamente desde terminal
cd android && ./gradlew assembleDebug
# El .apk estará en: android/app/build/outputs/apk/debug/
```

---

### 🍎 Compilar para iOS (solo macOS)

```bash
# Abre Xcode
npx cap open ios
```

En Xcode:
1. Selecciona tu dispositivo o simulador en la barra superior
2. Pulsa **▶** para compilar y ejecutar
3. Para publicar en App Store: necesitas una cuenta de **Apple Developer** ($99/año)

---

## 🔄 Actualizar la app

Cada vez que hagas cambios:

```bash
npm run build
npx cap sync

# Vuelve a abrir Android Studio o Xcode para compilar
npx cap open android   # o ios
```

---

## ❓ Problemas frecuentes

| Problema | Solución |
|----------|----------|
| `JAVA_HOME not set` | Instala JDK 17 y añádelo al PATH |
| `SDK not found` en Android Studio | Instala Android SDK desde SDK Manager |
| Error de permisos en iOS | Revisa los certificados en Xcode → Signing |
| App en blanco tras compilar | Verifica que `webDir` en `capacitor.config.ts` apunta a `dist` |
