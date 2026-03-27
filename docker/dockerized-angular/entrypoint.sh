#!/bin/bash
set -e

# Variables globais
APP_DIR="/app"
PROJECT_NAME="musixest"

cd "$APP_DIR"

# Comprobación de dependencias
if [ ! -f "package.json" ]; then
    # Crea o proxecto e instala as dependencias necesarias
    echo "📦 Creando proxecto Angular: $PROJECT_NAME..."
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
    echo "🔄 Instalando dependencias detectadas..."
    npm install
fi


# Inicializa o servidor de desenvolvemento
echo "🧹 Realizando tarefas de limpado..."
cd "$APP_DIR"
rm -rf .prettierrc .editorconfig .gitignore .vscode

echo "🎸 Iniciando servidor de desenvolvemento para Musixest..."
ng serve --host 0.0.0.0 --poll 2000