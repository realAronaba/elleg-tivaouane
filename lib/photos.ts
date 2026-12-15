import 'server-only';
import { ANNUAIRE_PHOTO_OCTETS_MAX, ANNUAIRE_PHOTOS_MAX } from './constants';

export type Photo = { type_mime: 'image/jpeg' | 'image/png' | 'image/webp'; contenu: Buffer };

// Le type est déduit des premiers octets du fichier, jamais de son nom ni du type annoncé par le navigateur.
function typeReel(b: Buffer): Photo['type_mime'] | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** Lit les photos envoyées dans un champ de formulaire. Renvoie un message d'erreur si l'une d'elles est refusée. */
export async function lirePhotos(fd: FormData, champ = 'photos', deja = 0): Promise<{ photos: Photo[]; erreur?: string }> {
  const fichiers = fd.getAll(champ).filter((f): f is File => typeof f === 'object' && f !== null && 'arrayBuffer' in f && f.size > 0);
  if (fichiers.length + deja > ANNUAIRE_PHOTOS_MAX) return { photos: [], erreur: `${ANNUAIRE_PHOTOS_MAX} photos maximum par fiche.` };
  const photos: Photo[] = [];
  for (const f of fichiers) {
    if (f.size > ANNUAIRE_PHOTO_OCTETS_MAX) return { photos: [], erreur: `La photo « ${f.name} » dépasse 2 Mo.` };
    const contenu = Buffer.from(await f.arrayBuffer());
    const type_mime = typeReel(contenu);
    if (!type_mime) return { photos: [], erreur: `« ${f.name} » n’est pas une photo JPEG, PNG ou WebP.` };
    photos.push({ type_mime, contenu });
  }
  return { photos };
}
