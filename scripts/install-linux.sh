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

install_avr_if_netinstall() {
  local bundle_file="${DEST_APP}/resources/bundle-mode.json"
  if [[ -f "${bundle_file}" ]] && grep -q '"mode": "full"' "${bundle_file}"; then
    echo "Bundle full : cœur Arduino déjà inclus, pas de téléchargement."
    return 0
  fi

  local cli_bin=""
  local candidate
  for candidate in \
    "${DEST_APP}/resources/arduino-cli/"*/*/arduino-cli \
    "${DEST_APP}/resources/arduino-cli/"*/arduino-cli
  do
    if [[ -f "${candidate}" ]]; then
      cli_bin="${candidate}"
      break
    fi
  done
  if [[ -z "${cli_bin}" ]]; then
    echo "Avertissement : arduino-cli introuvable, compilation au premier lancement." >&2
    return 0
  fi
  chmod +x "${cli_bin}" 2>/dev/null || true

  local config_dir="${HOME}/.config/arduinokids"
  mkdir -p "${config_dir}/arduino-data" "${config_dir}/arduino-user" "${config_dir}/arduino-downloads"
  cat >"${config_dir}/arduino-cli.yaml" <<EOF
directories:
  data: ${config_dir}/arduino-data
  user: ${config_dir}/arduino-user
  downloads: ${config_dir}/arduino-downloads
EOF

  echo "Téléchargement du cœur Arduino AVR (netinstall, une seule fois)…"
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" core update-index
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" core install arduino:avr
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install "IRremote@2.8.0"
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install "Adafruit Unified Sensor"
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install "DHT sensor library"
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install MFRC522
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install Keypad
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install Servo
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install "ArduinoJson@6.21.5"
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install LiquidCrystal
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install Stepper
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install LedControl
  "${cli_bin}" --config-file "${config_dir}/arduino-cli.yaml" lib install RTClib
}

install_avr_if_netinstall

ensure_serial_group() {
  local group=""
  if getent group uucp >/dev/null 2>&1; then
    group="uucp"
  elif getent group dialout >/dev/null 2>&1; then
    group="dialout"
  else
    return 0
  fi
  if id -nG "${USER}" 2>/dev/null | grep -qw "${group}"; then
    echo "Accès port série : groupe ${group} OK."
    return 0
  fi
  echo ""
  echo "Pour envoyer un programme à l’Arduino, le compte ${USER} doit être dans le groupe ${group}."
  echo "Sans cela : Permission denied sur /dev/ttyACM0."
  read -r -p "Ajouter ${USER} au groupe ${group} maintenant (sudo) ? [O/n] : " serial_choice
  case "${serial_choice}" in
    n|N|non|Non) echo "Plus tard : sudo usermod -aG ${group} ${USER} puis déconnexion." ;;
    *)
      sudo usermod -aG "${group}" "${USER}"
      echo "Groupe ${group} ajouté. Déconnectez-vous complètement (ou redémarrez) avant d’uploader."
      ;;
  esac
}

ensure_serial_group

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
