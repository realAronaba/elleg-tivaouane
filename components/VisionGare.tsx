'use client';

import { useEffect, useRef } from 'react';

/**
 * Vidéo 3D de la gare de Tivaouane en 2035 (section slogan de l'accueil).
 * Elle ne joue que si l'utilisateur accepte les animations, et se met en pause hors de l'écran ;
 * sinon l'affiche (image fixe) reste visible.
 */
export function VisionGare({ className }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const visible = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.25 });
    visible.observe(video);
    return () => visible.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      poster="/images/gare-tivaouane-3d.jpg"
      width={960}
      height={720}
      muted
      loop
      playsInline
      preload="metadata"
      aria-label="Animation 3D : un TER aux couleurs du Sénégal s’arrête devant la gare de Tivaouane rénovée, puis la caméra s’élève au-dessus de la ville et de la grande mosquée"
    >
      <source src="/videos/gare-tivaouane-480.mp4" type="video/mp4" media="(max-width: 767px)" />
      <source src="/videos/gare-tivaouane-720.mp4" type="video/mp4" />
    </video>
  );
}
