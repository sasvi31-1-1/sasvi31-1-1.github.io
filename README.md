# Flint Interactive — sito dello studio

React + Vite + TypeScript + Tailwind, con GSAP/ScrollTrigger, Framer Motion e Lenis.

## Sviluppo
```bash
npm install
npm run dev      # anteprima locale
npm run build    # build di produzione in /dist
```

## Contenuti
Tutto ciò che cambia (studio, social, giochi, team, testi) è in **`src/data/studioConfig.ts`**.

## Pubblicazione
Ogni push su `main` esegue `.github/workflows/deploy.yml` e pubblica su GitHub Pages.
Impostazione da fare una sola volta: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
