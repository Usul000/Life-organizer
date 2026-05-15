# 🔧 Guía para Desarrolladores — SDK e Integración

Esta guía explica cómo configurar el entorno de desarrollo, integrar el Organizador de Vida en un proyecto existente, o extender sus funcionalidades.

---

## ⚙️ Requisitos del sistema

| Herramienta | Versión mínima | Comprobación |
|-------------|---------------|--------------|
| Node.js | 18.0+ | `node --version` |
| npm | 9.0+ | `npm --version` |
| Git | 2.x | `git --version` |

---

## 🚀 Instalación del entorno de desarrollo

### 1. Clona el repositorio

```bash
git clone https://github.com/tu-usuario/organizador-vida.git
cd organizador-vida
```

### 2. Instala las dependencias

```bash
npm install
```

### 3. Levanta el servidor de desarrollo

```bash
npm run dev
```

La app estará disponible en [http://localhost:5173](http://localhost:5173) con **Hot Module Replacement** (los cambios se aplican al instante sin recargar).

---

## 📁 Estructura del proyecto

```
organizador-vida/
├── src/
│   ├── App.jsx              # Componente raíz
│   ├── main.jsx             # Punto de entrada
│   ├── index.css            # Estilos globales
│   └── components/
│       ├── Hoy.jsx          # Vista del día
│       ├── Tareas.jsx       # Módulo de tareas
│       ├── Habitos.jsx      # Módulo de hábitos
│       ├── Metas.jsx        # Módulo de metas
│       └── Notas.jsx        # Módulo de notas
├── public/
│   ├── manifest.json        # PWA manifest
│   └── icons/               # Iconos de la app
├── electron/
│   └── main.js              # Proceso principal de Electron
├── capacitor.config.ts      # Configuración Capacitor
├── vite.config.js           # Configuración Vite
└── package.json
```

---

## 🛠️ Scripts disponibles

```bash
npm run dev          # Servidor de desarrollo con HMR
npm run build        # Compilación de producción → /dist
npm run preview      # Previsualiza la build de producción
npm run lint         # Análisis estático del código
npm run test         # Ejecuta los tests
```

---

## 📦 Dependencias principales

```json
{
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.0.0"
  }
}
```

---

## 🔌 Integrar en un proyecto React existente

### Opción 1 — Copiar el componente directamente

Copia `src/App.jsx` a tu proyecto y úsalo:

```jsx
import VidaOrganizer from './components/VidaOrganizer';

function App() {
  return (
    <div>
      <VidaOrganizer />
    </div>
  );
}
```

### Opción 2 — Importar como módulo (próximamente en npm)

```bash
# En desarrollo — por ahora enlaza el repo directamente
npm install git+https://github.com/tu-usuario/organizador-vida.git
```

```jsx
import { VidaOrganizer } from 'organizador-vida';

function MiApp() {
  return <VidaOrganizer />;
}
```

---

## 🗃️ API de datos — Capa de almacenamiento

Por defecto la app usa `localStorage`. Puedes reemplazarla con cualquier backend:

### Estructura de datos

```typescript
interface Task {
  id: number;
  text: string;
  area: 'salud' | 'trabajo' | 'finanzas' | 'relaciones' | 'ocio' | 'personal';
  priority: 'Alta' | 'Media' | 'Baja';
  done: boolean;
  date: string; // ISO 'YYYY-MM-DD'
}

interface Habit {
  id: number;
  text: string;
  area: string;
  streak: number;
  completedDates: string[]; // Array de fechas ISO
}

interface Goal {
  id: number;
  text: string;
  area: string;
  deadline: string; // ISO 'YYYY-MM-DD'
  progress: number; // 0-100
  done: boolean;
}

interface AppState {
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  notes: string;
  energy: number; // 1-5
}
```

### Ejemplo: conectar con una API REST

```javascript
// storage.js — reemplaza localStorage con tu backend

const API_URL = 'https://tu-api.com';

export async function loadState() {
  const res = await fetch(`${API_URL}/state`, {
    headers: { Authorization: `Bearer ${getToken()}` }
  });
  return res.json();
}

export async function saveState(state) {
  await fetch(`${API_URL}/state`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(state)
  });
}
```

### Ejemplo: conectar con Supabase

```bash
npm install @supabase/supabase-js
```

```javascript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

export async function saveToSupabase(state) {
  const { error } = await supabase
    .from('vida_organizer')
    .upsert({ user_id: currentUser.id, data: state });
  if (error) console.error(error);
}
```

---

## 🎨 Personalización de estilos

Las áreas de vida y sus colores se definen en el array `AREAS`:

```javascript
const AREAS = [
  { id: 'salud',      label: 'Salud',      emoji: '🏃', color: '#4ade80' },
  { id: 'trabajo',    label: 'Trabajo',    emoji: '💼', color: '#60a5fa' },
  { id: 'finanzas',   label: 'Finanzas',   emoji: '💰', color: '#facc15' },
  { id: 'relaciones', label: 'Relaciones', emoji: '❤️', color: '#f87171' },
  { id: 'ocio',       label: 'Ocio',       emoji: '🎯', color: '#c084fc' },
  { id: 'personal',   label: 'Personal',   emoji: '🌱', color: '#fb923c' },
];
```

Modifica colores, emojis o añade nuevas áreas según tus necesidades.

---

## 🤝 Contribuir al proyecto

```bash
# 1. Fork en GitHub → luego clona tu fork
git clone https://github.com/tu-usuario/organizador-vida.git

# 2. Crea una rama con nombre descriptivo
git checkout -b feature/sincronizacion-nube

# 3. Haz tus cambios y escribe tests si aplica
# 4. Commit siguiendo Conventional Commits
git commit -m "feat: añadir sincronización con Supabase"

# 5. Push y abre un Pull Request
git push origin feature/sincronizacion-nube
```

### Convención de commits

| Prefijo | Uso |
|---------|-----|
| `feat:` | Nueva funcionalidad |
| `fix:` | Corrección de error |
| `docs:` | Cambios en documentación |
| `style:` | Cambios de formato/estilos |
| `refactor:` | Refactorización sin cambios funcionales |
| `chore:` | Tareas de mantenimiento |
