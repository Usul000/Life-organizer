#!/bin/bash

# ============================================================
#   🌟  ORGANIZADOR DE VIDA — Instalador macOS
# ============================================================

set -e  # Salir inmediatamente si cualquier comando falla

# Colores para la terminal
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
BOLD='\033[1m'
RESET='\033[0m'

REPO_DIR="$HOME/organizador-vida"
REPO_URL="https://github.com/tu-usuario/organizador-vida.git"

echo ""
echo -e "${CYAN}${BOLD}  ============================================${RESET}"
echo -e "${CYAN}${BOLD}   🌟  ORGANIZADOR DE VIDA — macOS Installer${RESET}"
echo -e "${CYAN}${BOLD}  ============================================${RESET}"
echo ""

# ─── Detectar arquitectura (Intel vs Apple Silicon) ──────────────────────
ARCH=$(uname -m)
if [ "$ARCH" = "arm64" ]; then
    echo -e "  ${GREEN}[INFO]${RESET} Apple Silicon (M1/M2/M3) detectado"
else
    echo -e "  ${GREEN}[INFO]${RESET} Intel Mac detectado"
fi

# ─── Comprobar Homebrew ───────────────────────────────────────────────────
echo ""
echo -e "  ${BOLD}[1/6] Comprobando Homebrew...${RESET}"
if ! command -v brew &>/dev/null; then
    echo -e "  ${YELLOW}[AVISO]${RESET} Homebrew no encontrado. Instalando..."
    /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

    # Añadir Homebrew al PATH para Apple Silicon
    if [ "$ARCH" = "arm64" ]; then
        echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> "$HOME/.zprofile"
        eval "$(/opt/homebrew/bin/brew shellenv)"
    fi
else
    echo -e "  ${GREEN}[OK]${RESET} Homebrew $(brew --version | head -1) detectado"
fi

# ─── Comprobar Node.js ────────────────────────────────────────────────────
echo ""
echo -e "  ${BOLD}[2/6] Comprobando Node.js...${RESET}"
if ! command -v node &>/dev/null; then
    echo -e "  ${YELLOW}[INSTALANDO]${RESET} Node.js LTS via Homebrew..."
    brew install node
else
    NODE_VER=$(node --version)
    NODE_MAJOR=$(echo "$NODE_VER" | cut -d'.' -f1 | tr -d 'v')
    if [ "$NODE_MAJOR" -lt 18 ]; then
        echo -e "  ${YELLOW}[AVISO]${RESET} Node.js $NODE_VER es muy antiguo. Actualizando..."
        brew upgrade node
    else
        echo -e "  ${GREEN}[OK]${RESET} Node.js $NODE_VER detectado"
    fi
fi

# ─── Comprobar Git ────────────────────────────────────────────────────────
echo ""
echo -e "  ${BOLD}[3/6] Comprobando Git...${RESET}"
if ! command -v git &>/dev/null; then
    echo -e "  ${YELLOW}[INSTALANDO]${RESET} Git via Xcode Command Line Tools..."
    xcode-select --install
    echo -e "  ${YELLOW}[AVISO]${RESET} Instala Xcode CLT y vuelve a ejecutar este script."
    exit 1
else
    echo -e "  ${GREEN}[OK]${RESET} $(git --version) detectado"
fi

# ─── Clonar o actualizar repositorio ─────────────────────────────────────
echo ""
echo -e "  ${BOLD}[4/6] Preparando el proyecto...${RESET}"
if [ -d "$REPO_DIR/.git" ]; then
    echo -e "  Actualizando repositorio existente en $REPO_DIR..."
    cd "$REPO_DIR"
    git pull origin main
else
    echo -e "  Clonando repositorio en $REPO_DIR..."
    git clone "$REPO_URL" "$REPO_DIR"
    cd "$REPO_DIR"
fi
echo -e "  ${GREEN}[OK]${RESET} Repositorio listo"

# ─── Instalar dependencias npm ────────────────────────────────────────────
echo ""
echo -e "  ${BOLD}[5/6] Instalando dependencias npm...${RESET}"
echo -e "  (Puede tardar 1-2 minutos la primera vez)"
npm install --silent
echo -e "  ${GREEN}[OK]${RESET} Dependencias instaladas"

# ─── Compilar app web ─────────────────────────────────────────────────────
echo ""
echo -e "  ${BOLD}[6/6] Compilando la aplicación...${RESET}"
npm run build --silent
echo -e "  ${GREEN}[OK]${RESET} Compilación completada"

# ─── Generar .dmg para macOS ──────────────────────────────────────────────
echo ""
echo -e "  ${CYAN}Generando instalador .dmg para macOS...${RESET}"
echo -e "  ${YELLOW}(Esto puede tardar varios minutos la primera vez)${RESET}"
echo ""

if npm run electron:build:mac; then
    echo ""
    echo -e "  ${GREEN}${BOLD}============================================${RESET}"
    echo -e "  ${GREEN}${BOLD}  INSTALADOR .dmg GENERADO CORRECTAMENTE${RESET}"
    echo -e "  ${GREEN}${BOLD}============================================${RESET}"
    echo ""
    echo -e "  Encuentra tu instalador en:"
    echo -e "  ${CYAN}$REPO_DIR/release/${RESET}"
    echo ""
    echo -e "  Archivos generados:"
    ls "$REPO_DIR/release/"*.dmg 2>/dev/null && echo "" || true
    echo -e "  Para instalar: abre el .dmg y arrastra la app a la carpeta Aplicaciones."
    echo ""

    # Abrir la carpeta release en Finder
    open "$REPO_DIR/release/" 2>/dev/null || true

    # Crear alias en el Escritorio
    echo -e "  Creando alias en el Escritorio..."
    DMG_FILE=$(ls "$REPO_DIR/release/"*.dmg 2>/dev/null | head -1)
    if [ -n "$DMG_FILE" ]; then
        ln -sf "$DMG_FILE" "$HOME/Desktop/Organizador de Vida.dmg" 2>/dev/null || true
        echo -e "  ${GREEN}[OK]${RESET} Alias creado en el Escritorio"
    fi
else
    echo ""
    echo -e "  ${YELLOW}[AVISO]${RESET} No se pudo generar el .dmg"
    echo -e "  Prueba manualmente con: npm run electron:build:mac"
    echo ""
fi

# ─── Crear script de inicio rápido en el Escritorio ──────────────────────
cat > "$HOME/Desktop/Abrir Organizador de Vida.command" << EOF
#!/bin/bash
cd "$REPO_DIR"
npm run electron:dev
EOF
chmod +x "$HOME/Desktop/Abrir Organizador de Vida.command"
echo -e "  ${GREEN}[OK]${RESET} Script de inicio rápido creado en el Escritorio"

# ─── Resumen final ────────────────────────────────────────────────────────
echo ""
echo -e "${CYAN}${BOLD}  ============================================${RESET}"
echo -e "${CYAN}${BOLD}   INSTALACIÓN COMPLETADA                   ${RESET}"
echo -e "${CYAN}${BOLD}  ============================================${RESET}"
echo ""
echo -e "  ${BOLD}Opciones disponibles:${RESET}"
echo ""
echo -e "  ${CYAN}A) Abrir con Electron (app nativa):${RESET}"
echo -e "     cd $REPO_DIR"
echo -e "     npm run electron:dev"
echo ""
echo -e "  ${CYAN}B) Abrir en el navegador:${RESET}"
echo -e "     cd $REPO_DIR"
echo -e "     npm run dev"
echo -e "     Luego abre: http://localhost:5173"
echo ""
echo -e "  ${CYAN}C) Instalar la app .dmg:${RESET}"
echo -e "     Abre el archivo en $REPO_DIR/release/"
echo -e "     y arrastrala a la carpeta Aplicaciones"
echo ""
