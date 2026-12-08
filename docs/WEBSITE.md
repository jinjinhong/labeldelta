# Public project page

Public URL: https://jinjinhong.github.io/labeldelta/

The page introduces the annotation rework scenario, provides an automatically loaded synthetic example, links to the current offline HTML, and collects voluntary feedback through GitHub issue forms. It has no checkout, subscription, tracking scripts or dataset service.

## Source and build

- `website/`: static HTML, CSS, bilingual copy and optional animation control.
- `scripts/build-site.cjs`: rebuilds the standalone app and writes an explicit asset list to ignored `_site/`.
- `src/app.js`: `?lang=zh` / `?lang=en` select the entry language. An initial `#demo` loads synthetic data and opens the comparison. Later hash changes do not replace the current workspace.
- `.github/workflows/pages.yml`: checks core behavior, builds `_site/`, then deploys the artifact through GitHub Pages. The deployment does not publish the repository root or local artifacts.

```bash
npm run build:site
npm run test:site
python3 -m http.server 4173 --directory _site --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/`. The browser test starts and closes its own temporary loopback server and uses the existing Playwright development dependency. It checks real HTTP navigation and exports, language switching, mobile overflow, local file imports without uploads, and an offline open of the downloaded build. `LABELDELTA_BROWSER` can override the default `/usr/bin/google-chrome` executable.

GitHub Pages must have its publishing source set to **GitHub Actions**. A manual workflow dispatch can redeploy without a source change. The page's `build-revision` meta tag identifies the source commit. Existing `v0.1.0` assets and tag are preserved; the current-main HTML download is intentionally separate from that versioned release.

## First trial experiment

Suggested effort budget: two weeks, at most ten hours including preparation, outreach and fixes. This is a planning limit, not a demand forecast.

The first target user is an engineer who actually needs to compare a revised COCO or YOLO detection annotation batch. Seek five completed real-data trials and two repeat uses as a small initial decision signal, not a statistically validated market threshold. Do not count the maintainer's tests, demo opens, stars or raw asset downloads as completed user trials.

Record only what each user volunteers: the original task, prior workflow, completion or blocker, a useful finding, and whether they actually reused the tool. The issue form provides these prompts without collecting datasets. Public feedback requires a GitHub account; it will miss people unwilling to post, so absent issues do not establish absent usage.

If people cannot be reached, test the positioning and channel. If imports block a trial, fix the blocker. If trials work but users have no reason to return, reconsider the frequency and value of the task. Repeated requests for batch checks, saved rules or training-pipeline integration can justify a separate feature experiment. No paid demand or external trial is claimed by this release.
