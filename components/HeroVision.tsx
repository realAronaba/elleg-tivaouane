'use client';

import { useEffect, useRef } from 'react';

/**
 * Bandeau plein écran de la page d'accueil : la grande mosquée de Tivaouane imaginée demain.
 * Effet 3D en CSS pur (aucune bibliothèque) : zoom lent, inclinaison qui suit la souris
 * ou l'inclinaison du téléphone, parallaxe au défilement et reflet de lumière.
 * Tout mouvement est coupé si l'utilisateur a demandé à réduire les animations.
 */
export function HeroVision() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cible = { x: 0, y: 0 };
    const courant = { x: 0, y: 0 };
    let defile = 0;
    let raf = 0;

    const boucle = () => {
      courant.x += (cible.x - courant.x) * 0.06;
      courant.y += (cible.y - courant.y) * 0.06;
      el.style.setProperty('--rx', `${(-courant.y * 5).toFixed(3)}deg`);
      el.style.setProperty('--ry', `${(courant.x * 7).toFixed(3)}deg`);
      el.style.setProperty('--mx', `${(courant.x * 50 + 50).toFixed(2)}%`);
      el.style.setProperty('--my', `${(courant.y * 50 + 50).toFixed(2)}%`);
      el.style.setProperty('--scroll', defile.toFixed(4));
      raf = requestAnimationFrame(boucle);
    };

    const souris = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      cible = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
    };
    const quitte = () => { cible = { x: 0, y: 0 }; };
    const orientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      cible = { x: Math.max(-1, Math.min(1, e.gamma / 30)), y: Math.max(-1, Math.min(1, (e.beta - 45) / 30)) };
    };
    const scroll = () => {
      const h = el.offsetHeight || 1;
      defile = Math.max(0, Math.min(1, window.scrollY / h));
    };

    el.addEventListener('pointermove', souris);
    el.addEventListener('pointerleave', quitte);
    window.addEventListener('deviceorientation', orientation);
    window.addEventListener('scroll', scroll, { passive: true });
    scroll();
    raf = requestAnimationFrame(boucle);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', souris);
      el.removeEventListener('pointerleave', quitte);
      window.removeEventListener('deviceorientation', orientation);
      window.removeEventListener('scroll', scroll);
    };
  }, []);

  return (
    <section ref={ref} className="hero-vision" aria-labelledby="hero-vision-titre">
      <div className="hero-vision__scene" aria-hidden="true">
        <div className="hero-vision__plan">
          <picture>
            <source srcSet="/images/vision-mosquee.webp" type="image/webp" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/vision-mosquee.jpg" alt="" width={1920} height={1072} fetchPriority="high" decoding="async" className="hero-vision__image" />
          </picture>
          <div className="hero-vision__reflet" />
        </div>
        <div className="hero-vision__grille" />
        <div className="hero-vision__voile" />
      </div>

      <div className="hero-vision__contenu">
        <span className="hero-vision__badge">Vision · Tivaouane demain</span>
        <p id="hero-vision-titre" className="font-display text-display-lg-mobile md:text-display-lg text-balance max-w-4xl">
          La ville que nous imaginons, nous la construisons ensemble.
        </p>
        <p className="font-body text-body-lg max-w-2xl text-pretty opacity-90">
          Une cité spirituelle, verte et connectée. ËLLËG est la plateforme qui relie les habitants, les talents et les idées pour y arriver.
        </p>
        <a href="#plateforme" className="hero-vision__suite">
          Découvrir la plateforme
          <span aria-hidden="true" className="material-symbols-outlined">south</span>
        </a>
      </div>
      <p className="sr-only">Illustration : la grande mosquée de Tivaouane imaginée dans le futur, dômes dorés et minarets blancs au milieu d’une ville arborée, au coucher du soleil.</p>
    </section>
  );
}
