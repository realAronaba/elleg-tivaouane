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
