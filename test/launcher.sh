#!/bin/sh
set -eu
if [ "${1:-}" != "--virtual" ]; then
    exec xvfb-run -a -s "-screen 0 1600x900x24" "$0" --virtual
fi
cd "$(dirname "$0")/.."
dir=$(mktemp -d /tmp/film-launcher-XXXXXXXX)
export XDG_CONFIG_HOME="$dir"
"${FILM_LAUNCHER:-./film-merkezi}" --ozone-platform=x11 --disable-gpu &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
window=$(timeout 12 xdotool search --sync --onlyvisible --name '^Film Merkezi$' | head -n1)
test -n "$window"
sleep 12
xwininfo -id "$window" | head -n8
xprop -id "$window" WM_CLASS
import -window "$window" "$dir/launch.png"
printf '%s\n' "$dir/launch.png"
xdotool windowfocus "$window" key ctrl+q
wait "$pid"
trap - EXIT
