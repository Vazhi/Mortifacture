#!/usr/bin/env bash
set -euo pipefail
scope="${1:-smoke}"
case "$scope" in smoke|browser|full) ;; *) echo "Usage: scripts/local-ci.sh [smoke|browser|full] [exact-commit-sha]" >&2; exit 2;; esac
(( $# <= 2 )) || exit 2
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
revision="$(git rev-parse HEAD)"
[[ ${2:-$revision} == "$revision" ]] || { echo "Candidate SHA mismatch" >&2; exit 2; }
git diff --quiet "$revision" -- || { echo "Tracked files differ from candidate" >&2; exit 2; }
[[ -z "$(git ls-files --others --exclude-standard -- prototype scripts)" ]] || { echo "Untracked source/dependencies present" >&2; exit 2; }
if ! command -v node >/dev/null || ! node -e 'process.exit(+process.versions.node.split(".")[0]>=24?0:1)'; then
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  [[ -s "$NVM_DIR/nvm.sh" ]] || { echo "Node 24 or later required" >&2; exit 2; }
  set +u; source "$NVM_DIR/nvm.sh"; nvm use 24 >/dev/null; set -u
fi
report_dir="${MORTIFACTURE_REPORT_DIR:-$HOME/Mortifacture-Reports/$(date +%Y%m%d-%H%M%S)-$scope-$$}"
mkdir -p "$report_dir"
report="$report_dir/verification.log"
run_step(){ printf '\n=== %s ===\n' "$*"; time "$@"; }
set +e
(
  set -e
  echo "Commit: $revision; Scope: $scope; Node: $(node --version)"
  run_step timeout 120s node prototype/web/build.mjs --check
  if [[ "$scope" != browser ]]; then
    run_step timeout 180s node prototype/development-test.mjs
    run_step timeout 180s node prototype/furnace-test.mjs
  fi
  if [[ "$scope" != smoke ]]; then
    expected="$(node -p "require('./prototype/web/package.json').devDependencies.playwright")"
    installed="$(node -p "require('./prototype/web/node_modules/playwright/package.json').version" 2>/dev/null || true)"
    [[ "$installed" == "$expected" ]] || { echo "Install pinned Playwright and Chromium first" >&2; exit 2; }
    run_step timeout 180s node prototype/web/development-browser.mjs
  fi
  [[ "$(git rev-parse HEAD)" == "$revision" ]] && git diff --quiet "$revision" -- || { echo "Candidate changed during verification" >&2; exit 2; }
) 2>&1 | tee "$report"
statuses=("${PIPESTATUS[@]}")
status="${statuses[0]}"
[[ "${statuses[1]}" == 0 ]] || status=1
if [[ "$status" == 0 ]]; then echo "RESULT: PASS" | tee -a "$report"; else echo "RESULT: FAIL ($status)" | tee -a "$report"; fi
echo "Report: $report"
exit "$status"
