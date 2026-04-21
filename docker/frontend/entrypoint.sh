#!/bin/bash
set -e

# Variables globais
APP_DIR="/app"
PROJECT_NAME="musixest"

cd "$APP_DIR"

if [ ! -f "Makefile" ]; then
    mv /usr/Makefile "$APP_DIR"/Makefile
fi

# Comprobación de dependencias
if [ ! -f "package.json" ]; then
    # Crea o proxecto e instala as dependencias necesarias
    echo "🔨 Creando proxecto Angular: $PROJECT_NAME..."
    ng new "$PROJECT_NAME" --directory . --style css --routing --skip-git --force

    echo "🎨 Instalando Tailwind e daisyUI..."
    npm install -D daisyui@latest tailwindcss@latest @tailwindcss/postcss@latest postcss@latest --force

    # Crea o arquivo de configuración de Tailwind para daisyUI
    cat <<EOF > .postcssrc.json
{
    "plugins": {
        "@tailwindcss/postcss": {}
    }
}
EOF

    cd src/
    cat <<EOF > styles.css
@import "tailwindcss";
@plugin "daisyui";
EOF
else
    # Instala as dependencias do proxecto
    echo "📦 Instalando dependencias detectadas..."
    npm install
fi


# Inicializa o servidor de desenvolvemento
echo "🧹 Realizando tarefas de limpado da app..."
cd "$APP_DIR"
rm -rf .prettierrc .editorconfig .gitignore .vscode README.md

if [ $NODE_ENV == 'development' ]; then
    echo "🚀 Iniciando servidor de desenvolvemento..."
    ng serve --host 0.0.0.0 --poll 2000
else
    echo "🚀 Iniciando servidor de desenvolvemento..."
    ng build --configuration=production
fi