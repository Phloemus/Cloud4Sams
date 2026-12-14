#!/usr/bin/env bash
set -euo pipefail

API="https://www.ebi.ac.uk/ena/portal/api"

# Les deux mots doivent apparaître dans le titre
QUERY='study_title="*human*" AND study_title="*microbiome*"'

# Champs valides pour read_study ; que les projets avec reads
FIELDS="study_accession,secondary_study_accession,study_title,description,center_name,first_public,last_updated"

# Fichier de sortie, dans le même dossier que le script
OUT="$(dirname "$0")/ena_studies.json"
OUT_TMP="$OUT.tmp"

# Fichier temporaire
TMP="$(mktemp)"
trap 'rm -f "$TMP" "$OUT_TMP"' EXIT

# curl avec timeouts et retries (--retry-all-errors nécessite curl >= 7.71)
CURL=(curl -fsS --retry 3 --retry-delay 2 --retry-all-errors --connect-timeout 10 --max-time 300)

echo "Recherche du nombre d'études..."

# Récupération du nombre, en ignorant l'en-tête éventuel "count"
COUNT_RESPONSE=$("${CURL[@]}" --get "$API/count" \
  --data-urlencode "result=read_study" \
  --data-urlencode "query=$QUERY")

TOTAL=$(printf '%s\n' "$COUNT_RESPONSE" | tail -n 1 | tr -d '\r')

if ! [[ "$TOTAL" =~ ^[0-9]+$ ]]; then
  echo "Erreur : réponse inattendue de l'API count :" >&2
  printf '%s\n' "$COUNT_RESPONSE" >&2
  exit 1
fi

echo "Total annoncé : $TOTAL études"

if [ "$TOTAL" -eq 0 ]; then
  echo "Aucune étude trouvée."
  exit 0
fi

echo "Téléchargement des métadonnées..."

# limit=0 => renvoie tous les résultats (évite la condition de course avec $TOTAL)
"${CURL[@]}" --get "$API/search" \
  --data-urlencode "result=read_study" \
  --data-urlencode "query=$QUERY" \
  --data-urlencode "fields=$FIELDS" \
  --data-urlencode "format=json" \
  --data-urlencode "limit=0" \
  -o "$TMP"

# Vérification : la réponse doit être un tableau JSON (pas un objet d'erreur)
if ! jq -e 'type == "array"' "$TMP" >/dev/null 2>&1; then
  echo "Erreur : la réponse de l'API n'est pas un tableau JSON valide." >&2
  head -c 500 "$TMP" >&2
  echo >&2
  exit 1
fi

RECEIVED=$(jq 'length' "$TMP")

echo "Études reçues : $RECEIVED"

# ENA peut avoir été mis à jour entre count et search : simple avertissement
if [ "$RECEIVED" -ne "$TOTAL" ]; then
  echo "Attention : écart entre le count ($TOTAL) et les résultats reçus ($RECEIVED)." >&2
fi

if [ "$RECEIVED" -eq 0 ]; then
  echo "Erreur : aucune étude reçue alors que le count en annonçait $TOTAL." >&2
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
' "$TMP" > "$OUT_TMP"

# Écriture atomique : le fichier final n'existe que s'il est complet
mv "$OUT_TMP" "$OUT"

echo "Téléchargement terminé."
echo "Fichier créé : $OUT"
echo "Nombre d'études enregistrées : $(jq '.count' "$OUT")"