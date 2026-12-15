import { NextResponse } from 'next/server';
import { can, currentUser, audit } from '@/lib/auth';
import { query } from '@/lib/db';
import { getIndicateurs, pct } from '@/lib/data/indicateurs';

// Exports CSV (séparateur « ; » et BOM UTF-8 pour une ouverture directe dans Excel).
function csv(rows: (string | number | null | undefined)[][]) {
  const esc = (v: string | number | null | undefined) => {
    const s = v === null || v === undefined ? '' : String(v);
    // Neutralise les formules (=, +, -, @, tabulation, retour chariot) pour éviter l'injection dans un tableur (OWASP).
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[";\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  return '﻿' + rows.map((r) => r.map(esc).join(';')).join('\r\n');
}

export async function GET(_: Request, { params }: { params: Promise<{ kind: string }> }) {
  const user = await currentUser();
  const { kind } = await params;
  const date = new Date().toISOString().slice(0, 10);

  if (kind === 'inscriptions' && can(user, 'formations')) {
    const rows = await query<Record<string, string | number | null>>(`
      SELECT e.code, e.nom, e.contact, q.nom AS quartier, f.titre AS formation, cardinality(e.lecons_terminees) AS lecons_terminees,
        e.quiz_score, e.quiz_total, e.auto_eval_avant, e.auto_eval_apres,
        to_char(e.created_at, 'YYYY-MM-DD') AS inscrit_le, to_char(e.termine_le, 'YYYY-MM-DD') AS termine_le
      FROM enrollments e JOIN formations f ON f.id = e.formation_id LEFT JOIN quartiers q ON q.id = e.quartier_id ORDER BY e.created_at`);
    await audit(user!.id, 'export', 'inscriptions', { lignes: rows.length });
    const head = ['code', 'nom', 'contact', 'quartier', 'formation', 'lecons_terminees', 'quiz_score', 'quiz_total', 'auto_eval_avant', 'auto_eval_apres', 'inscrit_le', 'termine_le'];
    return new NextResponse(csv([head, ...rows.map((r) => head.map((h) => r[h]))]), {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="inscriptions-${date}.csv"` },
    });
  }

  if (kind === 'indicateurs' && can(user, 'indicateurs')) {
    const { g, quartiers, formations } = await getIndicateurs();
    const rows: (string | number | null)[][] = [
      ['indicateur', 'valeur'],
      ['Idées déposées', g.idees_total],
      ['Idées publiées', g.idees_publiees],
      ['Taux de qualification (%)', pct(g.idees_decidees, g.idees_publiees)],
      ['Décisions motivées (%)', pct(g.idees_motivees, g.idees_decidees)],
      ['Idées retenues', g.idees_retenues],
      ['Délai moyen de décision (jours)', g.delai_moyen_jours],
      ['Soutiens', g.soutiens],
      ['Commentaires publiés', g.commentaires],
      ['Réflexions publiées', g.reflexions],
      ['Synthèses restituées', g.syntheses],
      ['Inscriptions', g.inscrits],
      ['Parcours terminés', g.termines],
      ['Participants actifs uniques', g.participants],
      ['Auto-évaluation moyenne avant', g.eval_avant],
      ['Auto-évaluation moyenne après', g.eval_apres],
      ['Autonomie numérique avant (Connect)', g.connect_avant],
      ['Autonomie numérique après (Connect)', g.connect_apres],
      [],
      ['quartier', 'idées', 'retenues', 'inscrits'],
      ...quartiers.map((q) => [q.quartier, q.idees, q.retenues, q.inscrits]),
      [],
      ['formation', 'inscrits', 'terminés', 'auto-éval avant', 'auto-éval après'],
      ...formations.map((f) => [f.titre, f.inscrits, f.termines, f.avant, f.apres]),
    ];
    await audit(user!.id, 'export', 'indicateurs');
    return new NextResponse(csv(rows), {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="indicateurs-${date}.csv"` },
    });
  }

  return new NextResponse('Accès refusé', { status: user ? 403 : 401 });
}
