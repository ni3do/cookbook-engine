# Cookbook engine

Shared Astro app for Kyburz, Wachter and Rüdy Table. Recipes live in the edition repositories. CI packs exactly one edition’s `edition.json`, recipe Markdown and matching images into a disposable engine checkout. The resulting container serves one edition. Its database is a separate volume on Jarvis.

Keep presentation and recipe schema changes here. Edition builds pin an exact engine commit. Build with Node 22 using `npm ci && npm run build`. Deployment ownership stays in `ni3do/k-lab`.
