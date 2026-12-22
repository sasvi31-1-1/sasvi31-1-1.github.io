# NORDLINE

Website for NORDLINE, a first-person alpine ski simulator by Flint Interactive.
Live at https://sasvi31-1-1.github.io

- Text, links and socials: `src/data/studioConfig.ts` (empty links are not shown)
- Page: `src/App.tsx`, `src/Hero.tsx`
- 3D descent (three.js, fully generated): `src/scene/descent.ts`

```
npm install
npm run dev
```

Every push to `main` builds and deploys through GitHub Actions
(Settings → Pages → Source must be "GitHub Actions").
