# Politique de sécurité

## Signaler une vulnérabilité

Merci de **ne pas** ouvrir d'issue publique pour un problème de sécurité.

Utilisez l'un des canaux suivants :

- Ouvrir une **Security Advisory** privée sur le dépôt GitHub (onglet *Security → Advisories*).
- Ou envoyer un e‑mail au mainteneur avec `[security]` en tête de sujet.

Fournissez si possible :

- Une description du problème (composant, fichier, mode de déclenchement).
- Un scénario reproductible (XML Blockly, fichier `.ino`, étapes UI…).
- L'impact estimé (exécution de code, fuite de données, etc.).
- Les versions d'ArduinoKids et d'Electron concernées.

Nous visons une première réponse sous **7 jours ouvrés** et un correctif sous **30 jours** selon la sévérité.

## Périmètre

La surface d'attaque couverte comprend :

- Le main process Electron (`electron/**`) et son IPC.
- Le renderer React (`src/**`) ainsi que ses importeurs (`src/importers/**`).
- Le générateur de code Arduino (`src/blocks/**`).
- Le serveur Express de développement (`server/**`) **uniquement quand il est lancé localement** (`npm run dev:web`). Il n'est **pas** embarqué dans le binaire Electron packagé.
- Le binaire `arduino-cli` embarqué dans `resources/arduino-cli/<platform>/<arch>/` : son intégrité est vérifiée au démarrage via `resources/arduino-cli-checksums.json`.

## Hors périmètre

- Les bibliothèques Arduino installées par `arduino-cli` (elles viennent du dépôt officiel Arduino).
- Les drivers série du système hôte.
- Les comportements liés à des versions d'Electron/Node non supportées par `package.json`.

## Mises à jour et dépendances

- Les dépendances npm sont revues via `npm audit` / Dependabot.
- Les releases incluent la liste des mises à jour de sécurité majeures dans le `CHANGELOG` (à venir).

Voir aussi [`THREAT_MODEL.md`](./THREAT_MODEL.md) pour la cartographie des menaces.
