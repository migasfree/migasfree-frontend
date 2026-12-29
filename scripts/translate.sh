#!/usr/bin/env bash
set -euo pipefail

VENV_DIR=".venv-translate"
POLIB_SPEC="polib>=1.2.0,<2"
TRANSLATOR_SPEC="deep-translator>=1.11.4,<2"

cleanup() {
  rm -rf "${VENV_DIR}"
}
trap cleanup EXIT

echo "Setting up temporary translation environment..."
python3 -m venv "${VENV_DIR}"
"${VENV_DIR}/bin/pip" install --quiet "${POLIB_SPEC}" "${TRANSLATOR_SPEC}"

echo "Running translation script..."
"${VENV_DIR}/bin/python" scripts/translate.py

echo "Translation complete."
