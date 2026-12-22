#!/bin/bash
# ==========================================================================
# Update the collection finding aids
# --------------------------------------------------------------------------
# Reads the History Center's spreadsheets and rebuilds the Collection Finding
# Aids pages from them.
#
# First copy the spreadsheets from David's Google Drive folder into
# tools/finding-aids/private/. They stay on this Mac: they say which shelf
# each collection is on, and that is deliberately kept off the website and
# out of the public repository.
#
# Afterwards, commit and push in GitHub Desktop as usual.
# ==========================================================================

# The site itself lives in the folder above this one.
cd "$(dirname "$0")/.." || exit 1

[ -t 1 ] && clear
echo
echo "  ────────────────────────────────────────────────────────────"
echo "   Updating the collection finding aids"
echo "  ────────────────────────────────────────────────────────────"
echo

# ---- Find Python ---------------------------------------------------------
# Finder runs scripts with a short PATH, so check the usual places too.

PY=""
for candidate in \
    "$(command -v python3 2>/dev/null)" \
    /usr/bin/python3 \
    /opt/homebrew/bin/python3 \
    /usr/local/bin/python3 \
    /Library/Frameworks/Python.framework/Versions/Current/bin/python3
do
  if [ -n "$candidate" ] && [ -x "$candidate" ] && "$candidate" --version >/dev/null 2>&1; then
    PY="$candidate"
    break
  fi
done

if [ -z "$PY" ]; then
  echo "  Python 3 was not found on this Mac."
  echo
  echo "  Python normally comes with macOS. To install the developer tools"
  echo "  that provide it, open Terminal and run:"
  echo
  echo "      xcode-select --install"
  echo
  echo "  Press any key to close this window."
  read -r -n 1
  exit 1
fi

echo "  Using $("$PY" --version 2>&1) at $PY"
echo

# ---- Set up the spreadsheet reader, once ----------------------------------------

VENV_PY=".venv/bin/python"

if [ ! -x "$VENV_PY" ]; then
  echo "  Setting up the spreadsheet reader (first run only, this may take a minute)..."
  echo
  if ! "$PY" -m venv .venv; then
    echo
    echo "  Could not create the .venv folder."
    echo "  If Python was only just installed, try opening Terminal once and"
    echo "  running 'python3 --version', then run this again."
    echo
    echo "  Press any key to close this window."
    read -r -n 1
    exit 1
  fi
fi

if ! "$VENV_PY" -c "import openpyxl" >/dev/null 2>&1; then
  echo "  Downloading the spreadsheet reader..."
  echo
  if ! .venv/bin/pip install --quiet --disable-pip-version-check openpyxl; then
    echo
    echo "  The download failed. Check that you are online and try again."
    echo
    echo "  Press any key to close this window."
    read -r -n 1
    exit 1
  fi
  echo
fi

# ---- Convert -------------------------------------------------------------

mkdir -p tools/finding-aids/private
"$VENV_PY" tools/finding-aids/build_finding_aids.py
STATUS=$?

echo
if [ $STATUS -eq 0 ]; then
  echo "  Done. Now commit and push in GitHub Desktop, and the website will"
  echo "  update itself in a minute or two."
else
  echo "  Something went wrong above. Nothing on the website has changed."
fi

echo
echo "  Press any key to close this window."
read -r -n 1
