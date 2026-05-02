#!/bin/bash
set -e

if [ "$NODE_ENV" == 'development' ]; then
    echo "🚀 Iniciando servidor de desenvolvemento..."
    exec ng serve --host 0.0.0.0 --poll 2000
else
    echo "🚀 Iniciando servidor de desenvolvemento..."
    exec ng build
fi
