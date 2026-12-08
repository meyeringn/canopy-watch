# CanopyWatch

Single-file static site (`index.html`, GitHub Pages from `main`). Tree canopy, heat, and disability equity across 36 Philadelphia neighborhoods. No build step, no libraries, no backend.

## Check your work
- Run `node --test tests/*.test.js` after every change (no installs; GitHub Actions runs it too). It checks the neighborhood data, keeps both score formulas between 0 and 100, and checks that the weights match `data/methodology.md`.
- Serve with `python3 -m http.server 8000`, open http://localhost:8000, and check the console for errors (including "Refused to load", which means the CSP blocked something).
- Look at 375px and 1280px widths before calling UI work done.

## Data honesty
- The neighborhood figures in the `neighborhoods` array are approximate estimates, and the page and README say so. Keep that label until they are rebuilt from the sources in the README.
- Equity and heat-risk scores are calculated by `equityScore()` and `heatRiskScore()` from `data/methodology.md`. Never type a score by hand. If you change a formula, update `data/methodology.md` and the README methodology note in the same change.

## Rules
- Use identity-first language: "Disabled people", "Disabled residents". Never "people with disabilities", except in official names such as the Mayor's Commission on People with Disabilities.
- WCAG 2.1 AA: body text contrast of at least 4.5:1, visible focus, and never color alone to carry meaning. Update "Known issues" in `ACCESSIBILITY.md` when you find or fix a barrier.
- Adding an outside host (font, script, API) means updating the Content-Security-Policy meta tag at the top of `index.html`, or the browser will silently block it.
- Analytics: GoatCounter only, page path only. No other trackers, CDNs, or frameworks without asking.
- Keep the current look: reuse the existing colors and fonts in `<style>`.

## Workflow
- Make small, targeted edits. Don't regenerate the whole file; that silently undoes earlier fixes.
- Update "Data last verified" in the README and page when you re-check data.
