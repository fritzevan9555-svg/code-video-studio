#!/usr/bin/env bash
set -euo pipefail

# Universal installer for Code Video Studio (macOS, Linux, Git Bash)
# Supports: Antigravity, Claude Code, Codex CLI, OpenCode, Gemini CLI, and universal ~/.agents/skills/

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MODE="link"          # link | copy
ROUTER_ONLY="0"
DRY_RUN="0"
TARGETS=()

usage() {
  cat <<'EOF'
Usage: ./install.sh [targets...] [options]

Targets (pick one or more):
  --antigravity   Install single plugin to ~/.gemini/config/plugins/code-video-studio
  --claude        Install single plugin dir to ~/.claude/plugins/code-video-studio
  --gemini        Install extension to ~/.gemini/extensions/code-video-studio
  --codex         Install skills into ~/.codex/skills/
  --opencode      Install skills into ~/.config/opencode/skills/
  --agents        Install skills into ~/.agents/skills/ (universal: OpenCode, Codex, Cursor, etc.)
  --all           Run --antigravity, --claude, --gemini, --codex, --opencode, and --agents

Options:
  --copy          Copy files instead of symlinking back to this repo
  --link          Symlink back to this repo (default; avoids duplicating 112 MB)
  --router-only   For --codex/--opencode/--agents, expose only the code-video-studio router skill
  --dry-run       Print actions without modifying anything
  -h, --help      Show this help
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --antigravity|--claude|--gemini|--codex|--opencode|--agents)
      TARGETS+=("${1#--}")
      ;;
    --all)
      TARGETS=(antigravity claude gemini codex opencode agents)
      ;;
    --copy) MODE="copy" ;;
    --link) MODE="link" ;;
    --router-only) ROUTER_ONLY="1" ;;
    --dry-run) DRY_RUN="1" ;;
    -h|--help) usage; exit 0 ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
  esac
  shift
done

if [[ ${#TARGETS[@]} -eq 0 ]]; then
  usage
  exit 1
fi

run_cmd() {
  if [[ "$DRY_RUN" == "1" ]]; then
    echo "[dry-run] $*"
  else
    "$@"
  fi
}

install_dir_entry() {
  local src="$1"
  local dst="$2"
  run_cmd mkdir -p "$(dirname "$dst")"
  if [[ -L "$dst" || -e "$dst" ]]; then
    echo "skip (already exists): $dst"
    return 0
  fi
  if [[ "$MODE" == "link" ]]; then
    run_cmd ln -s "$src" "$dst"
    echo "linked: $dst -> $src"
  else
    if command -v rsync >/dev/null 2>&1; then
      run_cmd rsync -a --exclude='.git' "$src/" "$dst/"
    else
      run_cmd cp -R "$src" "$dst"
      run_cmd rm -rf "$dst/.git"
    fi
    echo "copied: $dst"
  fi
}

install_skills_into() {
  local dest_root="$1"
  run_cmd mkdir -p "$dest_root"
  if [[ "$ROUTER_ONLY" == "1" ]]; then
    install_dir_entry "$REPO_DIR/skills/code-video-studio" "$dest_root/code-video-studio"
    echo "Note: --router-only exposes only the router. Sibling kit paths resolve inside $REPO_DIR/skills/."
    return 0
  fi
  local sdir name
  for sdir in "$REPO_DIR/skills/"*; do
    [[ -d "$sdir" && -f "$sdir/SKILL.md" ]] || continue
    name="$(basename "$sdir")"
    install_dir_entry "$sdir" "$dest_root/$name"
  done
}

for target in "${TARGETS[@]}"; do
  echo "=== Target: $target ($MODE) ==="
  case "$target" in
    antigravity)
      install_dir_entry "$REPO_DIR" "$HOME/.gemini/config/plugins/code-video-studio"
      ;;
    claude)
      echo "Tip: inside Claude Code you can also run:"
      echo "  claude plugin marketplace add fritzevan9555-svg/code-video-studio"
      echo "  claude plugin install code-video-studio@code-video-studio"
      install_dir_entry "$REPO_DIR" "$HOME/.claude/plugins/code-video-studio"
      ;;
    gemini)
      install_dir_entry "$REPO_DIR" "$HOME/.gemini/extensions/code-video-studio"
      ;;
    codex)
      install_skills_into "$HOME/.codex/skills"
      ;;
    opencode)
      install_skills_into "$HOME/.config/opencode/skills"
      ;;
    agents)
      install_skills_into "$HOME/.agents/skills"
      ;;
  esac
done

echo "Done. Restart or refresh your agent if it caches skill directories."
