#!/bin/sh
set -eu
cd "$(dirname "$(readlink -f "$0")")"
dir="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
# Kısayol bu klasöre bağlı. Klasör taşınırsa betiği yeni konumda tekrar çalıştırın.
desktop-file-install --dir="$dir" --set-key=Exec --set-value="\"$PWD/film-merkezi\"" \
    --set-key=Icon --set-value="$PWD/uygulama/icon.png" film-merkezi.desktop
desktop-file-validate "$dir/film-merkezi.desktop"
