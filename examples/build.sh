#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

export ARKIVEL_PRESET="${1:-}" ARKIVEL_MODULES=graph,collections NEXT_PUBLIC_ARKIVEL_SKIN=folio
case "$ARKIVEL_PRESET" in
  wiki) export NEXT_PUBLIC_ARKIVEL_NAME="Muscat field notes" ARKIVEL_MODULES=graph
    description="A pocket wiki of walks, recipes and film photographs from Muscat." ;;
  docs) export NEXT_PUBLIC_ARKIVEL_NAME="Arkivel" ARKIVEL_MODULES=collections
    description="Install Arkivel, choose a preset and run your own knowledge base." ;;
  media) export NEXT_PUBLIC_ARKIVEL_NAME="Matinée" ARKIVEL_MODULES=collections,media
    description="Browse movies and series, check episode progress and pick something for tonight." ;;
  notes) export ARKIVEL_PRESET=notes-and-tasks NEXT_PUBLIC_ARKIVEL_NAME="Print journal" NEXT_PUBLIC_ARKIVEL_SKIN=editorial
    description="Linocut proofs, books and a to-do list for the next print fair." ;;
  study) export ARKIVEL_PRESET=course-workspace NEXT_PUBLIC_ARKIVEL_NAME="Spring studio" NEXT_PUBLIC_ARKIVEL_SKIN=compact
    description="Lecture notes, fieldwork and deadlines for four courses in spring 2027." ;;
  team) export ARKIVEL_PRESET=team-knowledge-base NEXT_PUBLIC_ARKIVEL_NAME="North Pier" NEXT_PUBLIC_ARKIVEL_SKIN=wiki
    description="Ferry display pilot · handovers, research notes and product decisions." ;;
  *) echo "Usage: bash examples/build.sh {wiki|docs|media|notes|study|team}" >&2; exit 1 ;;
esac
export NEXT_PUBLIC_BASE_URL="https://$1.arkivel.com"
export NEXT_PUBLIC_ARKIVEL_DESCRIPTION="$description" NEXT_PUBLIC_ARKIVEL_WELCOME_TEXT="$description"
export ARKIVEL_ACCESS=public ARKIVEL_REGISTRATION=closed TMDB_API_KEY="" ANTHROPIC_API_KEY=""
export NEXT_TELEMETRY_DISABLED=1

tmp=$(mktemp -d /tmp/arkivel-example.XXXXXXXX)
cleanup() {
  if [[ -f "$tmp/data/postmaster.pid" ]]; then pg_ctl -D "$tmp/data" -m fast -w stop; fi
  rm -rf "$tmp"
}
trap cleanup EXIT
password=$(node -p 'require("node:crypto").randomBytes(24).toString("hex")')
port=$(node -e 'const s = require("node:net").createServer().listen(0, "127.0.0.1", () => { console.log(s.address().port); s.close() })')
initdb -D "$tmp/data" -U examples --auth=scram-sha-256 --pwfile=<(echo "$password") --encoding=UTF8 --locale=C >/dev/null
pg_ctl -D "$tmp/data" -l "$tmp/postgres.log" -o "-p $port -h 127.0.0.1 -k $tmp" -w start
PGPASSWORD="$password" createdb -h 127.0.0.1 -p "$port" -U examples "ark_$1"
export DATABASE_URL="postgresql://examples:$password@127.0.0.1:$port/ark_$1"

# Each preset has its own sidebar and search index. Discard the previous export and cached queries.
rm -rf examples/.next/cache/fetch-cache examples/out examples/public examples/snapshot.json
mkdir -p examples/public
cp -R public/brand examples/public/
if [[ $1 == docs ]]; then git show v2.0.0:docs/folio-reader.jpg > examples/public/folio-reader.jpg; fi
cp examples/headers examples/public/_headers
npm run db:deploy
node_modules/.bin/tsx examples/seed.ts
node_modules/.bin/next build examples
