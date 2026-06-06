#!/bin/bash
set -e

mkdir -p /var/log/musixest

docker network create frontend_net_prod || true
docker network create backend_net_prod || true
docker network create db_net_prod || true
docker network create data_net_prod || true

echo "🚀 Todo preparado!"
