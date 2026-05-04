#!/bin/bash
set -e

echo "🚀 Iniciando servidor de desenvolvemento..."
exec ng serve --host 0.0.0.0 --poll 2000
