#!/usr/bin/env bash
# Installation ArduinoKids depuis l'archive décompressée (Linux).
set -euo pipefail

SOURCE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_ID="arduinokids"
APP_BIN="${SOURCE_DIR}/${APP_ID}"
DISPLAY_NAME="ArduinoKids"

if [[ ! -f "$APP_BIN" ]]; then
  echo "Erreur : executable introuvable : ${APP_BIN}" >&2
  echo "Lancez ce script depuis le dossier extrait de l'archive (a cote de ${APP_ID})." >&2
  exit 1
fi
if [[ ! -x "$APP_BIN" ]]; then
  chmod +x "$APP_BIN" || true
fi

echo ""
echo "Installation de ${DISPLAY_NAME}"
echo "--------------------------------"
echo "  1) Compte utilisateur courant (~/.local)"
echo "  2) Tous les utilisateurs (/opt, necessite sudo)"
echo ""
read -r -p "Votre choix [1 ou 2] : " choice

case "${choice}" in
  1)
    DEST_APP="${HOME}/.local/share/${APP_ID}"
    DEST_BIN="${HOME}/.local/bin/${APP_ID}"
    DESKTOP_DIR="${HOME}/.local/share/applications"
    USE_SUDO=""
    ;;
  2)
    DEST_APP="/opt/${APP_ID}"
    DEST_BIN="/usr/local/bin/${APP_ID}"
    DESKTOP_DIR="/usr/local/share/applications"
    USE_SUDO="sudo"
    if ! command -v sudo >/dev/null 2>&1; then
      echo "Erreur : sudo est requis pour une installation systeme." >&2
      exit 1
    fi
    ;;
  *)
    echo "Choix invalide. Relancez le script." >&2
    exit 1
    ;;
esac

run() {
  if [[ -n "$USE_SUDO" ]]; then
    sudo "$@"
  else
    "$@"
  fi
}

echo ""
echo "Installation vers : ${DEST_APP}"

# Sécurité : valider DEST_APP avant toute suppression récursive
if [[ ! "${DEST_APP:-}" =~ ^(/opt/arduinokids|.*/\.local/share/arduinokids)$ ]]; then
  echo "Erreur : DEST_APP invalide ou vide : '${DEST_APP:-}'" >&2
  exit 1
fi

run rm -rf "${DEST_APP}"
run mkdir -p "${DEST_APP}"
# Copie tout le contenu du dossier d'archive (binaire, resources, etc.)
if command -v rsync >/dev/null 2>&1; then
  run rsync -a --delete "${SOURCE_DIR}/" "${DEST_APP}/"
else
  run cp -a "${SOURCE_DIR}/." "${DEST_APP}/"
fi

run mkdir -p "$(dirname "${DEST_BIN}")"
run ln -sf "${DEST_APP}/${APP_ID}" "${DEST_BIN}"

DESKTOP_FILE="${DESKTOP_DIR}/${APP_ID}.desktop"
DESKTOP_TMP="$(mktemp)"
cat >"${DESKTOP_TMP}" <<EOF
[Desktop Entry]
Name=${DISPLAY_NAME}
Comment=Programmation Arduino par blocs
Exec=${DEST_BIN}
Terminal=false
Type=Application
Categories=Education;Development;
EOF
run mkdir -p "${DESKTOP_DIR}"
run cp "${DESKTOP_TMP}" "${DESKTOP_FILE}"
run chmod 644 "${DESKTOP_FILE}"
rm -f "${DESKTOP_TMP}"

echo ""
echo "Installation terminee."
echo "  Application : ${DEST_APP}"
echo "  Lancement   : ${DEST_BIN}"
echo "  Raccourci   : ${DESKTOP_FILE}"
if [[ "${choice}" == "1" ]]; then
  case ":${PATH}:" in
    *":${HOME}/.local/bin:"*) ;;
    *)
      echo ""
      echo "Ajoutez ~/.local/bin au PATH si besoin, par exemple :"
      echo "  echo 'export PATH=\"\${HOME}/.local/bin:\${PATH}\"' >> ~/.profile"
      ;;
  esac
fi
echo ""
