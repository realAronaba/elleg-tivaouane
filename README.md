# ËLLËG Tivaouane — application web

Application Next.js + PostgreSQL issue des maquettes Google Stitch (`design/stitch/`) et du cahier des charges V3.
Les parties liées au Lab / « Réaliser » ont été retirées.

## Espaces
- **Citoyen** (`/citoyen`) : dépôt d'idées sans compte (charte obligatoire, référence `CIT-xxx`), soutiens, commentaires, statuts et réponses motivées.
- **Academy** (`/academy`) : catalogue de formations, inscription (code `ACA-xxxxxx`), leçons, quiz, auto-évaluation, attestation imprimable.
- **Services** (`/services`) : fiches démarches avec recherche plein texte, et annuaire vérifié des artisans, commerçants et prestataires (`/services/annuaire`) : inscription sans compte, modération, badge « Vérifié », signalement.
- **Opportunités** (`/opportunites`) : stages, emplois, appels, événements, filtres et dates limites.
- **Cap sur Demain** (`/cap-sur-demain`) : réflexions et propositions par thème, synthèses.
- Transversal : `/recherche`, `/mon-suivi`, `/signaler`, `/charte`, `/relais`, `/donnees`.
- **Back-office** (`/admin`) : modération, grille de qualification (8 critères), décisions publiques, gestion des contenus, inscriptions, signalements, indicateurs, exports CSV, journal, comptes et rôles (admin, modérateur, animateur, pédagogique, référent).

## Installation locale
Prérequis : Node.js 20+ et PostgreSQL avec une base `elleg_tivaouane`.

```bash
cp .env.example .env      # puis renseigner les identifiants PostgreSQL (fichier ignoré par git)
npm install
npm run db:setup          # migrations + données de démonstration ; affiche le mot de passe admin@elleg.local
npm run dev               # http://localhost:3000
```

Créer un autre compte équipe :
```bash
npm run admin:create -- prenom@exemple.sn "Prénom Nom" "mot-de-passe-long" moderateur
```

Production : `npm run build && npm run start`. L'hébergement doit fournir Node.js et une base PostgreSQL.

## Sécurité en production

Le serveur refuse de démarrer avec une configuration dangereuse (variable manquante, mot de passe faible, base distante sans chiffrement). Liste de contrôle avant la mise en ligne :

1. **Base de données** : créer les rôles limités avec `db/roles.sql` (après y avoir mis deux mots de passe aléatoires) ; l'application utilise `elleg_app`, les migrations `elleg_migration`. Définir `PGSSLMODE=require` (ou `verify-full`) pour une base distante. Fermer l'accès public au port PostgreSQL.
2. **Comptes** : créer un compte nominatif par personne avec le rôle minimum, puis désactiver `admin@elleg.local` dans *Utilisateurs*.
3. **HTTPS** obligatoire (certificat de l'hébergeur ou Let's Encrypt) et `NODE_ENV=production`.
4. **Proxy** : l'adresse IP utilisée pour les limites anti-abus est la dernière de `X-Forwarded-For`. Si l'hébergeur place plusieurs proxys devant l'application, indiquer leur nombre dans `PROXY_SAUTS`.
5. **Sauvegardes** quotidiennes chiffrées de la base, avec un test de restauration régulier.
6. **Secrets** uniquement dans le gestionnaire de variables de l'hébergeur ; changer tout mot de passe qui a circulé dans un message.

Tests de sécurité (sur une base de **test**, jamais celle de production) :
```bash
npm run build && npm run start   # dans un premier terminal
npm run test:securite            # dans un second : en-têtes, injections, droits, force brute, spam, Academy
```
