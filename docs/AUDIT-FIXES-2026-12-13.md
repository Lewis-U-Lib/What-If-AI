# What If AI and The Register · December 13, 2026

This review covers 1,137 ideas and 646 works. Existing idea identifiers, saved-list keys and source quotations stay in place. The notes below supersede older descriptions of the affected behavior.

## Asking for help · A01, A08

The Ask Us dialog offers the [Library FAQs](https://lewisu.libanswers.com/) and Library chat in separate tabs. The embedded offline chat could trap keyboard focus. It also contained an unnamed link and a broken FAQ destination. The Library site now keeps keyboard navigation in its own dialog and supplies a working FAQ link directly. Corrections inside the hosted chat still require the service owner.

## Saved work · A04, A07, A09, A11, A12

Saved-list printouts, Word documents and JSON backups omit trial plans by default. Each format has an independent, one-use choice to include the answers. Printing a worksheet itself still prints that plan. To move the answers to another browser, include them in the backup and keep every part private.

The download checks the encoded byte length and splits a large backup between ideas. Each part is independently restorable. If storage rejects plan answers, the reader sees what was saved and can retry from the same file. A clear event from another tab invalidates the open list and its draft. The comparison table identifies alternative participation, including who supplies prepared material.

## Sources and reuse · A02, A03, A13, A14

- Each of the 21 policy examples links to its dated excerpt, full text and terms at a fixed revision. A secondary link leads to the row verified on December 13. Spreadsheet rows can move again. Run **python3 tools/check_policy_links.py --live** to compare the course, text, contributor, rights and institution with the archived record. For an offline review, pass a full CSV export of the Policies tab in place of --live.
- The [ACRL standards page](https://www.ala.org/acrl/standards) identifies the [Framework](https://www.ala.org/acrl/standards/ilframework) as an exception to the general terms. The Framework states CC BY-NC-SA 4.0. All 15 ideas link to it unchanged. The second linked source on WIA-S-LIB-C-19, [SIFT](https://hapgood.us/2019/06/19/sift-the-four-moves/), has its own open terms. These records qualify for the open-source filter. The license on each activity remains separate.
- The 104 earlier Library ideas link to their title lines in a [fixed edition of the Faculty AI Evaluation Tool](https://github.com/Lewis-U-Lib/Faculty-AI-Evaluation-Tool/blob/bc09e67d08a9becb556d2a597875355a838f8025/data/rules.json). Match the title in the [lineage file](research/lineage-2026-12-01.json) before changing a line number. The project citation remains available.
- Nineteen catalog years now follow the cited editions. Notes on CSR-0369, CSR-0385 and CSR-0416 distinguish publication, adoption or revision dates. The release check compares each recorded year with its citation. Blank year fields for undated works display as n.d.

## Activity text and guidance · A05, A06, A10, A15, A17–A19, A21–A23

The division of work now follows who operates AI. Examining a specimen, writing rules or using ordinary software does not imply a live AI step. WIA-S-CRO-A-07 marks sign-in and cost as unknown. The guide distinguishes passage retrieval from displaying a citation and asks readers to verify cited passages.

[Glitch ended project hosting](https://blog.glitch.com/post/changes-are-coming-to-glitch) on July 8, 2025. CAN-B-PROC-05 keeps the original credit and provides a Library-written starter for the [Tracery editor](https://tracery.io/editor/) or a paper exercise. Signed-out testing produced “The kettle vanishes.” Save the grammar locally if you use the editor.

Seven summaries identify [Bard as the earlier name for Gemini](https://blog.google/products-and-platforms/products/gemini/bard-gemini-advanced-app/). CAN-W-gapwork-009 labels the quoted participant instruction. WIA-S-LIB-C-01 lists the frame, database list and public prices. The About dialog and footer describe AI assistance in plain language and retain the human review statement.

Four research activities distinguish suggested forms from the [PRISMA reporting checklist](https://pmc.ncbi.nlm.nih.gov/articles/PMC8005924/). Three Library activities distinguish proposed checks and questions from ACRL's own text. These targeted edits do not imply a fresh full-text review of every source.

## Verification · A16, A20

The site check includes the early-question tests. The matching notes reflect all 8,825 supported combinations and the 50 records for which instructor preparation needs a separate access check. Run **npm test** with the project's browser prerequisites. The December 13 renderer test also runs independently after a build with **node tests/audit-fixes-2026-12-13.test.js**.
