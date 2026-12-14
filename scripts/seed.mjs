// Données de départ reprises des maquettes Stitch. Ne fait rien si la base contient déjà des données.
// Crée aussi un compte administrateur de démonstration et affiche son mot de passe une seule fois.
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { client } from './db.mjs';

const db = client();
await db.connect();

const { rows: existing } = await db.query('SELECT count(*)::int AS n FROM quartiers');
if (existing[0].n > 0) {
  console.log('La base contient déjà des données : rien à faire.');
  await db.end();
  process.exit(0);
}

const q = (sql, params) => db.query(sql, params);
await q('BEGIN');

// ---------- Quartiers ----------
const quartiers = ['Centre', 'Escale', 'Keur Khaly', 'Médina', 'Ndiobène'];
const qid = {};
for (const nom of quartiers) {
  const { rows } = await q('INSERT INTO quartiers (nom) VALUES ($1) RETURNING id', [nom]);
  qid[nom] = rows[0].id;
}

// ---------- Compte admin de démonstration ----------
const password = crypto.randomBytes(9).toString('base64url');
await q('INSERT INTO users (email, nom, password_hash, role) VALUES ($1, $2, $3, $4)', [
  'admin@elleg.local',
  'Administrateur ËLLËG',
  await bcrypt.hash(password, 12),
  'admin',
]);

// ---------- Citoyen ----------
const ideas = [
  {
    titre: 'Point d’ombre et bancs près du poste de santé',
    probleme: 'Les mamans et les personnes âgées attendent debout, en plein soleil, devant le poste de santé chaque matin.',
    solution: 'Installer un abri léger en matériaux locaux pour les mamans et personnes âgées qui patientent le matin devant le poste de santé.',
    besoins: 'Bois, tôles, 4 menuisiers bénévoles, accord du comité de santé.',
    theme: 'Cadre de vie', quartier: 'Keur Khaly', auteur: 'Fatou S.', statut: 'retenue',
    reponse_titre: 'Réponse motivée · Coordination ËLLËG',
    reponse_texte: 'Proposition retenue avec l’accord du comité de santé. Chantier participatif prévu avec les menuisiers du quartier.',
    jours: 11, soutiens: 37,
  },
  {
    titre: 'Signalisation piétonne devant l’école élémentaire',
    probleme: 'La traversée des élèves aux heures de sortie est dangereuse.',
    solution: 'Sécuriser la traversée des élèves aux heures de sortie grâce à un marquage visible et une sensibilisation des conducteurs de Jakarta.',
    besoins: 'Peinture, gilets, appui de l’association des parents d’élèves.',
    theme: 'Mobilité', quartier: 'Escale', auteur: 'Moussa D.', statut: 'a_l_etude',
    reponse_titre: 'Point d’avancement · Référent Citoyen',
    reponse_texte: 'Échange en cours avec l’association des parents d’élèves et le relais de quartier pour identifier les points de passage prioritaires.',
    jours: 9, soutiens: 22,
  },
  {
    titre: 'Ateliers du samedi sur la réparation solaire',
    probleme: 'Beaucoup de lampes et kits solaires domestiques tombent en panne faute d’entretien.',
    solution: 'Organiser des séances pratiques avec des techniciens locaux pour apprendre à entretenir les lampes et kits solaires domestiques.',
    besoins: 'Une salle le samedi matin, 2 techniciens volontaires.',
    theme: 'Jeunesse', quartier: 'Médina', auteur: 'Ibrahima N.', statut: 'en_discussion',
    jours: 8, soutiens: 15,
  },
  {
    titre: 'Bitumage complet de l’axe nord',
    probleme: 'La chaussée de l’axe nord est très dégradée.',
    solution: 'Demande de réfection lourde de la chaussée sur 1,8 km pour faciliter le passage des charrettes et véhicules.',
    besoins: 'Financement de travaux publics.',
    theme: 'Voirie', quartier: 'Ndiobène', auteur: 'Collectif Ndiobène', statut: 'non_retenue',
    reponse_titre: 'Motif de clôture transparent',
    reponse_texte: 'Hors capacité d’action et de financement d’ËLLËG. Le besoin a été documenté dans la synthèse citoyenne pour orientation vers les services techniques compétents.',
    jours: 15, soutiens: 41,
  },
  {
    titre: 'Bacs de tri devant le marché central',
    probleme: 'Les déchets s’accumulent autour du marché en fin de journée.',
    solution: 'Installer des bacs de tri identifiés et organiser un ramassage avec les commerçants volontaires.',
    besoins: '6 bacs, une charrette, un planning de commerçants.',
    theme: 'Environnement', quartier: 'Centre', auteur: 'Awa F.', statut: 'en_discussion',
    jours: 3, soutiens: 9,
  },
];
const ideaIds = [];
for (const i of ideas) {
  const { rows } = await q(
    `INSERT INTO ideas (titre, probleme, solution, besoins, theme, quartier_id, auteur_nom, statut, moderation,
       reponse_titre, reponse_texte, charte_acceptee, soutiens, created_at, updated_at, decided_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'publiee',$9,$10,true,$11, now() - make_interval(days => $12::int), now() - make_interval(days => $12::int),
       CASE WHEN $8 IN ('retenue','non_retenue') THEN now() - make_interval(days => $12::int - 4) END)
     RETURNING id`,
    [i.titre, i.probleme, i.solution, i.besoins, i.theme, qid[i.quartier], i.auteur, i.statut, i.reponse_titre ?? null, i.reponse_texte ?? null, i.soutiens, i.jours],
  );
  ideaIds.push(rows[0].id);
}
const ideaComments = [
  [0, 'Mariama', 'Très bonne idée, ma mère attend souvent plus d’une heure.'],
  [0, 'Cheikh', 'Je peux aider pour la menuiserie le week-end.'],
  [1, 'Aïssatou', 'Il faudrait aussi un ralentisseur avant le virage.'],
  [2, 'Modou', 'Je suis électricien, disponible un samedi sur deux.'],
];
for (const [i, nom, contenu] of ideaComments) {
  await q(`INSERT INTO comments (cible_type, cible_id, auteur_nom, contenu, moderation) VALUES ('idea', $1, $2, $3, 'publiee')`, [ideaIds[i], nom, contenu]);
}

// ---------- Cap sur Demain ----------
const reflections = [
  {
    theme: 'cadre_de_vie', type: 'proposition', titre: 'Corridors ombragés et arbres fruitiers le long des axes piétons',
    contenu: 'Planter des essences locales résistantes à la chaleur sur les trajets vers les écoles et marchés, avec parrainage de chaque arbre par les riverains.',
    auteur: 'A. Ndiaye', quartier: 'Keur Khaly', statut: 'en_debat', jours: 4,
  },
  {
    theme: 'economie_locale', type: 'reflexion', titre: 'Halles artisanales partagées et énergie solaire pour les jeunes créateurs',
    contenu: 'Mutualiser des ateliers équipés en électricité solaire pour les jeunes tailleurs, menuisiers et réparateurs afin de réduire leurs charges de démarrage.',
    auteur: 'Collectif Artisans Médina', quartier: 'Médina', statut: 'synthese_prete', jours: 6,
    synthese: 'Les 24 contributions convergent vers un premier atelier partagé de 4 postes, géré par une association d’artisans, avec une contribution mensuelle modeste. Points de vigilance : choix du lieu, sécurité du matériel et répartition des créneaux.',
  },
  {
    theme: 'eau_environnement', type: 'proposition', titre: 'Récupération des eaux de pluie dans les écoles publiques',
    contenu: 'Installer des citernes simples sur les toitures scolaires pour l’arrosage des jardins pédagogiques et le nettoyage quotidien.',
    auteur: 'Association Parents Escale', quartier: 'Escale', statut: 'en_debat', jours: 8,
  },
  {
    theme: 'patrimoine', type: 'reflexion', titre: 'Parcours mémoire et accueil des visiteurs autour du patrimoine de Tivaouane',
    contenu: 'Créer des repères historiques bilingues (français et wolof) animés par de jeunes guides formés localement.',
    auteur: 'Cercle Culturel Ndiobène', quartier: 'Ndiobène', statut: 'en_debat', jours: 10,
  },
];
const reflIds = [];
for (const r of reflections) {
  const { rows } = await q(
    `INSERT INTO reflections (theme, type, titre, contenu, auteur_nom, quartier_id, statut, synthese, moderation, charte_acceptee, created_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'publiee',true, now() - make_interval(days => $9::int)) RETURNING id`,
    [r.theme, r.type, r.titre, r.contenu, r.auteur, qid[r.quartier], r.statut, r.synthese ?? null, r.jours],
  );
  reflIds.push(rows[0].id);
}
const contributions = [
  [0, 'Ousmane', 'Le neem et le manguier tiennent bien la chaleur. Les écoles pourraient parrainer une rangée chacune.'],
  [0, 'Ndeye', 'Prévoir un point d’eau pour l’arrosage la première année.'],
  [1, 'Babacar', 'Un atelier partagé m’éviterait de louer un local seul.'],
  [2, 'Khady', 'L’école de mon fils a déjà une gouttière, il manque seulement la citerne.'],
];
for (const [i, nom, contenu] of contributions) {
  await q(`INSERT INTO comments (cible_type, cible_id, auteur_nom, contenu, moderation) VALUES ('reflection', $1, $2, $3, 'publiee')`, [reflIds[i], nom, contenu]);
}

// ---------- Academy ----------
const formations = [
  {
    slug: 'initiation-numerique-utile', titre: 'Initiation au numérique utile', sujet: 'numerique', digital: true, niveau: 'Débutant',
    resume: 'Créer une adresse e-mail fiable, envoyer un dossier par téléphone et éviter les arnaques courantes.',
    public_cible: 'Toute personne qui débute avec le smartphone, jeunes et adultes.',
    prerequis: 'Avoir un smartphone (ou en emprunter un au relais de quartier).',
    objectifs: 'Créer et utiliser une adresse e-mail ; envoyer une photo de document lisible ; reconnaître 3 arnaques courantes.',
    modalite: 'hybride', duree: 35, calendrier: 'En ligne à votre rythme · séance accompagnée chaque mercredi à 16h',
    lieu: 'En ligne, ou relais de quartier de Médina', animateurs: 'Collectif Médiation Tivaouane',
    evaluation: 'Quiz de 4 questions et exercice pratique : envoyer un e-mail avec pièce jointe.',
    accompagnement: 'Permanence au relais de quartier pendant 1 mois après la formation.',
    auteur: 'Collectif Médiation Tivaouane',
    lessons: [
      ['Créer une adresse e-mail fiable', 'Choisissez une adresse simple avec votre prénom et votre nom, sans surnom. Notez votre mot de passe dans un endroit sûr et ne le donnez jamais à personne, même à un proche qui « veut aider ».'],
      ['Photographier un document lisible', 'Posez le document à plat près d’une fenêtre, sans flash. Cadrez les 4 coins, vérifiez que le texte se lit en zoomant, puis renommez la photo (ex. : « acte-naissance-fatou »).'],
      ['Envoyer un dossier par téléphone', 'Dans votre messagerie, appuyez sur le trombone pour joindre les photos. Écrivez un objet clair et une phrase de présentation. Vérifiez l’adresse du destinataire avant d’envoyer.'],
      ['Reconnaître les arnaques', 'Méfiez-vous des messages urgents, des gains inattendus et des demandes de code reçu par SMS. Un vrai service ne vous demandera jamais votre code secret.'],
    ],
    quiz: [
      ['Quelle adresse e-mail est la plus fiable pour un dossier ?', ['fatou.sarr@…', 'bebe_damour2009@…', 'xx-fatou-xx@…'], 0, 'Une adresse avec prénom et nom inspire confiance.'],
      ['Que faire si on vous demande le code reçu par SMS ?', ['Le donner rapidement', 'Ne jamais le communiquer', 'Le publier sur un groupe'], 1, 'Ce code protège votre compte : il reste secret.'],
      ['Pour photographier un document, il vaut mieux…', ['utiliser le flash', 'se placer près d’une fenêtre, sans flash', 'prendre la photo de loin'], 1, 'La lumière naturelle évite les reflets.'],
      ['Avant d’envoyer un e-mail, je vérifie…', ['l’adresse du destinataire', 'la météo', 'rien'], 0, 'Une erreur d’adresse envoie vos documents à un inconnu.'],
    ],
  },
  {
    slug: 'preparer-entretien-cv', titre: 'Préparer un entretien et un CV', sujet: 'employabilite', digital: false, niveau: 'Tous niveaux',
    resume: 'Structurer son parcours, présenter ses savoir-faire pratiques et répondre aux questions d’un recruteur local.',
    public_cible: 'Jeunes en recherche de stage ou d’emploi, artisans et bénévoles.',
    prerequis: 'Aucun.',
    objectifs: 'Rédiger un CV d’une page ; présenter son parcours en 1 minute ; préparer 3 réponses aux questions fréquentes.',
    modalite: 'hybride', duree: 45, calendrier: 'En ligne à votre rythme · simulation d’entretien le 1er samedi du mois',
    lieu: 'En ligne, ou Espace jeunes de l’Escale', animateurs: 'Relais Jeunesse',
    evaluation: 'Quiz de 4 questions et relecture de votre CV par un animateur.',
    accompagnement: 'Relecture d’un CV et d’une lettre pendant 3 mois, sur rendez-vous.',
    auteur: 'Relais Jeunesse',
    lessons: [
      ['Faire l’inventaire de ses expériences', 'Listez tout ce que vous savez faire : commerce, artisanat, bénévolat, aide familiale. Chaque expérience montre une compétence (accueil, caisse, organisation).'],
      ['Rédiger un CV clair et adapté à Tivaouane', 'En haut : vos coordonnées fiables et le poste recherché. Puis vos expériences, de la plus récente à la plus ancienne, avec des verbes d’action. Une page suffit.'],
      ['Se présenter en une minute', 'Qui je suis, ce que je sais faire, ce que je cherche. Entraînez-vous à voix haute avec un proche et chronométrez-vous.'],
      ['Répondre aux questions fréquentes', 'Préparez une réponse à « Parlez-moi de vous », « Pourquoi ce poste ? » et « Quelles sont vos disponibilités ? ». Donnez un exemple concret à chaque fois.'],
    ],
    quiz: [
      ['Quel élément doit apparaître en premier sur votre CV pour un stage local ?', ['Vos coordonnées fiables et le poste recherché', 'Une liste complète de vos loisirs d’enfance', 'Votre photo de mariage'], 0, 'Le recruteur doit savoir tout de suite qui vous êtes et ce que vous cherchez.'],
      ['Une expérience de bénévolat…', ['ne compte pas', 'montre des compétences utiles', 'doit être cachée'], 1, 'Organisation, accueil, travail en équipe : tout compte.'],
      ['Un bon CV fait idéalement…', ['une page', 'cinq pages', 'une ligne'], 0, 'Une page lisible suffit pour un premier poste.'],
      ['Pour « Parlez-moi de vous », je…', ['raconte toute ma vie', 'présente qui je suis, ce que je sais faire et ce que je cherche', 'reste silencieux'], 1, 'Une minute, trois idées.'],
    ],
  },
  {
    slug: 'gerer-petite-activite', titre: 'Gérer sa petite activité au quotidien', sujet: 'entrepreneuriat', digital: false, niveau: 'Intermédiaire',
    resume: 'Séparer caisse personnelle et recette, fixer un prix juste et tenir un cahier de ventes simple.',
    public_cible: 'Commerçants, artisans et porteurs d’une petite activité.',
    prerequis: 'Savoir lire et compter, ou venir accompagné.',
    objectifs: 'Séparer argent personnel et argent de l’activité ; calculer un prix de vente ; tenir un cahier de ventes pendant 1 mois.',
    modalite: 'presentiel', duree: 50, calendrier: 'Mardi et jeudi de 10h à 11h, sur 2 semaines',
    lieu: 'Chambre des Métiers, Centre', animateurs: 'Réseau Artisans',
    evaluation: 'Quiz de 4 questions et cahier de ventes présenté à la dernière séance.',
    accompagnement: 'Rencontre de suivi à 1 mois avec un artisan expérimenté.',
    auteur: 'Réseau Artisans',
    lessons: [
      ['Séparer les deux caisses', 'Gardez deux boîtes : une pour l’activité, une pour la maison. Versez-vous un « salaire » fixe chaque semaine au lieu de puiser dans la recette.'],
      ['Connaître ses coûts', 'Additionnez matière, transport, électricité et temps passé. C’est le minimum à récupérer sur chaque vente.'],
      ['Fixer un prix juste', 'Prix = coûts + marge. Comparez avec les prix du marché et expliquez la qualité si vous êtes plus cher.'],
      ['Tenir un cahier de ventes', 'Chaque jour : date, produit, quantité, prix, total. En fin de semaine, comparez avec la caisse.'],
      ['Préparer le mois suivant', 'Regardez vos meilleurs jours et produits. Prévoyez le stock et mettez de côté pour les dépenses imprévues.'],
    ],
    quiz: [
      ['Pourquoi séparer caisse personnelle et recette ?', ['Pour savoir si l’activité gagne vraiment de l’argent', 'Ce n’est pas utile', 'Pour payer moins'], 0, 'Sinon, impossible de savoir si l’activité est rentable.'],
      ['Le prix de vente doit couvrir au minimum…', ['les coûts', 'la moitié des coûts', 'rien'], 0, 'En dessous des coûts, chaque vente fait perdre de l’argent.'],
      ['Dans le cahier de ventes, on note…', ['la date, le produit, la quantité et le prix', 'uniquement les grosses ventes', 'rien du tout'], 0, 'Toutes les ventes, même petites.'],
      ['Se verser un salaire fixe permet de…', ['vider la caisse', 'garder une activité stable', 'payer plus d’impôts'], 1, 'La recette reste disponible pour l’activité.'],
    ],
  },
];
for (const f of formations) {
  const { rows } = await q(
    `INSERT INTO formations (slug, titre, sujet, digital, niveau, resume, public_cible, prerequis, objectifs, modalite, duree_minutes,
       calendrier, lieu, animateurs, evaluation, accompagnement, auteur, places)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17, 25) RETURNING id`,
    [f.slug, f.titre, f.sujet, f.digital, f.niveau, f.resume, f.public_cible, f.prerequis, f.objectifs, f.modalite, f.duree,
      f.calendrier, f.lieu, f.animateurs, f.evaluation, f.accompagnement, f.auteur],
  );
  const id = rows[0].id;
  const per = Math.round(f.duree / f.lessons.length);
  for (const [n, [titre, contenu]] of f.lessons.entries()) {
    await q('INSERT INTO lessons (formation_id, ordre, titre, contenu, duree_minutes) VALUES ($1,$2,$3,$4,$5)', [id, n + 1, titre, contenu, per]);
  }
  for (const [n, [question, choix, bonne, explication]] of f.quiz.entries()) {
    await q('INSERT INTO quiz_questions (formation_id, ordre, question, choix, bonne_reponse, explication) VALUES ($1,$2,$3,$4,$5,$6)',
      [id, n + 1, question, JSON.stringify(choix), bonne, explication]);
  }
}

// ---------- Services ----------
const services = [
  {
    ref: 'SER-004', titre: 'Obtenir un extrait d’acte de naissance', domaine: 'etat_civil',
    resume: 'Guichet d’état civil de Tivaouane · 3 étapes', guichet: 'Centre d’état civil de Tivaouane',
    pieces: ['Numéro d’acte et année de naissance (ou ancien extrait / livret de famille).', 'Pièce d’identité du demandeur si la démarche concerne un proche.'],
    etapes: ['Présenter les références au guichet d’accueil le matin (8h00 – 13h30).', 'Régler les frais de timbre selon le tarif affiché au guichet.', 'Retirer l’extrait vérifié et relire les noms et dates avant de partir.'],
    horaires: 'Du lundi au vendredi, 8h00 – 13h30', source: 'Centre d’état civil', referent: 'Équipe ËLLËG Services', jours: 9,
  },
  {
    ref: 'SER-011', titre: 'Permanences des postes de santé de quartier', domaine: 'sante',
    resume: 'Horaires confirmés, vaccination et consultations prénatales.', guichet: 'Postes de santé de quartier',
    pieces: ['Carnet de santé ou de vaccination.', 'Carnet de suivi de grossesse pour les consultations prénatales.'],
    etapes: ['Vérifier le jour de vaccination de votre poste de santé.', 'Se présenter tôt le matin avec le carnet.', 'Noter la date du prochain rendez-vous sur le carnet.'],
    horaires: 'Vaccination le mardi et le jeudi matin', source: 'District sanitaire', referent: 'Équipe ËLLËG Services', jours: 12,
  },
  {
    ref: 'SER-007', titre: 'Inscription scolaire et pièces d’orientation', domaine: 'education',
    resume: 'Dossier élève, certificats de scolarité et contacts d’inspection.', guichet: 'Établissement scolaire et inspection',
    pieces: ['Extrait d’acte de naissance de l’élève.', 'Dernier bulletin ou certificat de scolarité.', 'Deux photos d’identité.'],
    etapes: ['Retirer la fiche d’inscription auprès de la direction de l’école.', 'Déposer le dossier complet avant la date limite affichée.', 'Conserver le reçu d’inscription.'],
    horaires: 'Selon le calendrier scolaire', source: 'Inspection de l’éducation', referent: 'Équipe ËLLËG Services', jours: 13,
  },
  {
    ref: 'SER-015', titre: 'Signaler une coupure d’eau ou d’électricité', domaine: 'eau_energie',
    resume: 'Numéros utiles et informations à préparer pour un signalement efficace.', guichet: 'Agences eau et électricité',
    pieces: ['Numéro de compteur ou référence client.', 'Adresse précise et repère connu.'],
    etapes: ['Noter l’heure de début de la coupure.', 'Appeler le service client avec votre référence.', 'Noter le numéro de réclamation donné.'],
    horaires: 'Service client joignable 24h/24', source: 'Agences locales', referent: 'Équipe ËLLËG Services', jours: 20,
  },
];
for (const s of services) {
  await q(
    `INSERT INTO services (reference, titre, domaine, resume, guichet, pieces, etapes, horaires, source, referent, verifie_le)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, current_date - $11::int)`,
    [s.ref, s.titre, s.domaine, s.resume, s.guichet, JSON.stringify(s.pieces), JSON.stringify(s.etapes), s.horaires, s.source, s.referent, s.jours],
  );
}

// ---------- Opportunités (dates relatives pour rester actives) ----------
const opps = [
  ['stage', 'Apprenti électricien solaire (3 mois)', 'jeunes', 'Escale', 'Atelier Keur Solaire recherche deux jeunes motivés pour l’installation et la maintenance de kits photovoltaïques domestiques.', 'Atelier Keur Solaire', 'Niveau BFEM ou formation technique.', 'Atelier Keur Solaire, Escale · se présenter du lundi au vendredi', 4, null],
  ['appel', 'Micro-subventions Initiatives Vertes 2027', 'associations', null, 'Soutien aux groupements de femmes et associations de quartier portant un projet de maraîchage ou de tri des déchets.', 'Programme Régional Cayor', 'Dossier simplifié en français.', 'Bureau du programme, Centre · dépôt du dossier sur place', 32, null],
  ['emploi', 'Gestionnaire de point multiservices', 'artisans', 'Médina', 'Accueil clientèle, suivi de caisse quotidien et opérations de transfert mobile dans le quartier Médina.', 'Établissements Diop & Fils', 'Temps plein.', 'Établissements Diop & Fils, Médina', 8, null],
  ['evenement', 'Forum des métiers de l’artisanat local', 'tous', 'Centre', 'Rencontres directes entre maîtres artisans, jeunes en recherche d’apprentissage et structures d’accompagnement.', 'Chambre des Métiers', 'Entrée libre de 9h à 17h.', 'Chambre des Métiers, Centre', null, 6],
];
for (const [type, titre, pub, quartier, description, organisation, conditions, contact, limite, evt] of opps) {
  await q(
    `INSERT INTO opportunities (type, titre, public, quartier_id, description, organisation, conditions, contact, date_limite, date_evenement, verifie_le)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8, current_date + $9::int, current_date + $10::int, current_date - 2)`,
    [type, titre, pub, quartier ? qid[quartier] : null, description, organisation, conditions, contact, limite, evt],
  );
}

// ---------- Relais de quartier ----------
const relais = [
  ['Relais Médina', 'Médina', 'Maison des jeunes de Médina', 'Lundi, mercredi et samedi · 9h – 13h', 'Aide au dépôt d’idées, lecture assistée, initiation au smartphone'],
  ['Relais Escale', 'Escale', 'Espace jeunes de l’Escale', 'Mardi et jeudi · 15h – 18h', 'Accompagnement CV et candidatures, accès à un ordinateur'],
  ['Relais Keur Khaly', 'Keur Khaly', 'Local associatif près du poste de santé', 'Samedi · 9h – 12h', 'Recueil des besoins du quartier, information sur les services'],
];
for (const [nom, quartier, adresse, horaires, svc] of relais) {
  await q('INSERT INTO relais (nom, quartier_id, adresse, horaires, services) VALUES ($1,$2,$3,$4,$5)', [nom, qid[quartier], adresse, horaires, svc]);
}

await q('COMMIT');
await db.end();
console.log('Données de départ ajoutées.');
console.log('');
console.log('Compte administrateur de démonstration :');
console.log('  e-mail       : admin@elleg.local');
console.log(`  mot de passe : ${password}`);
console.log('Notez-le maintenant : il ne sera plus affiché. Pour le changer :');
console.log('  npm run admin:create -- admin@elleg.local "Administrateur ËLLËG" NouveauMotDePasse admin');
