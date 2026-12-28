'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './ui';

/**
 * Ouverture de l'accueil : survol 3D de la grande mosquée de Tivaouane, en plein écran, avec le slogan.
 * La vidéo démarre muette. Elle se met en pause hors de l'écran, et ne démarre pas toute seule si
 * l'utilisateur réduit les animations ou économise ses données : l'affiche reste alors visible et le
 * bouton Lecture permet de la lancer.
 */
export function HeroVision() {
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const voulue = useRef(false); // l'utilisateur (ou le démarrage automatique) veut-il que la vidéo joue ?
  const [joue, setJoue] = useState(false);
  const [son, setSon] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const video = videoRef.current;
    if (!el || !video) return;

    const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const economie = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    voulue.current = !reduit && !economie;

    const visible = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && voulue.current) video.play().catch(() => {});
      else video.pause();
    });
    visible.observe(el);

    // Parallaxe au défilement : la vidéo descend moins vite que la page.
    const scroll = () => el.style.setProperty('--scroll', Math.min(1, window.scrollY / (el.offsetHeight || 1)).toFixed(3));
    if (!reduit) {
      scroll();
      window.addEventListener('scroll', scroll, { passive: true });
    }
    return () => {
      visible.disconnect();
      window.removeEventListener('scroll', scroll);
    };
  }, []);

  const basculerLecture = () => {
    const video = videoRef.current;
    if (!video) return;
    voulue.current = video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  const basculerSon = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = son;
    setSon(!son);
    if (!son && video.paused) {
      voulue.current = true;
      video.play().catch(() => {});
    }
  };

  return (
    <section ref={ref} className="hero-vision" aria-labelledby="hero-vision-titre">
      <video
        ref={videoRef}
        className="hero-vision__video"
        poster="/images/mosquee-survol.jpg"
        width={1280}
        height={720}
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setJoue(true)}
        onPause={() => setJoue(false)}
      >
        <source src="/videos/mosquee-survol-480.mp4" type="video/mp4" media="(max-width: 767px)" />
        <source src="/videos/mosquee-survol-720.mp4" type="video/mp4" />
      </video>
      <div className="hero-vision__voile" aria-hidden="true" />

      <div className="hero-vision__contenu">
        <h1 id="hero-vision-titre" className="hero-vision__titre font-display text-geant">
          <span><span>Ensemble,</span></span>{' '}
          <span><span>construisons</span></span>{' '}
          <span><span>notre ville</span></span>
        </h1>
        <div className="hero-vision__bas">
          <p className="font-body text-body-xl max-w-xl text-pretty">
            Une ville qui écoute, des talents qui grandissent et des idées qui deviennent des actions.
          </p>
          <div className="flex flex-wrap gap-gutter-md">
            <Link href="/citoyen/deposer" className="btn-grand bg-pilier-citoyen text-pilier-encre">Déposer une idée</Link>
            <a href="#plateforme" className="btn-grand hero-vision__verre">Trouver un service</a>
          </div>
        </div>
      </div>

      <div className="hero-vision__commandes">
        <button type="button" onClick={basculerLecture} aria-label={joue ? 'Mettre la vidéo en pause' : 'Lire la vidéo'} className="hero-vision__verre">
          <Icon name={joue ? 'pause' : 'play_arrow'} />
        </button>
        <button type="button" onClick={basculerSon} aria-label={son ? 'Couper le son de la vidéo' : 'Activer le son de la vidéo'} className="hero-vision__verre">
          <Icon name={son ? 'volume_up' : 'volume_off'} />
        </button>
      </div>
      <p className="sr-only">
        Vidéo : survol en 3D de la grande mosquée de Tivaouane imaginée demain, avec ses dômes dorés et verts, ses trois minarets blancs et son esplanade, entourée de quartiers arborés aux toits solaires.
      </p>
    </section>
  );
}
