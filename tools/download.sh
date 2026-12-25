#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
dir=${1:-.build}
mkdir -p "$dir"
while read -r hash url; do
  file="$dir/${url##*/}"
  if ! printf '%s  %s\n' "$hash" "$file" | sha256sum --check --status 2>/dev/null; then
    curl -fsSL --proto '=https' --proto-redir '=https' --retry 2 --max-time 300 "$url" -o "$file.part"
    printf '%s  %s\n' "$hash" "$file.part" | sha256sum --check
    mv "$file.part" "$file"
  fi
done < tools/dependencies.txt
