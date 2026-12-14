---
name: "ËLLËG Tivaouane 2035+ — Design System"
description: "Système de design civique, chaleureux et accessible pour la plateforme participative et de services ËLLËG à Tivaouane."
---

## Overview

**ËLLËG Tivaouane 2035+** (« Une ville qui écoute. Des talents qui grandissent. Des idées qui deviennent des actions. ») incarne une plateforme citoyenne de proximité, fiable et lisible dès la première visite, même sans compte et sur connexion mobile modeste.

L'identité visuelle associe la sobriété d'un **style éditorial moderne** à la chaleur d'un ancrage local sénégalais : un fond craie doux et lumineux, un sarcelle profond qui inspire la confiance institutionnelle sans froideur administrative, et un safran chaleureux pour signaler l'initiative, l'apprentissage et l'élan collectif.

## Colors

La palette repose sur le **sarcelle profond** (`primary` / `primary-container`) pour les actions structurantes et la navigation, le **safran** (`secondary` / `secondary-container`) pour les appels à l'action et les temps forts citoyens, et des surfaces craie très lisibles. Les couleurs sémantiques (`success`, `warning`, `info`) sont réservées aux statuts de modération, d'échéance et de vérification.

```yaml
colors:
  success: "#166534"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#92400E"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  info: "#075985"
  on-info: "#FFFFFF"
  info-container: "#E0F2FE"
  on-info-container: "#0C4A6E"
  light:
    primary: "#004352"
    on-primary: "#FFFFFF"
    primary-container: "#0F5C6E"
    on-primary-container: "#FFFFFF"
    secondary: "#8C5000"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFDCBF"
    on-secondary-container: "#4A2800"
    tertiary: "#5C3305"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDCC1"
    on-tertiary-container: "#2E1500"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8F4"
    on-background: "#191C1D"
    surface: "#FAF8F4"
    surface-dim: "#DFDCD4"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3EFE8"
    surface-container: "#EAE5DC"
    surface-container-high: "#E0DAD0"
    surface-container-highest: "#D6CFC3"
    on-surface: "#191C1D"
    surface-variant: "#E3DDD3"
    on-surface-variant: "#40484B"
    outline: "#6C7478"
    outline-variant: "#C7C1B7"
    inverse-surface: "#2E3132"
    inverse-on-surface: "#EFF1F2"
    inverse-primary: "#90D0E5"
  dark:
    primary: "#90D0E5"
    on-primary: "#003642"
    primary-container: "#0F5C6E"
    on-primary-container: "#FFFFFF"
    secondary: "#FFB873"
    on-secondary: "#4A2800"
    secondary-container: "#6A3B00"
    on-secondary-container: "#FFDCBF"
    tertiary: "#FAB981"
    on-tertiary: "#4C2700"
    tertiary-container: "#683C0F"
    on-tertiary-container: "#FFDCC1"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111415"
    on-background: "#E1E3E4"
    surface: "#111415"
    surface-dim: "#111415"
    surface-bright: "#363A3B"
    surface-container-lowest: "#0B0F10"
    surface-container-low: "#191C1D"
    surface-container: "#1D2021"
    surface-container-high: "#272A2C"
    surface-container-highest: "#323536"
    on-surface: "#E1E3E4"
    surface-variant: "#40484B"
    on-surface-variant: "#BFC8CC"
    outline: "#899296"
    outline-variant: "#40484B"
    inverse-surface: "#E1E3E4"
    inverse-on-surface: "#2E3132"
    inverse-primary: "#206679"
```

## Typography

La hiérarchie typographique combine **Bricolage Grotesque** pour les titres expressifs et accueillants, **DM Sans** pour une lecture fluide des fiches et parcours, et **IBM Plex Mono** pour les dates de vérification, compteurs et identifiants de dossiers.

```yaml
typography:
  display-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 52px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.25px
  display-md-mobile:
    fontFamily: "Bricolage Grotesque"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "IBM Plex Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

La mise en page desktop s'appuie sur une grille centrée de **1280px maximum** avec des marges latérales de `24px` (ou `32px` sur grand écran) et une échelle stricte basée sur `8px`. Les grilles de cartes utilisent `gap-lg` (`24px`) et les espacements internes des cartes `gutter-lg` (`24px`) ou `gutter-md` (`16px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

La hiérarchie visuelle privilégie des **couches tonales nettes** (`surface` → `surface-container-low` → `surface-container-lowest`) associées à des **bordures discrètes de 1px** (`outline-variant`). Les cartes interactives utilisent une ombre ambiante très légère au survol, sans jamais recourir à des effets de flou ou de néon.

## Shapes

Les conteneurs et cartes adoptent des coins doux de `12px` (`lg`), les boutons et champs de saisie `8px` (`md`), et les badges de statut ou filtres actifs des pilules complètes (`full`).

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Les transitions restent sobres et rapides pour préserver la fluidité sur appareils modestes : retour immédiat sur les contrôles (`100ms`), ouverture de panneaux sans rebond excessif (`220ms`), et respect de `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Ton** : Direct, chaleureux, respectueux et transparent. Pas de jargon administratif ni de promesses institutionnelles non confirmées.
- **Casse** : Casse de phrase sur les titres, boutons et étiquettes (`Déposer une idée`, `Voir la fiche`).
- **Libellés d'action** : Toujours des verbes d'action précis (`Commencer la leçon`, `Signaler une erreur`, `Proposer mon aide`), jamais « OK » ou « Envoyer ».
- **Transparence** : Chaque fiche de service ou d'opportunité affiche explicitement sa source, son responsable ou contact, et sa date de vérification au format français (`7 déc. 2026`).
- **Règle absolue** : Ne jamais présenter un vote consultatif ou une fiche comme une décision officielle ou un engagement municipal.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
