---
name: feestfinder-ship
description: Check, commit, merge and deploy FeestFinder to production (Cloudflare, by hand from the GitHub workflow). Use only when the person asks to commit, push, merge or deploy.
---

# Shipping

Commit, push or deploy only when the person asks. A push to `main` deploys nothing. Production is two Workers on Cloudflare (`feestfinder-api` = the API with its Container, `feestfinder-web` = feestfinder.com), deployed by hand from the GitHub workflow "Cloudflare" (`.github/workflows/cloudflare.yml`); migrations run when the API boots. The Vercel projects are paused: never deploy or roll back there.

1. Checks, from `festfinder-backend/`:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run test:screens
   ```
   and `npx tsc --noEmit -p .` and `npm run lint` in `festfinder-web/`. All must pass; say so with the counts. `test:screens` includes layout, axe and the 44px touch targets on every role's screens.
2. Work on a branch; commit with the repo's author when git has none configured: `git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit` and the `Co-Authored-By` line. Update `docs/FEESTFINDER_ROADMAP.md` (and `CLAUDE.md` when a rule changes) in the same change.
3. Push the branch. When the change touches `festfinder-web` or `festfinder-frontend`, open a pull request (`gh pr create`, the body from `.github/pull_request_template.md` with the "Thiết kế" checklist ticked truthfully) and wait for its checks: `Design checklist`, and `Visual`, whose `visual-diff` artifact the person looks at before adding the label `visual-ok` (never add it yourself). Then fast-forward `main` to the branch and push `main` (fetch first: never overwrite someone else's commits). `docs/DESIGN_GOVERNANCE.md` has the gates. The push deploys nothing; step 4 does.
4. Deploy only when the person asks: GitHub Actions → "Cloudflare" → Run workflow on `main`, input `deploy` = `both`, `api` or `web` (`gh workflow run cloudflare.yml --ref main -f deploy=both`). Watch the run until it is green (`gh run watch`), then check feestfinder.com itself: a page, `/map/style.json`, `/sitemap.xml`, and what the change touched. The workflow's `production` environment holds the secrets and variables (step 6).
5. When the change touches what pages load or draw, measure production once both are deployed: `npm run lighthouse -- --base https://feestfinder.com` from `festfinder-backend/` on an idle machine (Lighthouse 13.4.1, the owner's version, its browser in `Asia/Ho_Chi_Minh` time; five fresh-profile runs per page on a phone and a computer, about 15 minutes; `--pages`, `--form`, `--runs 3` for a small release). It warms each page twice, but the first view of each `/img` copy is cold: run it a second time if pictures cost points. Report each page's median with its min–max and the points lost per metric against the last `summary.md`, never one run; a run with a warning exits 1 and keeps its trace. Before a merge, `npm run lighthouse -- --serve` measures the branch locally (its numbers compare with each other, not with production's).
6. Environment variables and secrets: the API's secrets are set with `npx wrangler secret put` (or `bulk`) in `festfinder-backend/cloudflare`; the site's only secret is `WEB_PROXY_SECRET`, the same value as the API's. The GitHub `production` environment holds `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` and the variables `MAP_TILES_URL`, `MAP_OVERVIEW_URL` and `MAP_GLYPHS_URL`. A change needs a redeploy of the Worker to apply. Secrets are entered by the person, never written to the repo.
7. To undo a bad release, roll the Worker back to an earlier version: `npx wrangler rollback` in its folder (`festfinder-web` or `festfinder-backend/cloudflare`), or Deployments in the Cloudflare dashboard.
