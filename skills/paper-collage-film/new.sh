# bash ~/.claude/skills/paper-collage-film/new.sh <project folder>
set -e; K="$(cd "$(dirname "$0")" && pwd)"; [ -e "$1/web/film.js" ] && { echo "$1 already holds a film, not touching it"; exit 1; }
mkdir -p "$1"; cp -r "$K/template/." "$1/"; cp "$K"/assets/people/* "$K/assets/hand.png" "$1/web/tex/"; mkdir -p "$1/audio/music" "$1/audio/vo" "$1/raw" "$1/stills" "$1/renders"; echo "ready: $1"
