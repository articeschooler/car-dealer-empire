#!/bin/bash
# Looks at the shape of the four secrets and says which ones are wrong. It never prints a value.
set -uo pipefail
export LC_ALL=C; bad=0
shape() { local v; v=$(printf '%s' "$1" | tr -d '[:space:]')
  if [ -z "$v" ]; then echo 'nothing'; elif [[ "$v" =~ MI[A-Za-z0-9+/]{120,} ]]; then echo 'the key file'; elif [[ "$v" =~ ^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$ ]]; then echo 'an Issuer ID'; elif [[ "$v" =~ ^[A-Z0-9]{10}$ ]]; then echo 'a Key ID or Team ID'; elif [[ "$v" =~ \.p8$ ]]; then echo 'the name of the key file, not what is inside it'; elif [[ "$v" =~ ^[A-Za-z0-9]{10}$ ]]; then echo 'a 10-character ID with small letters, it needs capitals'; elif [[ "$v" =~ ^[0-9]+$ ]]; then echo "a number with ${#v} digits"; elif [[ "$v" == *PRIVATE*KEY* ]]; then echo 'part of the key file, but the middle is missing'; elif [[ "$v" == *@* ]]; then echo 'an email address'; else echo "something else, ${#v} characters long"; fi; }
want() { local got; got=$(shape "$2"); [ "$got" = "$3" ] && { echo "$1 looks right."; return; }; echo "::error::$1 should hold $4. It holds $got."; bad=1; }
want ASC_KEY "${KEY:-}" 'the key file' 'all the text inside the .p8 file'
want ASC_KEY_ID "${KEY_ID:-}" 'a Key ID or Team ID' 'the 10-character Key ID'
want ASC_ISSUER_ID "${ISSUER:-}" 'an Issuer ID' 'the 36-character Issuer ID'
want APPLE_TEAM_ID "${TEAM:-}" 'a Key ID or Team ID' 'the 10-character Team ID'
if [ "$bad" = 0 ] && [ "$KEY_ID" = "$TEAM" ]; then echo '::error::ASC_KEY_ID and APPLE_TEAM_ID hold the same thing. One is the Key ID, the other the Team ID.'; bad=1; fi
[[ "${VERSION:-}" =~ ^[0-9]+(\.[0-9]+){1,2}$ ]] || { echo '::error::The version must look like 1.0 or 1.0.1'; bad=1; }
exit $bad
