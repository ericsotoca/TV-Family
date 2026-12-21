# TV Family — prototype WebRTC navigateur

Ce prototype vérifie le flux d'appel et la règle de consentement avant toute capture audio/vidéo. Il n'est ni sécurisé pour Internet, ni destiné à une utilisation familiale réelle.

## Prérequis

- Node.js 20 ou supérieur
- npm
- Deux fenêtres ou profils de navigateur permettant de rejoindre le même salon
- Deux webcams/microphones si le test se fait sur deux appareils distincts

## Démarrage local

Depuis ce dossier :

~~~sh
npm install
npm run check
npm start
~~~

Ouvrir http://127.0.0.1:4173 dans deux fenêtres :
1. Dans la première, choisir **Télévision**, conserver le code FAMILLE1, puis rejoindre.
2. Dans la seconde, choisir **Proche**, utiliser le même code, puis rejoindre.
3. Depuis le rôle Proche, cliquer sur **Appeler**.
4. Sur le rôle Télévision, vérifier que l'alerte apparaît et que caméra/micro restent inactifs.
5. Cliquer sur **Accepter l'appel**. Les deux navigateurs demandent alors l'autorisation des médias.
6. Tester micro, caméra et raccrochage.

Le prototype utilise uniquement des candidats ICE locaux. Il est donc conçu pour un premier essai sur un même réseau local. Il ne contient aucun serveur STUN/TURN et ne garantit pas la connexion entre réseaux différents.

## Sécurité et limites

- Le serveur écoute par défaut sur 127.0.0.1 : il n'est pas exposé au réseau.
- Aucun compte, chiffrement applicatif supplémentaire, code d'invitation à usage unique, contrôle d'accès ou journalisation n'est implémenté.
- Le code de salon est un mécanisme de démonstration, pas une authentification.
- Les messages de signalisation ne sont pas persistés ; ils sont relayés uniquement entre les deux sockets du salon.
- La caméra et le micro ne sont demandés qu'après acceptation côté TV. Le proche a initié explicitement l'appel.
- Le navigateur doit être dans un contexte sécurisé pour getUserMedia : HTTPS ou localhost. Un accès depuis une TV via une simple adresse IP HTTP ne suffit généralement pas.
- La fermeture de l'appel arrête les pistes locales.
- Le serveur ne doit pas être publié tel quel sur Internet.

## Pourquoi ce prototype est séparé de l'application TV

Il permet de valider la logique WebRTC et le parcours de consentement sans prétendre que le matériel Android TV sait gérer une webcam USB. La documentation Android précise que caméra et microphone ne sont pas des caractéristiques garanties sur les appareils TV ; les applications doivent déclarer ces fonctions comme facultatives et vérifier leur disponibilité à l'exécution.

Voir aussi :
- [Spécification technique](../../docs/TECHNICAL_SPEC.md)
- [Modèle de menaces](../../docs/THREAT_MODEL.md)
- [Compatibilité](../../docs/COMPATIBILITY.md)
