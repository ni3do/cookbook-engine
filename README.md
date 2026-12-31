# Cookbook engine

Shared Astro app for Kyburz, Wachter and Rüdy Table. Recipes live in the edition repositories. CI packs exactly one edition’s `edition.json`, recipe Markdown and matching images into a disposable engine checkout. The resulting container serves one edition. Its database is a separate volume on Jarvis.

Keep presentation and recipe schema changes here. Edition builds pin an exact engine commit. Build with Node 22 using `npm ci && npm run build`. Deployment ownership stays in `ni3do/k-lab`.

Set `statsId` in `edition.json` to count visits with our own Umami. Leave it out or `null` to count nothing. Text typed into the recipe search is never sent. “Visit statistics” in the footer shows the notice and the opt-out. The IDs are in `apps/umami/setup.sql` in `ni3do/k-lab`.
