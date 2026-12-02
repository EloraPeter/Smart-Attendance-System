#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
docker compose up --build -d
printf '%s\n' 'Smart Attendance is running at http://localhost:3000' 'Follow README.md to create the first PocketBase administrator.'
