#!/usr/bin/env python3
"""Télécharge l’archive ZIP d’un jeu de données Recherche Data Gouv."""

import argparse
import re
import sys
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, unquote, urlencode, urlsplit
from urllib.request import Request, urlopen


DATAVERSE_BASE_URL = "https://entrepot.recherche.data.gouv.fr"
REQUEST_TIMEOUT_SECONDS = 60
DOWNLOAD_CHUNK_SIZE = 1024 * 1024
DOI_PATTERN = re.compile(r"10\.\d{4,9}/[^\s<>\"']+", re.IGNORECASE)


def _doi_candidate(value: str) -> str:
    """Extrait un DOI d’une valeur brute ou préfixée par doi:."""
    candidate = unquote(value.strip())
    if candidate.lower().startswith("doi:"):
        candidate = candidate[4:]
    return candidate


def normalize_doi(value: str) -> str:
    """Accepte un DOI brut ou une URL qui contient un DOI."""
    value = value.strip()
    candidates = []

    if "://" in value:
        parsed_url = urlsplit(value)
        for values in parse_qs(parsed_url.query).values():
            candidates.extend(values)
        candidates.append(parsed_url.path.lstrip("/"))
    else:
        candidates.append(value)

    for candidate in candidates:
        normalized = _doi_candidate(candidate)
        match = DOI_PATTERN.fullmatch(normalized)
        if match:
            return match.group(0)

    raise argparse.ArgumentTypeError(
        "DOI invalide : fournissez un identifiant de forme 10.xxxx/xxxxx "
        "ou une URL contenant ce DOI."
    )


def build_download_url(doi: str) -> str:
    """Construit l’URL Dataverse de téléchargement de l’archive complète."""
    persistent_id = f"doi:{doi}"
    query = urlencode({"persistentId": persistent_id})
    return (
        f"{DATAVERSE_BASE_URL}/api/access/dataset/"
        f":persistentId/?{query}"
    )


def _output_filename(doi: str) -> str:
    safe_doi = re.sub(r"[^A-Za-z0-9._-]+", "_", doi).strip("._")
    return f"{safe_doi}.zip"


def download_dataset(doi: str, output_dir: Path) -> Path:
    """Télécharge l’archive sans remplacer un fichier déjà présent."""
    output_path = output_dir / _output_filename(doi)
    file_created = False
    download_complete = False

    try:
        output_dir.mkdir(parents=True, exist_ok=True)
        if output_path.exists():
            raise RuntimeError(
                f"Le fichier existe déjà et n’a pas été modifié : {output_path}"
            )
        request = Request(
            build_download_url(doi),
            headers={"User-Agent": "RechercheDataGouvDatasetDownloader/1.0"},
        )
        with urlopen(request, timeout=REQUEST_TIMEOUT_SECONDS) as response:
            first_chunk = response.read(DOWNLOAD_CHUNK_SIZE)
            if not first_chunk.startswith(b"PK"):
                message = first_chunk[:200].decode("utf-8", errors="replace")
                raise ValueError(
                    "La réponse de Dataverse n’est pas une archive ZIP"
                    + (f" (début de la réponse : {message!r})." if message else ".")
                )

            with output_path.open("xb") as output_file:
                file_created = True
                output_file.write(first_chunk)
                while True:
                    chunk = response.read(DOWNLOAD_CHUNK_SIZE)
                    if not chunk:
                        break
                    output_file.write(chunk)
        download_complete = True
    except HTTPError as error:
        raise RuntimeError(
            f"Dataverse a répondu avec HTTP {error.code} {error.reason} "
            f"pour le DOI {doi}."
        ) from error
    except URLError as error:
        if isinstance(error.reason, TimeoutError):
            raise RuntimeError(
                f"Le téléchargement du DOI {doi} a dépassé le délai "
                f"de {REQUEST_TIMEOUT_SECONDS} secondes."
            ) from error
        raise RuntimeError(
            f"Impossible de joindre Dataverse pour le DOI {doi} : {error.reason}."
        ) from error
    except TimeoutError as error:
        raise RuntimeError(
            f"Le téléchargement du DOI {doi} a dépassé le délai "
            f"de {REQUEST_TIMEOUT_SECONDS} secondes."
        ) from error
    except FileExistsError as error:
        raise RuntimeError(
            f"Le fichier existe déjà et n’a pas été modifié : {output_path}"
        ) from error
    except OSError as error:
        raise RuntimeError(f"Erreur d’écriture ou de lecture HTTP : {error}.") from error
    except ValueError:
        raise
    finally:
        if file_created and not download_complete and output_path.exists():
            # Retire une archive incomplète si la connexion ou l’écriture échoue.
            try:
                output_path.unlink()
            except OSError:
                pass

    return output_path


def main() -> int:
    parser = argparse.ArgumentParser(
        description=(
            "Télécharge en une archive ZIP tous les fichiers d’un jeu de "
            "données Recherche Data Gouv."
        )
    )
    parser.add_argument(
        "doi",
        type=normalize_doi,
        help="DOI brut, URL DOI ou URL contenant un paramètre doi:",
    )
    parser.add_argument(
        "-o",
        "--output-dir",
        type=Path,
        default=Path.cwd() / "downloads",
        help="Dossier de sortie (défaut : ./downloads)",
    )
    args = parser.parse_args()

    try:
        output_path = download_dataset(args.doi, args.output_dir.expanduser())
    except (RuntimeError, ValueError) as error:
        print(f"Erreur : {error}", file=sys.stderr)
        return 1

    print(f"Archive téléchargée : {output_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
