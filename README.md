# golamrabbany.com

Personal site of Golam Rabbany, Cloud Security Engineer.

Plain HTML, CSS and JavaScript with no framework and no build step. Pushing to `main` publishes the site to GitHub Pages through `.github/workflows/deploy.yml`.

- `index.html`, `styles.css`, `main.js`: the homepage
- `assets/`: photos, badges, logos and skill icons
- `gr/`, `20minseccheck-gr/`, `featured/`: link pages and images shared elsewhere
- `blog/`: forwards to the Substack

To preview locally: `python3 -m http.server 4321`, then open http://localhost:4321.

The previous Astro version of the site is kept on the `archive` branch.
