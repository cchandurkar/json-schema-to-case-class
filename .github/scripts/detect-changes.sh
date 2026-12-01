#!/usr/bin/env bash
# Decides which packages a push touched, so the release workflow only does the work that is needed.
#
# Usage: detect-changes.sh <commit-before> <commit-after>
# Prints `core=<true|false>` and `ui=<true|false>` (suitable for $GITHUB_OUTPUT).
#
# - core: something under packages/core changed.
# - ui:   something under packages/ui changed, or core changed (the UI bundles the library).
# An unknown "before" commit (a first push, a manual run) counts as "everything changed".
set -euo pipefail

before="${1:-}"
after="${2:-HEAD}"

if [[ -z "$before" || "$before" =~ ^0+$ ]] || ! git cat-file -e "${before}^{commit}" 2>/dev/null; then
  files="$(git ls-files)"
else
  files="$(git diff --name-only "$before" "$after")"
fi

core=false
ui=false
if grep -q '^packages/core/' <<<"$files"; then core=true; fi
if grep -q '^packages/ui/' <<<"$files"; then ui=true; fi
if [[ "$core" == true ]]; then ui=true; fi

echo "core=$core"
echo "ui=$ui"
