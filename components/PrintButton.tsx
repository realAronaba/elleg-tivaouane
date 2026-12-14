'use client';

export function PrintButton({ label = 'Imprimer ou enregistrer en PDF' }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn-outline">
      <span className="material-symbols-outlined" aria-hidden="true">print</span>
      {label}
    </button>
  );
}
