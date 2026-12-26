#!/bin/sh
# Project 02: Safe POSIX shell health check script (syntax verified with sh -n)
set -eu

target="${1:-/tmp}"
if [ -d "$target" ]; then
  echo "ok: directory exists: $target"
else
  echo "err: missing directory: $target" >&2
  exit 1
fi
