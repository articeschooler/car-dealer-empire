#!/bin/bash
# Writes the Apple key from $KEY to the file given, in the exact form Apple's tools want.
# Copying on a phone often loses the BEGIN and END lines or the line breaks. It never prints any part of the key.
set -euo pipefail
export LC_ALL=C; umask 077
body=$(printf '%s' "${KEY:-}" | tr -d '[:space:]' | sed -E 's/END(EC)?PRIVATEKEY.*$//' | grep -oE 'MI[A-Za-z0-9+/]{120,}={0,2}' | head -1 || true)
if [ -z "$body" ]; then echo "::error::ASC_KEY does not hold an Apple key. Open the .p8 file, copy all of its text and save it again as ASC_KEY."; exit 1; fi
{ echo '-----BEGIN PRIVATE KEY-----'; printf '%s\n' "$body" | fold -w 64; echo '-----END PRIVATE KEY-----'; } > "$1"
if ! openssl pkey -in "$1" -noout >/dev/null 2>&1; then rm -f "$1"; echo "::error::ASC_KEY is cut short or has extra text in it. Copy the whole .p8 file again and save it as ASC_KEY."; exit 1; fi
