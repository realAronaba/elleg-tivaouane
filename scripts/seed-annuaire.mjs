// Fiches de démonstration pour l'annuaire des artisans et commerçants. Ne fait rien si l'annuaire contient déjà des fiches.
import { client } from './db.mjs';

const db = client();
await db.connect();
const { rows } = await db.query('SELECT count(*)::int AS n FROM annuaire');
if (rows[0].n > 0) {
  console.log('L’annuaire contient déjà des fiches : rien à faire.');
  await db.end();
  process.exit(0);
}
const quartiers = Object.fromEntries((await db.query('SELECT id, nom FROM quartiers')).rows.map((r) => [r.nom, r.id]));

// [nom, responsable, métier, catégorie, quartier, adresse, description, téléphone, WhatsApp, horaires, vérifiée il y a N jours (null = non vérifiée)]
const fiches = [
  ['Menuiserie Keur Serigne', 'Serigne M.', 'Menuisier bois', 'artisanat', 'Médina', 'Rue derrière le marché de Médina',
   'Portes, fenêtres, lits et meubles sur mesure en bois local. Réparation de mobilier et pose à domicile.', '77 000 00 01', true, 'Lundi au samedi · 8h – 18h', 20],
  ['Atelier Couture Sokhna', 'Sokhna D.', 'Couturière', 'couture', 'Escale', 'Près de l’Espace jeunes de l’Escale',
   'Grands boubous, tenues de cérémonie et uniformes scolaires. Retouches rapides en 48 heures.', '77 000 00 02', true, 'Tous les jours sauf vendredi après-midi', 45],
  ['Thiéré & céréales de Ndiobène', 'Awa F.', 'Transformatrice de céréales locales', 'alimentation', 'Ndiobène', null,
   'Thiéré, arraw et sankal de mil, conditionnés en sachets. Commandes pour les cérémonies (Gamou, mariages).', '77 000 00 03', true, 'Sur commande, livraison possible', null],
  ['Dépannage Mobile Centre', 'Ibrahima S.', 'Réparateur de téléphones', 'reparation', 'Centre', 'Avenue principale, face à la pharmacie',
   'Changement d’écran et de batterie, déblocage, transfert de données. Vente d’accessoires.', '77 000 00 04', false, 'Lundi au samedi · 9h – 21h', 10],
  ['Électricité Solaire Keur Khaly', 'Moussa N.', 'Électricien installateur solaire', 'batiment', 'Keur Khaly', 'Près du poste de santé',
   'Installation électrique domestique, kits solaires et éclairage. Devis gratuit sur place.', '77 000 00 05', true, 'Lundi au samedi · 8h – 17h', null],
];

for (const [nom, responsable, metier, categorie, quartier, adresse, description, telephone, whatsapp, horaires, jours] of fiches) {
  await db.query(
    `INSERT INTO annuaire (nom, responsable, metier, categorie, quartier_id, adresse, description, telephone, whatsapp, horaires,
       moderation, verifie, verifie_le, verification_note, consentement)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'publiee',$11,
       CASE WHEN $12::int IS NULL THEN NULL ELSE current_date - $12::int END, $13, true)`,
    [nom, responsable, metier, categorie, quartiers[quartier] ?? null, adresse, description, telephone, whatsapp, horaires,
     jours !== null, jours, jours !== null ? 'Fiche de démonstration' : null],
  );
}
await db.end();
console.log(`Annuaire : ${fiches.length} fiches de démonstration ajoutées.`);
