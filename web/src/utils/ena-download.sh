#!/usr/bin/env bash
set -euo pipefail

API="https://www.ebi.ac.uk/ena/portal/api"

# Les deux mots doivent apparaître dans le titre
QUERY='study_title="*human*" AND study_title="*microbiome*"'

# Champs valides pour read_study
FIELDS="study_accession,secondary_study_accession,study_title,description,center_name,first_public,last_updated"

# Fichier de sortie, dans le même dossier que le script
OUT="$(dirname "$0")/ena_studies.json"

# Fichier temporaire
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

echo "Recherche du nombre d'études..."

# Récupération du nombre, en ignorant l'en-tête éventuel "count"
COUNT_RESPONSE=$(curl -fsS --get "$API/count" \
  --data-urlencode "result=read_study" \
  --data-urlencode "query=$QUERY")

TOTAL=$(printf '%s\n' "$COUNT_RESPONSE" | tail -n 1 | tr -d '\r')

if ! [[ "$TOTAL" =~ ^[0-9]+$ ]]; then
  echo "Erreur : réponse inattendue de l'API count :" >&2
  printf '%s\n' "$COUNT_RESPONSE" >&2
  exit 1
fi

echo "Total attendu : $TOTAL études"

if [ "$TOTAL" -eq 0 ]; then
  echo "Aucune étude trouvée."
  exit 0
fi

echo "Téléchargement des métadonnées..."

curl -fsS --get "$API/search" \
  --data-urlencode "result=read_study" \
  --data-urlencode "query=$QUERY" \
  --data-urlencode "fields=$FIELDS" \
  --data-urlencode "format=json" \
  --data-urlencode "limit=$TOTAL" \
  -o "$TMP"

# Vérification du JSON
if ! jq empty "$TMP" >/dev/null 2>&1; then
  echo "Erreur : la réponse de l'API n'est pas un JSON valide." >&2
  exit 1
fi

RECEIVED=$(jq 'length' "$TMP")

echo "Études reçues : $RECEIVED"

if [ "$RECEIVED" -ne "$TOTAL" ]; then
  echo "Attention : le nombre reçu ne correspond pas au nombre attendu." >&2
  echo "Attendu : $TOTAL ; reçu : $RECEIVED" >&2
  exit 1
fi

echo "Création du fichier JSON final..."

jq --arg query "$QUERY" \
   --arg date "$(date -u +%Y-%m-%dT%H:%M:%SZ)" '
  unique_by(.study_accession) as $studies
  | {
      generated_at: $date,
      query: $query,
      count: ($studies | length),
      studies: $studies
    }
' "$TMP" > "$OUT"

echo "Téléchargement terminé."
echo "Fichier créé : $OUT"
echo "Nombre d'études enregistrées : $(jq '.count' "$OUT")"