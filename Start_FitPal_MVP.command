#!/bin/sh
cd "$(dirname "$0")" || exit 1
exec python3 ui/scripts/start-mvp.py "$@"
