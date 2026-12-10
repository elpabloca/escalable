#!/bin/sh
# Reconstruye la imagen Docker y reemplaza el contenedor "escalable" (puerto 3012).
# Lo llaman los hooks de .githooks después de cada pull; también se puede correr a mano.
set -eu

cd "$(dirname "$0")/.."
NAME=escalable
PORT=3012
LOCK=.git/docker-redeploy.lock

# Evita dos builds a la vez si llegan pulls seguidos.
if ! mkdir "$LOCK" 2>/dev/null; then
  echo "Ya hay una reconstrucción en curso ($LOCK); se omite."
  exit 0
fi
trap 'rmdir "$LOCK"' EXIT

COMMIT=$(git rev-parse --short HEAD)
echo "== $(date '+%Y-%m-%d %H:%M:%S') reconstruyendo $NAME en $COMMIT"

# Se construye antes de tocar el contenedor: si el build falla, la versión anterior sigue arriba.
docker build -t "$NAME:latest" --label "commit=$COMMIT" .

docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" -p "$PORT:$PORT" --restart unless-stopped "$NAME:latest"
docker image prune -f >/dev/null

echo "== listo: http://localhost:$PORT ($COMMIT)"
