#!/usr/bin/env bash
set -euo pipefail

DB="datalog-tutorial"
URL="${TERMINUSDB_URL:-http://localhost:6363}"
AUTH="${TERMINUSDB_USER:-admin}:${TERMINUSDB_KEY:-root}"

QUERY=$(cat <<'JSON'
{"query":{"@type":"And","and":[{"@type":"Triple","subject":{"@type":"NodeValue","variable":"Person"},"predicate":{"@type":"NodeValue","node":"name"},"object":{"@type":"DataValue","data":"Ada"}},{"@type":"Path","subject":{"@type":"Value","variable":"Person"},"pattern":{"@type":"PathPlus","plus":{"@type":"PathOr","or":[{"@type":"PathPredicate","predicate":"mother"},{"@type":"PathPredicate","predicate":"father"}]}},"object":{"@type":"Value","variable":"Ancestor"}},{"@type":"Triple","subject":{"@type":"NodeValue","variable":"Ancestor"},"predicate":{"@type":"NodeValue","node":"name"},"object":{"@type":"DataValue","variable":"Name"}}]}}
JSON
)

cleanup() {
  curl -s -u "$AUTH" -X DELETE "$URL/api/db/admin/$DB" >/dev/null 2>&1 || true
}
cleanup
trap cleanup EXIT

curl -fsS -u "$AUTH" -X POST "$URL/api/db/admin/$DB" \
  -H 'Content-Type: application/json' \
  -d '{"label":"datalog-tutorial","comment":"Datalog tutorial"}' >/dev/null

curl -fsS -u "$AUTH" -X POST "$URL/api/document/admin/$DB?graph_type=schema&author=admin&message=Add+Person+schema" \
  -H 'Content-Type: application/json' \
  -d '[{"@type":"Class","@id":"Person","@key":{"@type":"Lexical","@fields":["name"]},"name":"xsd:string","mother":{"@class":"Person","@type":"Optional"},"father":{"@class":"Person","@type":"Optional"}}]' >/dev/null

curl -fsS -u "$AUTH" -X POST "$URL/api/document/admin/$DB?author=admin&message=Add+family+graph" \
  -H 'Content-Type: application/json' \
  -d '[{"@id":"Person/Ada","@type":"Person","name":"Ada","mother":"Person/Maria","father":"Person/Jonas"},{"@id":"Person/Maria","@type":"Person","name":"Maria","mother":"Person/Elena"},{"@id":"Person/Jonas","@type":"Person","name":"Jonas","father":"Person/Boris"},{"@id":"Person/Elena","@type":"Person","name":"Elena"},{"@id":"Person/Boris","@type":"Person","name":"Boris"}]' >/dev/null

RESP=$(curl -fsS -u "$AUTH" -X POST "$URL/api/woql/admin/$DB/local/branch/main" \
  -H 'Content-Type: application/json' \
  --data "$QUERY")
printf '%s' "$RESP" | jq -e '.["api:status"] == "api:success"' >/dev/null
NAMES=$(printf '%s' "$RESP" | jq -c '[.bindings[].Name["@value"]] | sort')
printf 'ancestors before update: %s\n' "$NAMES"
[ "$NAMES" = '["Boris","Elena","Jonas","Maria"]' ] || { printf '%s\n' "$RESP"; exit 1; }

curl -fsS -u "$AUTH" -X PUT "$URL/api/document/admin/$DB?author=admin&message=Change+Ada%27s+mother" \
  -H 'Content-Type: application/json' \
  -d '{"@id":"Person/Ada","@type":"Person","name":"Ada","mother":"Person/Elena","father":"Person/Jonas"}' >/dev/null

RESP=$(curl -fsS -u "$AUTH" -X POST "$URL/api/woql/admin/$DB/local/branch/main" \
  -H 'Content-Type: application/json' \
  --data "$QUERY")
printf '%s' "$RESP" | jq -e '.["api:status"] == "api:success"' >/dev/null
NAMES=$(printf '%s' "$RESP" | jq -c '[.bindings[].Name["@value"]] | sort')
printf 'ancestors after update: %s\n' "$NAMES"
[ "$NAMES" = '["Boris","Elena","Jonas"]' ] || { printf '%s\n' "$RESP"; exit 1; }

echo 'datalog tutorial example passed'
