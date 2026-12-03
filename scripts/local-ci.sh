#!/usr/bin/env bash
set -eo pipefail

scope=smoke
if (( $# > 0 )); then scope="$1"; fi
case "$scope" in
  smoke|browser|full|economy|release) ;;
  *) echo "Usage: mortifacture-ci [smoke|browser|full|economy|release] [expected-commit-sha]" >&2; exit 2 ;;
esac
if (( $# > 2 )); then exit 2; fi

export NVM_DIR="$HOME/.nvm"
if [[ ! -s "$NVM_DIR/nvm.sh" ]]; then
  echo "NVM not installed at $NVM_DIR" >&2; exit 2
fi
source "$NVM_DIR/nvm.sh"
nvm use 24 >/dev/null
set -u

cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
revision="$(git rev-parse HEAD)"
if ! git diff --quiet "$revision" --; then
  echo "Tracked files differ from $revision; preserve your changes before testing." >&2; exit 2
fi
if (( $# == 2 )) && [[ "$2" != "$revision" ]]; then
  echo "Requested commit $2 does not match checked-out commit $revision." >&2; exit 2
fi

report_dir="$HOME/Mortifacture-Reports/$(date +%Y%m%d-%H%M%S)-$scope-$$"
mkdir -p "$report_dir"
report="$report_dir/verification.log"
run_step() {
  printf '\n=== %s ===\n' "$*"
  time "$@"
}

set +e
(
  set -e
  echo "Mortifacture local verification"
  echo "Commit: $revision"
  echo "Scope: $scope"
  echo "Node: $(node --version)"
  echo "npm: $(npm --version)"
  echo "Platform: $(uname -srm)"
  if [[ -r /etc/os-release ]]; then grep '^PRETTY_NAME=' /etc/os-release; fi
  echo "Started: $(date -Is)"
  export MORTIFACTURE_TEST_TIER=full
  run_step node --check prototype/conversion-opening.mjs
  run_step node --check prototype/conversion-opening-tests.mjs
  run_step node --check prototype/web/conversion-opening-tests.mjs
  run_step node prototype/web/build-conversion-opening.mjs --check

  case "$scope" in
    smoke|full|release)
      run_step timeout 15m node prototype/containment-opening-tests.mjs
      if [[ "$scope" == smoke ]]; then export MORTIFACTURE_TEST_TIER=smoke; fi
      run_step timeout 15m node prototype/conversion-opening-tests.mjs
      ;;
  esac
  case "$scope" in
    browser|full|release)
      expected="$(node -p "require('./prototype/web/package.json').devDependencies.playwright")"
      installed="$(node -p "require('./prototype/web/node_modules/playwright/package.json').version" 2>/dev/null || true)"
      if [[ "$expected" != "$installed" ]]; then
        run_step npm install --prefix prototype/web --no-save --no-package-lock --no-audit --no-fund
      fi
      echo "Playwright: $(node -p "require('./prototype/web/node_modules/playwright/package.json').version")"
      if [[ "$scope" == browser ]]; then
        export MORTIFACTURE_TEST_TIER=smoke
        run_step npx --prefix prototype/web playwright install chromium
      else
        export MORTIFACTURE_TEST_TIER=full
        run_step npx --prefix prototype/web playwright install chromium firefox
      fi
      run_step timeout 15m node prototype/web/conversion-opening-tests.mjs
      ;;
  esac
  case "$scope" in
    economy|release)
      for suite in capital-provenance-audit unmanaged-progression release-valve-matched release-valve-techniques; do
        run_step node --check "prototype/$suite.mjs"
        echo "=== $suite (output: $report_dir/$suite.json) ==="
        time timeout 240s node "prototype/$suite.mjs" > "$report_dir/$suite.json"
      done
      ;;
  esac
  if [[ "$(git rev-parse HEAD)" != "$revision" ]]; then
    echo "HEAD changed during verification; results cannot be attributed to $revision." >&2; exit 2
  fi
  if ! git diff --quiet "$revision" --; then
    echo "Tracked files changed during verification; results cannot be attributed to $revision." >&2; exit 2
  fi
) 2>&1 | tee "$report"
statuses=("${PIPESTATUS[@]}")
status="${statuses[0]}"
if [[ "${statuses[1]}" != 0 ]]; then status=1; fi
if [[ "$status" == 0 ]]; then
  result="RESULT: PASS"
else
  result="RESULT: FAIL ($status)"
fi
finished="Finished: $(date -Is)"
if ! printf '%s\n' "$result" "$finished" >> "$report"; then
  echo "RESULT: FAIL (unable to finalize verification report)" >&2
  exit 1
fi
printf '%s\n' "$result" "$finished"
echo "Report: $report"
exit "$status"
