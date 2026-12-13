# Architecture: What If AI & The Register

Both tools read the same public collection. GitHub Actions builds and tests the site, then deploys a successful `main` build to [GitHub Pages](https://lewis-u-lib.github.io/What-If-AI/).

## Data and build

1. `tools/check_release.py` verifies the three public data files against `data/release.json` and contract version 2. The contract includes source relationships, synthesis and remix fields, AI operators, and source-access labels.
2. `tools/ai_type_guide.py` combines the guide in `content/ai-type-guide.json` with the collection's related-idea keys and counts. The guide's 43 references are separate from the collection's 646 sources.
3. `tools/license_scope.py` clarifies 244 entry license notes using pinned inputs, outputs, and exact replacement counts. Each entry retains its own rights.
4. `tools/build.py` combines templates and partials, fingerprints data and assets, and writes `_site/`. While bundling the CSS it calls `tools/palette.py`, which puts every color behind a custom property with a steel-blue twin (crimsons only) and a light-palette twin (every color); `src/js/theme.js` and the help menu's three palette tiles choose among them. Identical inputs produce identical output, including `version.json`.

`data/acts.json` contains 1,137 use-case ideas plus the shared labels and filters. `data/register.json` contains source records, policy quotations, and related-idea mappings. `data/guide.json` contains links to the Library's faculty and staff guide. Collection records retain their citations, attributions, licenses, source relationships, and qualifications about evidence and classroom use.

`version.json` identifies the collection, site commit, guide revision, license scope, and public asset map. All three public data files are loaded by content-hashed filenames, so a browser cannot mix files from different releases.

## Pages and interface

`src/pages/` supplies the landing page, Finder, Register, and 404 page. `src/partials/` supplies shared footers, dialogs, and walkthroughs. CSS and JavaScript bundles are listed in `site.json`.

- `src/js/boot.js` loads each page's manifest, data, and scripts, with visible loading and failure states.
- What If AI starts from an early index. `tools/build.py` writes `data/acts-index.<hash>.json` from the collection: every section of `acts.json`, with each record cut down to the fields the matching rules and the saved list read (`INDEX_FIELDS`). The page lists `"early": ["acts"]` in `site.json`, so `boot.js` fetches the index, runs the scripts, and marks the page `html[data-interactive]`; the questions are usable at that point. The whole collection is requested after the index, at low priority. When it arrives, each full record is copied into the record object already in use, `SITE.collectionReady()` runs anything queued with `SITE.whenReady()` (results, a linked use-case idea, the saved list), and the page is marked `html[data-ready]`. The Register lists no early file and loads as before. `tests/early-questions.test.js` holds the whole file back to check each of these.
- `src/js/matching.js` implements the [matching contract](MATCHING.md).
- `src/js/shared.js` renders use-case ideas, sources, saved selections, and print output.
- `src/js/what-if-ai.js` manages the Finder questions, results, and browser history.
- `src/js/register.js` manages catalog filters, the guide, policy examples, the source catalog, and dialogs. The catalog shows twenty works to a page, searchable and sortable; `src/js/register-source-tasks.js` lists the faculty tasks that offer a second way into it, each defined by Register filters.

The tools use the same detail renderer. Stable activity and source addresses support direct links. Unknown or incomplete addresses show a message and leave navigation available. Dialogs preserve keyboard focus and page position. Saved selections use local browser storage.

Fonts are self-hosted with their OFL notices. Each page includes a Content Security Policy, with explicit allowances for configured analytics. Ask Us links to the Library FAQs and chat in new tabs. The security policy blocks embedded frames so a third-party widget cannot trap focus inside the dialog. The build fingerprints fonts and images and checks references to those files.

## Validation

`npm test` runs release and collection checks, citation and license safeguards, matching rules, source and count consistency, browser paths, page behavior, dialog tests, feedback, accessibility, and contrast. Tests cover the existing matching regression grid, all public records' reachable Finder paths, source backlinks, no-student-tool filters, and licensed content in screen and print views.

The deployment workflow runs the same suites before uploading the site. Pull requests run the tests without deploying.
