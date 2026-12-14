# Vidéo démo (Remotion)

```bash
npm install
npm run dev      # aperçu dans le navigateur
npm run render   # crée out/pub.mp4
```

Tout est dans `src/Pub.tsx` : textes, couleurs (en haut du fichier), scènes.
Pour mettre tes vraies affiches : place les images dans `public/` et remplace `<Poster .../>` par `<Img src={staticFile('mon-affiche.jpg')} />`.
