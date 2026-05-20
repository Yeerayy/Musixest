#!/bin/bash
set -e

docker network create frontend_net_prod || true
docker network create backend_net_prod || true
docker network create db_net_prod || true
docker network create data_net_prod || true

echo "🚀 Todo preparado!"
