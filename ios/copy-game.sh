#!/bin/sh
# Puts the game files inside the app. Usage: copy-game.sh <repository> <destination>
set -eu
FROM=$1 TO=$2
rm -rf "$TO" && mkdir -p "$TO/icons"
for f in index.html privacy.html style.css manifest.webmanifest icon.png js vendor; do cp -R "$FROM/$f" "$TO/"; done
cp "$FROM/icons/icon-192.png" "$TO/icons/"
