#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 022
cache=$(realpath -m "${1:-.build}")
./tools/download.sh "$cache"
work=$(mktemp -d "$cache/stage-XXXXXXXX")
dest=$PWD/dist
mkdir -p "$dest"
image="$work/Film-Merkezi.AppDir"
version=$(node -p "require('./package.json').version")
src="Film-Merkezi-Linux-$version"
mkdir -p "$work/$src"
cp -R README.md LICENSE .gitattributes .gitignore docs tools test uygulama \
  film-merkezi menuye-ekle.sh film-merkezi.desktop package.json \
  main.cjs linux.cjs update.cjs network.cjs preload.cjs "$work/$src/"
tar -C "$work" -czf "$work/$src.tar.gz" "$src"
unzip -q "$cache/electron-v43.8.9-linux-x64.zip" -d "$image" -x resources/default_app.asar chrome-sandbox
mv "$image/electron" "$image/film-merkezi"
bundle="$image/resources/app"
mkdir -p "$bundle"
cp -R uygulama package.json main.cjs linux.cjs update.cjs network.cjs preload.cjs LICENSE README.md docs "$bundle/"
cp tools/AppRun film-merkezi.desktop "$image/"
cp uygulama/icon.png "$image/film-merkezi.png"
chmod +x "$cache/appimagetool-x86_64.AppImage"
cd "$work"
"$cache/appimagetool-x86_64.AppImage" --appimage-extract >/dev/null
ARCH=x86_64 ./squashfs-root/AppRun --runtime-file "$cache/runtime-x86_64" \
   --mksquashfs-opt=-processors --mksquashfs-opt=4 "$image" Film-Merkezi-Linux-x86_64.AppImage
sha256sum Film-Merkezi-Linux-x86_64.AppImage "$src.tar.gz" > SHA256SUMS.txt
mv Film-Merkezi-Linux-x86_64.AppImage "$src.tar.gz" SHA256SUMS.txt "$dest/"
cd "$dest"
sha256sum -c SHA256SUMS.txt
