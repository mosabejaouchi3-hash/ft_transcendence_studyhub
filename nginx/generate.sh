#!/bin/sh

set -e

cd "$(dirname "$0")"

mkdir -p ./ssl

if [ ! -f ./ssl/server.crt ] || [ ! -f ./ssl/server.key ];
then
    rm -f ./ssl/server.crt ./ssl/server.key
    openssl req -x509 -nodes -days 365 \
        -subj "/CN=localhost" \
        -keyout ./ssl/server.key \
        -out ./ssl/server.crt \
        -addext "subjectAltName=DNS:localhost"
fi

echo "[OK] SSL certificate and private key are ready."
