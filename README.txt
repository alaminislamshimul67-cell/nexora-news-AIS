NEXORA NEWS — updated package

Changes:
- Slowed the top BREAKING ticker and the Bengali hero headlines strip.
- Both headline strips loop smoothly and pause while hovered.
- Added subtle entrance animation to news cards and a gentle hero-orbit pulse.
- Added responsive styling, reduced-motion accessibility, manifest, and service worker files referenced by the page.

Run:
- Upload the contents of this ZIP to the same static hosting location.
- Keep index.html, app.js, headlines.js, style.css, news.json, manifest.json, and sw.js in the same root folder.
- fetch_news.py and .github/workflows/update-news.yml are included for GitHub Actions news updates.
- Push to GitHub Pages or your existing static host; browser APIs need HTTPS for service worker/push features.
