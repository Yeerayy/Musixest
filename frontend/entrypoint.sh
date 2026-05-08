#!/bin/bash
set -e

if [ ! -d "node_modules" ]; then
  npm i
fi

echo "🚀 Iniciando servidor de desenvolvemento..."
exec ng serve --host 0.0.0.0 --poll 2000
