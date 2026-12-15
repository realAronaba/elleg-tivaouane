import { NextResponse } from 'next/server';
import { currentUser } from '@/lib/auth';
import { getPhoto } from '@/lib/data/annuaire';
import { entier } from '@/lib/valeurs';

// Sert une photo de l'annuaire. Les photos d'une fiche non publiée ne sont visibles que par l'équipe connectée.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = entier((await params).id);
  if (!Number.isInteger(id) || id <= 0) return new NextResponse(null, { status: 404 });
  const photo = await getPhoto(id);
  if (!photo) return new NextResponse(null, { status: 404 });
  const publique = photo.moderation === 'publiee';
  if (!publique && !(await currentUser())) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(photo.contenu), {
    headers: {
      'Content-Type': photo.type_mime,
      'Cache-Control': publique ? 'public, max-age=86400' : 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
