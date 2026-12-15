// Libellés partagés entre les pages publiques et le back-office.

export const IDEA_STATUTS = {
  deposee: { label: 'Déposée', badge: 'neutral' },
  en_discussion: { label: 'En discussion', badge: 'info' },
  a_l_etude: { label: 'À l’étude', badge: 'warning' },
  retenue: { label: 'Retenue', badge: 'success' },
  a_reformuler: { label: 'À reformuler', badge: 'warning' },
  non_retenue: { label: 'Non retenue', badge: 'error' },
} as const;
export type IdeaStatut = keyof typeof IDEA_STATUTS;

export const IDEA_THEMES = ['Cadre de vie', 'Mobilité', 'Jeunesse', 'Environnement', 'Voirie', 'Santé', 'Éducation', 'Économie locale', 'Culture & patrimoine', 'Numérique'];

// Grille multicritère publique (section 9.2 du cahier des charges), notée de 0 à 3.
export const CRITERES = [
  { key: 'utilite', label: 'Utilité locale avérée pour Tivaouane' },
  { key: 'inclusion', label: 'Caractère inclusif' },
  { key: 'faisabilite', label: 'Faisabilité technique et opérationnelle' },
  { key: 'porteur', label: 'Engagement d’un porteur ou d’un noyau d’équipe' },
  { key: 'moyens', label: 'Proportionnalité des moyens requis' },
  { key: 'risques', label: 'Maîtrise des risques' },
  { key: 'complementarite', label: 'Complémentarité sans doublon avec l’existant' },
  { key: 'mesure', label: 'Capacité à mesurer les résultats' },
] as const;

export const REFLECTION_THEMES = {
  cadre_de_vie: 'Cadre de vie & ombre',
  eau_environnement: 'Eau & environnement',
  mobilite: 'Mobilité douce',
  jeunesse_emploi: 'Jeunesse & emploi',
  economie_locale: 'Économie locale',
  patrimoine: 'Patrimoine',
} as const;
export const REFLECTION_THEME_COURT: Record<string, string> = {
  cadre_de_vie: 'Cadre de vie',
  eau_environnement: 'Eau & environnement',
  mobilite: 'Mobilité douce',
  jeunesse_emploi: 'Jeunesse & emploi',
  economie_locale: 'Économie locale',
  patrimoine: 'Patrimoine',
};
export const REFLECTION_STATUTS = {
  en_debat: { label: 'En débat', badge: 'info' },
  synthese_prete: { label: 'Synthèse prête', badge: 'success' },
  restituee: { label: 'Restituée', badge: 'neutral' },
} as const;

export const SUJETS = {
  numerique: 'Numérique',
  employabilite: 'Employabilité & CV',
  entrepreneuriat: 'Entrepreneuriat',
  citoyennete: 'Leadership citoyen',
  environnement: 'Transition environnementale',
  patrimoine: 'Patrimoine & langues',
} as const;
export const SUJET_COURT: Record<string, string> = {
  numerique: 'Numérique',
  employabilite: 'Employabilité',
  entrepreneuriat: 'Entrepreneuriat',
  citoyennete: 'Citoyenneté',
  environnement: 'Environnement',
  patrimoine: 'Patrimoine',
};
export const MODALITES = { presentiel: 'Présentiel', distanciel: 'Distanciel', hybride: 'Hybride' } as const;

export const DOMAINES = {
  etat_civil: 'État civil',
  sante: 'Santé',
  education: 'Éducation',
  eau_energie: 'Eau & Énergie',
  social: 'Social',
} as const;

export const OPP_TYPES = {
  stage: { label: 'Stage', pluriel: 'Stages' },
  emploi: { label: 'Emploi', pluriel: 'Emplois' },
  appel: { label: 'Appel à projets', pluriel: 'Appels à projets' },
  evenement: { label: 'Événement', pluriel: 'Événements' },
} as const;
export const OPP_PUBLICS = {
  jeunes: 'Jeunes & diplômés',
  artisans: 'Artisans & commerçants',
  associations: 'Associations',
  tous: 'Tous publics',
} as const;
export const OPP_PUBLIC_COURT: Record<string, string> = { jeunes: 'Jeunes', artisans: 'Commerce', associations: 'Associations', tous: 'Tous publics' };

export const ROLES = {
  admin: 'Administrateur',
  moderateur: 'Modérateur',
  animateur: 'Équipe d’animation',
  pedagogique: 'Responsable pédagogique',
  referent: 'Référent thématique',
} as const;
export type Role = keyof typeof ROLES;

export const REPORT_MOTIFS = {
  erreur: 'Information inexacte ou périmée',
  abus: 'Propos abusif ou irrespectueux',
  donnees: 'Donnée personnelle publiée',
  doublon: 'Doublon',
  fermee: 'Activité fermée ou introuvable',
  fraude: 'Arnaque ou pratique trompeuse',
  autre: 'Autre',
} as const;
export const REPORT_CIBLES: Record<string, string> = {
  idea: 'Idée citoyenne',
  reflection: 'Réflexion',
  comment: 'Commentaire',
  service: 'Fiche service',
  opportunity: 'Annonce',
  formation: 'Formation',
  pro: 'Fiche annuaire',
};

// ---------- Annuaire des artisans, commerçants et prestataires ----------
export const ANNUAIRE_CATEGORIES = {
  artisanat: 'Artisanat',
  couture: 'Couture & mode',
  alimentation: 'Alimentation & produits locaux',
  restauration: 'Restauration',
  commerce: 'Commerce & boutique',
  reparation: 'Réparation & dépannage',
  batiment: 'Bâtiment & travaux',
  beaute: 'Beauté & bien-être',
  transport: 'Transport & livraison',
  numerique: 'Numérique & services',
  autre: 'Autre activité',
} as const;
export type AnnuaireCategorie = keyof typeof ANNUAIRE_CATEGORIES;

export const ANNUAIRE_PHOTOS_MAX = 3;
export const ANNUAIRE_PHOTO_OCTETS_MAX = 2 * 1024 * 1024;
