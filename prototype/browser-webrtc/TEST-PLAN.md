# Plan de test manuel — prototype navigateur

## Consentement et cycle d'appel

- [ ] Les deux clients peuvent rejoindre le même salon avec des rôles différents.
- [ ] Un troisième client ne peut pas rejoindre un salon complet.
- [ ] Le proche peut envoyer une demande d'appel.
- [ ] La télévision reçoit une alerte claire.
- [ ] Avant acceptation, aucun appel à getUserMedia n'est déclenché côté TV.
- [ ] Avant acceptation, aucun flux caméra/micro n'est affiché ou envoyé.
- [ ] Refuser l'appel ferme l'alerte sans activer les médias.
- [ ] Après acceptation, les navigateurs demandent les permissions nécessaires.
- [ ] Les deux flux vidéo sont visibles si les navigateurs et périphériques le permettent.
- [ ] Le micro peut être coupé/réactivé.
- [ ] La caméra peut être coupée/réactivée.
- [ ] Raccrocher arrête toutes les pistes locales.
- [ ] Fermer une fenêtre informe l'autre client et arrête l'appel.

## Résilience

- [ ] Rejoindre avec un code invalide affiche une erreur.
- [ ] Un rôle déjà utilisé ne peut pas rejoindre le même salon.
- [ ] Un appareil déconnecté libère sa place.
- [ ] Refuser l'accès caméra/micro ne laisse pas un appel bloqué.
- [ ] Une perte réseau affiche un état compréhensible.

## Tests réels restant à faire

- [ ] Téléviseur Android TV / Google TV avec télécommande D-pad.
- [ ] Webcam USB UVC et microphone USB sur chaque appareil ciblé.
- [ ] Autorisations runtime selon version Android.
- [ ] Veille, réveil, lancement depuis l'écran d'accueil et restrictions batterie.
- [ ] Qualité audio/vidéo et latence sur Wi-Fi domestique.
- [ ] Réseaux différents avec serveur TURN auto-hébergé.
- [ ] Tests de sécurité avant toute bêta publique.

Ne pas considérer une case comme validée sans consigner l'appareil, la version du système, le navigateur, la caméra et le résultat observé.
