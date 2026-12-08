# Audit corrections, December 8, 2026

These corrections follow the audit of What If AI and The Register dated 12/8/26. Each one names the audit finding it answers.
`data/acts.json` and `data/register.json` are each a single line, so their diffs cannot be read on GitHub. This page is the
record of what changed: every field, before and after. `tests/audit-fixes-2026-12-08.test.js` checks each correction.

Nothing here changes how matching works. Counts that follow from the records were recomputed: ideas that qualify for
“My students won’t use an AI tool themselves” go from 620 to 618, and ideas using a conversational tool from 773 to 774.
The release fingerprint, the file pins in `data/release.json`, and the license-scope manifest were updated after each step.

## 1. Register citations (finding F03)

Eight Register citations named only the first author and left out volume, pages, and DOI. Each now matches the fuller citation
already on the idea cards, in the Register’s APA form. The author field and the sort key follow the citation.

| Record | Field | Before | After |
|---|---|---|---|
| CSR-0072 | Citation | Djaidja (2026). Reading with Machines: Artificial Intelligence and the Future of Literary Competence in the Classroom. Acta Educationis Generalis. | Djaidja, A., & Youcef, Z. M. E. (2026). Reading with Machines: Artificial Intelligence and the Future of Literary Competence in the Classroom. Acta Educationis Generalis, 16(2), 76–95. https://doi.org/10.2478/atd-2026-0014 |
| CSR-0074 | Citation | Ellis (2023). A New Era of Learning: Considerations for ChatGPT as a Tool to Enhance Statistics and Data Science Education. Journal of Statistics and Data Science Education. | Ellis, A. R., & Slade, E. (2023). A New Era of Learning: Considerations for ChatGPT as a Tool to Enhance Statistics and Data Science Education. Journal of Statistics and Data Science Education, 31(2), 128–133. https://doi.org/10.1080/26939169.2023.2223609 |
| CSR-0077 | Citation | Festiyed (2026). From Assistance to Autonomy: AI Integration in Structured Research-Based Learning for Higher Education. Electronic Journal of e-Learning. | Festiyed, F., Desnita, D., Natasya, Z., Fadillah, M. A., & Novitra, F. (2026). From assistance to autonomy: AI integration in structured research-based learning for higher education. Electronic Journal of e-Learning, 24(1), 109–124. https://doi.org/10.34190/ejel.24.1.4416 |
| CSR-0115 | Citation | Mellado (2026). Beyond Ease of Use: Dynamics of Technology Adoption and Cognitive Load in AI-Assisted Programming for Non-Technical Students. Behavioral Sciences. | Mellado, R., Cubillos, C., & Roncagliolo, S. (2026). Beyond ease of use: Dynamics of technology adoption and cognitive load in AI-assisted programming for non-technical students. Behavioral Sciences, 16, Article 1405. https://doi.org/10.3390/bs16081405 |
| CSR-0130 | Citation | Noroozi (2025). The value of GenAI for peer feedback provision: student perceptions and impacts. International Journal of Educational Technology in Higher Education. | Noroozi, O., Haddadian, G., Gao, X., Schunn, C., Alqassab, M., & Banihashem, S. K. (2025). The value of GenAI for peer feedback provision: Student perceptions and impacts. International Journal of Educational Technology in Higher Education, 22, Article 61. https://doi.org/10.1186/s41239-025-00558-6 |
| CSR-0180 | Citation | Wan (2024). Jack in the Black Box. Information Technology and Libraries. | Wan, S. (2024). The Jack in the Black Box: Teaching college students to use ChatGPT critically. Information Technology and Libraries, 43(3). https://doi.org/10.5860/ital.v43i3.17234 |
| CSR-0181 | Citation | Wang (2024). Active-Learning Class Activities and Shiny Applications for Teaching Support Vector Classifiers. Journal of Statistics and Data Science Education. | Wang, Q., & Cai, X. (2024). Active-Learning Class Activities and Shiny Applications for Teaching Support Vector Classifiers. Journal of Statistics and Data Science Education, 32(2), 202–216. https://doi.org/10.1080/26939169.2023.2231065 |
| CSR-0194 | Citation | Yaseen (2025). The impact of adaptive learning technologies, personalized feedback, and interactive AI tools on student engagement. Sustainability 17(3), 1133. | Yaseen, H., Mohammad, A. S., Ashal, N., Abusaimeh, H., Ali, A., & Sharabati, A.-A. A. (2025). The impact of adaptive learning technologies, personalized feedback, and interactive AI tools on student engagement: The moderating role of digital literacy. Sustainability, 17(3), Article 1133. https://doi.org/10.3390/su17031133 |

## 2. Source notes from December 2 (finding F03)

Pull request 64 held these and was never merged. They are re-applied here field by field, so that pull request can be closed.

**License statement line added to 36 TextGenEd (2023) cards** (CAN-B-ARGU-03, CAN-B-ARGU-06, CAN-B-BIAS-03, CAN-B-COAU-02, CAN-B-COAU-06, CAN-B-ETHI-14, CAN-B-INTG-01, CAN-B-MECH-01, CAN-B-MECH-02, CAN-B-MECH-04, CAN-B-MECH-06, CAN-B-PROC-01, CAN-B-PROC-02, CAN-B-PROC-04, CAN-B-PROC-05, CAN-B-PROC-06, CAN-B-PROC-07, CAN-B-PROC-09, CAN-B-PROC-10, CAN-B-PROF-02, CAN-B-PROF-04, CAN-B-PROF-05, CAN-B-PROF-08, CAN-B-READ-15, CAN-B-STUD-12, CAN-B-STYL-04, CAN-B-STYL-07, CAN-B-STYL-09, CAN-B-VERI-01, CAN-B-WRIT-01, CAN-B-WRIT-03, CAN-B-WRIT-10, WIA-R-AUDI-10, WIA-R-CONV-07, WIA-R-GRND-06, WIA-R-IMGN-10):

> The collection’s introduction states that “all of the assignments are licensed as Creative Commons Attribution-Noncommercial” and gives no version (https://wacclearinghouse.org/repository/collections/textgened/introduction/).

| Record | Field | Before | After |
|---|---|---|---|
| CAN-B-MECH-05 | License statement line | CC BY 2.0 Generic on the item’s own page; the TextGenEd collection states CC BY-NC for all assignments. | CC BY 2.0 Generic on the item’s own page; the TextGenEd collection’s introduction states CC BY-NC for all assignments (https://wacclearinghouse.org/repository/collections/textgened/introduction/). |
| WIA-S-HUM-B-03 | Source item label | not_open | restricted |
| CSR-0205 | Access note |  | License locator: the collection’s introduction (third paragraph) states that all of the assignments are licensed as Creative Commons Attribution-Noncommercial; no version is given there. https://wacclearinghouse.org/repository/collections/textgened/introduction/ Checked December 2, 2026. |
| SRC-0175 | Access note |  | Downloading the lesson materials requires a free Digital Inquiry Group account (“Register or Log in to download”). Checked December 2, 2026. |
| CAN-L-060 | Evidence line | Randomized controlled trial at ICLR 2025 (44,831 reviews randomized; 18,946 received feedback); outcomes are review updates, length, blinded informativeness ratings, and rebuttal engagement. | Randomized controlled trial at ICLR 2025 (more than 20,000 reviews selected for optional feedback; 18,946 received it); outcomes are review updates, length, blinded informativeness ratings, and rebuttal engagement. |

The CAN-L-060 line differs from pull request 64 by one clause. That pull request read “more than 20,000 reviews receiving optional
feedback.” The preprint’s abstract says feedback was offered on more than 20,000 randomly selected reviews; page 5 says it was
posted to 18,946, and Figure 3 gives 22,467 selected. The line now gives both figures.

## 3. License statements for TextGenEd: Continuing Experiments (finding F03)

The 51 ideas from the three later releases showed “CC BY-NC (version not stated)” with no statement or link behind it. Each card
now says where its release states the license. None of the three pages gives a version, so none is added. Pages read December 8, 2026.

**21 cards** (CAN-B-ASMT-01, CAN-B-BIAS-01, CAN-B-BIAS-02, CAN-B-BIAS-12, CAN-B-INTG-06, CAN-B-MECH-03, CAN-B-MECH-07, CAN-B-PROF-01, CAN-B-PROF-03, CAN-B-PROF-06, CAN-B-PROF-12, CAN-B-PROM-01, CAN-B-RSCH-04, CAN-B-RSCH-11, CAN-B-SIMU-01, CAN-B-SIMU-08, CAN-B-STYL-03, CAN-B-STYL-12, CAN-B-VERI-13, CAN-B-WRIT-08, CAN-B-WRIT-11):

> The release’s introduction page carries the notice “Creative Commons Attribution-Noncommercial (CC-BY-NC)” under “CC Notice” and gives no version (https://wacclearinghouse.org/repository/collections/continuing-experiments/august-2025/).

**16 cards** (CAN-B-BIAS-04, CAN-B-COAU-03, CAN-B-ETHI-03, CAN-B-ETHI-08, CAN-B-ETHI-10, CAN-B-PROC-08, CAN-B-PROF-14, CAN-B-PROM-02, CAN-B-PROM-03, CAN-B-PROM-04, CAN-B-RSCH-01, CAN-B-RSCH-06, CAN-B-STYL-05, CAN-B-STYL-13, CAN-B-VERI-02, CAN-B-VISU-13):

> The release’s introduction states that “each assignment is licensed CC-BY-NC” and gives no version (https://wacclearinghouse.org/repository/collections/continuing-experiments/january-2024/).

**14 cards** (CAN-B-ETHI-09, CAN-B-PROF-07, CAN-B-PROF-16, CAN-B-RSCH-12, CAN-B-RSCH-13, CAN-B-SIMU-02, CAN-B-SIMU-07, CAN-B-STUD-01, CAN-B-STYL-02, CAN-B-STYL-08, CAN-B-STYL-16, CAN-B-WRIT-02, CAN-B-WRIT-04, CAN-B-WRIT-07):

> The release’s introduction page carries the notice “Creative Commons Attribution-Noncommercial (CC-BY-NC)” under “CC Notice” and gives no version (https://wacclearinghouse.org/repository/collections/continuing-experiments/august-2026/).

| Record | Field | Before | After |
|---|---|---|---|
| CSR-0210 | Access note | Edition locator: TextGenEd: Continuing Experiments, January 2024 release. The citation and DOI above identify the continuing collection; this link opens the named release. Checked October 9, 2026. | Edition locator: TextGenEd: Continuing Experiments, January 2024 release. The citation and DOI above identify the continuing collection; this link opens the named release. Checked October 9, 2026. License locator: the release’s introduction states that each assignment is licensed CC-BY-NC; no version is given there. Checked December 8, 2026. |
| CSR-0206 | Access note | Edition locator: TextGenEd: Continuing Experiments, August 2025 release. The citation and DOI above identify the continuing collection; this link opens the named release. Checked October 9, 2026. | Edition locator: TextGenEd: Continuing Experiments, August 2025 release. The citation and DOI above identify the continuing collection; this link opens the named release. Checked October 9, 2026. License locator: the release’s introduction page carries the notice “Creative Commons Attribution-Noncommercial (CC-BY-NC)” under “CC Notice”; no version is given there. Checked December 8, 2026. |
| CSR-0213 | Access note | Edition locator: TextGenEd: Continuing Experiments, August 2026 release. The citation and DOI above identify the continuing collection; this link opens the named release. Checked October 9, 2026. | Edition locator: TextGenEd: Continuing Experiments, August 2026 release. The citation and DOI above identify the continuing collection; this link opens the named release. Checked October 9, 2026. License locator: the release’s introduction page carries the notice “Creative Commons Attribution-Noncommercial (CC-BY-NC)” under “CC Notice”; no version is given there. Checked December 8, 2026. |

Six other ideas carry an unversioned license label with no statement line (five “CC BY-NC-SA (version not stated)” and one
“CC BY (version not stated)”). They come from other sources and are not changed here.

## 4. Who uses AI (finding F01)

All 145 routes were read for this step; the audit had read 103.

**Routes that rely on prepared AI material.** Four routes keep students, or workshop participants, from operating a tool but still
use AI-generated material that the instructor prepares or that is supplied beforehand. They still satisfy “My students won’t use an
AI tool themselves,” so matching is unchanged. They now carry `nak: "prepared"`, and the card heading, the result note, the trial
worksheet, and the comparison table read “A route in which students do not operate an AI tool” (“participants” for WIA-R-IMGN-08, a
workshop for researchers), followed by “AI-generated material can still be part of this route when someone prepares or supplies it
beforehand.” The route text itself is unchanged. WIA-R-VIDG-07 was not in the audit’s list.

**Routes that reported a study arm, and two operator corrections.**

| Record | Field | Before | After |
|---|---|---|---|
| CAN-W-human-013 | Route text | The source’s control group translated the same texts without AI and received instructor feedback instead. | Students translate the same texts without AI and receive instructor feedback instead, as the source’s control group did. |
| CAN-W-stem-024 | Route text | The comparison group used textbooks and printed materials in place of AI. | Student pairs consult textbooks and printed materials in place of AI, as the source’s comparison group did. |
| CAN-L-077 | Route text | Teachers scored diaries without AI during their preparation period, which the source describes. | Teachers score the diaries without AI, as they did during the preparation period the source describes. |
| CAN-W-gov-007 | Route text | Use was voluntary; students could prepare for the graded assignment without the tool. | *(none)* |
| CAN-W-gov-007 | Adapting it | The load-bearing design choice is mapping practice tasks to the graded assignment’s criteria; the feedback engine could be swapped for another model. | The load-bearing design choice is mapping practice tasks to the graded assignment’s criteria; the feedback engine could be swapped for another model. In the source, use was voluntary; students could prepare for the graded assignment without the tool. |
| CAN-W-human-006 | Who operates the AI tool | No one (`none`) | Students (`students`) |
| CAN-W-human-006 | AI capability | No AI tool (`none_required`) | A conversational AI tool (`text_chat`) |
| CAN-W-human-006 | What goes into the tool | Nothing (`none`) | Not stated (`not_specified`) |

CAN-W-gov-007 no longer qualifies for the limit: the idea is a practice tool that students use, and “use was voluntary” is not a
way to run it without AI. CAN-W-human-006 no longer appears as an idea in which no one uses AI: its data are chat logs from
students’ own AI use. Its input field is “not stated” rather than “students’ own work,” because the study itself puts nothing into a tool.

## 5. The ACRL Framework (findings F02 and F06)

The Register cited a 2016 document, but the link serves the text with “Revisions approved by the ACRL Board of Directors,
September 2, 2026.”

| Record | Field | Before | After |
|---|---|---|---|
| CSR-0515 | Citation | Association of College and Research Libraries. (2016). Framework for information literacy for higher education. American Library Association. https://www.ala.org/acrl/standards/ilframework | Association of College and Research Libraries. (2026). Framework for information literacy for higher education. American Library Association. https://www.ala.org/acrl/standards/ilframework (Original work adopted 2016; revisions approved September 2, 2026) |
| CSR-0515 | Catalog year | 2016 | 2026 |
| CSR-0515 | License statement | Item page: "This work is licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License." (ALA's repository states CC BY-NC-ND 4.0 for ACRL standards generally; the item page statement is recorded here.) | Item page: "This work is licensed under a Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License." (ALA's repository states CC BY-NC-ND 4.0 for ACRL standards generally; the item page statement is recorded here.) Until ACRL confirms which statement governs, the Library links to the item and does not adapt it. |

**Citation replaced on 15 cards** (WIA-S-LIB-C-01, WIA-S-CRO-C-19, WIA-S-CRO-C-27, WIA-S-HEA-C-06, WIA-S-LIB-C-05, WIA-S-STE-C-03, WIA-S-LIB-C-09, WIA-S-LIB-C-11, WIA-S-LIB-C-13, WIA-S-LIB-C-17, WIA-S-LIB-C-19, WIA-S-LIB-C-21, WIA-S-LIB-C-27, WIA-S-LIB-C-33, WIA-S-LIB-C-41), from the 2016 form to the one above.

**Source link now opens the frame each idea names:**

| Record | Source link |
|---|---|
| WIA-S-LIB-C-01 | https://www.ala.org/acrl/standards/ilframework#value |
| WIA-S-CRO-C-19 | https://www.ala.org/acrl/standards/ilframework#exploration |
| WIA-S-CRO-C-27 | https://www.ala.org/acrl/standards/ilframework#authority |
| WIA-S-HEA-C-06 | https://www.ala.org/acrl/standards/ilframework#exploration |
| WIA-S-LIB-C-05 | https://www.ala.org/acrl/standards/ilframework#exploration |
| WIA-S-STE-C-03 | https://www.ala.org/acrl/standards/ilframework#exploration |
| WIA-S-LIB-C-09 | https://www.ala.org/acrl/standards/ilframework#exploration |
| WIA-S-LIB-C-11 | https://www.ala.org/acrl/standards/ilframework#inquiry |
| WIA-S-LIB-C-13 | https://www.ala.org/acrl/standards/ilframework#exploration |
| WIA-S-LIB-C-17 | https://www.ala.org/acrl/standards/ilframework#frames |
| WIA-S-LIB-C-19 | https://www.ala.org/acrl/standards/ilframework#authority |
| WIA-S-LIB-C-21 | https://www.ala.org/acrl/standards/ilframework#authority |
| WIA-S-LIB-C-27 | https://www.ala.org/acrl/standards/ilframework#value |
| WIA-S-LIB-C-33 | https://www.ala.org/acrl/standards/ilframework#conversation |
| WIA-S-LIB-C-41 | https://www.ala.org/acrl/standards/ilframework#authority |

**Descriptions narrowed after rereading all 15 against the revised frames.** Only the changed sentence is shown.

| Record | Field | Before | After |
|---|---|---|---|
| WIA-S-LIB-C-01 | Description | The audit begins with the frame “Information Has Value” in the ACRL Framework, which students read as published and use to name what each paywall or subscription tier withholds. | The audit begins with the frame “Information Has Value” in the ACRL Framework, which students read as published. Its knowledge practices on information privilege and on the hidden cost of information access give students terms for naming what each paywall or subscription tier withholds; the audit itself, including the comparison of paid AI tools, is the Library’s application of the frame. |
| WIA-S-LIB-C-01 | What the output is checked against | Audit entries are set beside the frame’s account of information privilege. | Audit entries are set beside the frame’s knowledge practice on information privilege. |
| WIA-S-LIB-C-17 | Description | They then assess the mapping: where it holds, where AI raises something the older competencies do not cover, and what follows for how the two are taught. | They then assess the mapping: where it holds, where AI raises something the frames do not cover, and what follows for how the two are taught. |
| WIA-S-LIB-C-21 | Description | The criteria come from the frame “Authority Is Constructed and Contextual” in the ACRL Framework, which students read as published before the tool is consulted. | You draw the criteria from the frame “Authority Is Constructed and Contextual” in the ACRL Framework, which students read as published before the tool is consulted. |
| WIA-S-LIB-C-41 | Description | The explanation starts from the frame “Authority Is Constructed and Contextual” in the ACRL Framework, which students read as published and treat as the baseline account of authority indicators. | The explanation starts from the frame “Authority Is Constructed and Contextual” in the ACRL Framework, which students read as published and treat as the baseline account of authority. |

The other eleven descriptions match the revised frames as written.

**License wording.** The item’s page and the 2026 PDF state CC BY-NC-SA 4.0. ALA’s repository states CC BY-NC-ND 4.0 for ACRL
documents generally. The 15 ideas still use the item only as published, by link. The sentence every “Use only as published” card
shows (`saLong.unmodified` in `src/js/shared.js`) used to say the item “may be shared as published but not changed (a NoDerivatives
license or a reproduce-only permission).” It now reads:

> The source item it uses is shared only as published and is not changed here: it carries a NoDerivatives license or a
> reproduce-only permission, or its published license statements differ and the stricter one is followed.

That sentence appears on all 37 ideas with this label, and it is accurate for each.

## 6. Requirement limits (finding F04)

No record changes. Cost is not recorded for 521 ideas, prerequisites for 425, and disclosure for 524; filling those in means reading
each source, or, for the Library’s own ideas, deciding what each design requires. The twelve ideas labeled “No one” whose cost field
is not “No AI tool needed” were read one by one: seven record a free tool that is not an AI tool, and five depend on tools whose cost
the record does not establish, so none was changed (one of the five, CAN-W-human-006, is relabeled in step 4).

The limits question already said that an idea with an unestablished requirement appears under “Check requirements before
considering.” It now adds: “Many records do not state cost, account, or disclosure requirements, so those limits place many use-case
ideas in that group.”
