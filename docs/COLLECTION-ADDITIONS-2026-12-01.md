# Collection additions, December 1, 2026

This release adds 104 use-case ideas to the Synthesis set and 28 works to The Register. The collection now holds 1,137 use-case ideas and 646 works.

## Where the ideas come from

Each added idea was rewritten from an idea in the Library's earlier Faculty AI Evaluation Tool. The rewrites are narratives addressed to the instructor or researcher, name no products, and keep none of the earlier wording. Capability and time-saving claims in the earlier wording were not carried over.

After rewriting, each idea was matched to published work:

- 76 open a published source item and read it as published, by link. None is adapted.
- 28 rest on research cited for ideas, without a source item.
- Most also cite a framework from an open-access book on teaching already in The Register, with the locator used elsewhere in the Synthesis set.

The sources were matched after the ideas existed. The Synthesis set description now says so, and each added idea names the earlier idea it was rewritten from.

## What changed in the data

- `data/acts.json`: 104 records appended, with IDs in a new `C` block (`WIA-S-<field>-C-NN`). Numbers have gaps because ideas held back keep their numbers.
- `data/register.json`: 28 works added (CSR-0512 to CSR-0539), including the Faculty AI Evaluation Tool itself; existing works gained backlinks; counts updated.
- The Synthesis set description reads "October and November 2026" and gains one sentence about the rewritten ideas. The Remix set description is unchanged.
- A new relation label, "Rewritten from (earlier Library idea)", links each added idea to the Faculty AI Evaluation Tool.
- `content/tool-license.json`: the count for the original-synthesis license note rises from 112 to 216, and the manifest is repinned.
- `content/source-links.json`: one reviewed entry for the Carpenter v. United States slip opinion (a PDF).
- Tests and the license audit that state collection totals were updated to the new totals. One test helper now opens the folded “possible fit” group before paging through it, because the added ideas move the idea it looks for past the first page.

## Source items and their terms

| Source item and label on the idea | Ideas |
|---|---|
| Openly licensed item, read as published by choice (no label) | 45 |
| “Use only as published”: the item's terms allow no changes, or its license statements conflict | 16 |
| “No clear open license”: linked as published | 14 |
| “Access or permission needed”: all rights reserved | 1 |
| No source item (research and framework only) | 28 |

Fifteen of the 16 “Use only as published” ideas use the ACRL Framework for Information Literacy for Higher Education. Its own page states CC BY-NC-SA 4.0, while ALA's repository states CC BY-NC-ND 4.0 for ACRL standards and frameworks, so the stricter reading is applied until the Library confirms the terms. The other uses COPE's position on authorship and AI tools (CC BY-NC-ND 4.0).

License statements are recorded as read on December 1, 2026. Where a license line could not be read, the work's entry says so and the item is treated as not open.

## By area of work

| Area | Ideas added |
|---|---|
| Teaching | 79 |
| Your own research | 23 |
| Administrative work | 2 |

## Held back

Twenty-seven rewritten ideas are not in this release: 13 with no published anchor found, 12 whose match to a Register work was made from its title and citation only, and 2 whose source citations have parts not yet confirmed. Works that the earlier tool cited were also left out, because their citations have not been checked against the sources.

## Lineage

`docs/research/lineage-2026-12-01.json` records, for each added idea, the earlier idea, the kind of rewrite, and which works were matched afterward. `docs/research/lineage-schema-2026-12-01.json` proposes a `lin` field and checker rules for carrying this in the public data; neither file is loaded by the site.

## Added use-case ideas

- `WIA-S-BUS-C-01` Reviewing your case study protocol against established quality tests
- `WIA-S-EDU-C-01` Comparing a chatbot’s first-pass coding of student work with your own for a teaching-and-learning study
- `WIA-S-LIB-C-01` An information privilege audit that includes paid AI tools
- `WIA-S-CRO-C-03` Locating candidate repositories for a data sharing plan with an AI search tool
- `WIA-S-CRO-C-04` A prospective AI use plan written before a capstone begins
- `WIA-S-CRO-C-05` Checking a manuscript against a journal’s author guidelines before submission
- `WIA-S-CRO-C-06` Building a methods comparison matrix with an AI extraction tool after extracting five papers by hand
- `WIA-S-CRO-C-07` A pre-submission peer review exchange in which reviewers ask a chatbot about their own review
- `WIA-S-CRO-C-09` Asking a chatbot to read a manuscript draft as a demanding reviewer before colleagues see it
- `WIA-S-BUS-C-02` Turning a research case into a teaching case with AI suggestions on narrative structure
- `WIA-S-HEA-C-01` Assembling a clinical trial evidence table with an AI search tool and verifying each extraction
- `WIA-S-CRO-C-10` Outlining an abstract from your own notes with a source-grounded tool, then verifying every claim
- `WIA-S-CRO-C-11` Eight scenarios for discussing AI use and academic integrity with first-year students
- `WIA-S-CRO-C-12` Asking a chatbot which budget justifications a grant reviewer might question
- `WIA-S-CRO-C-13` A retrospective audit of AI use in a completed capstone project
- `WIA-S-CRO-C-15` Drafting a dataset codebook with a chatbot after writing five entries by hand
- `WIA-S-CRO-C-16` Getting a chatbot’s read on a conference abstract you drafted
- `WIA-S-CRO-C-18` Drafting a stage-by-stage decision framework for AI use in a research group
- `WIA-S-CRO-C-19` Searching three outside fields for work on your question and translating unfamiliar abstracts
- `WIA-S-CRO-C-21` A FAIR self-assessment of your data practices with a chatbot explaining unfamiliar requirements
- `WIA-S-SOC-C-01` Comparing your own interview questions with a chatbot-drafted protocol
- `WIA-S-CRO-C-22` Shortlisting target journals yourself, then gathering comparison details with AI-assisted search
- `WIA-S-CRO-C-24` Drafting a significance section from your own bullet points and verifying every claim
- `WIA-S-CRO-C-25` Choosing a statistical test yourself, then comparing your choice with a chatbot’s recommendation
- `WIA-S-CRO-C-26` Clustering findings from your reading into themes with a chatbot, then revising the clusters
- `WIA-S-STE-C-01` Marking passages an adjacent-field reader may struggle with, then asking a chatbot the same question
- `WIA-S-CRO-C-27` Comparing what counts as evidence in two disciplines, with a chatbot consulted after students state their own field’s assumptions
- `WIA-S-HEA-C-02` Writing clinical questions in PICO form before asking a chatbot to refine them
- `WIA-S-HEA-C-03` Rating certainty of evidence with GRADE, with a chatbot limited to explaining criteria
- `WIA-S-HEA-C-04` A systematic review module with AI-assisted screening and extraction, a second human screener, and disclosure
- `WIA-S-LIB-C-02` Scanning a sample of catalog metadata for inconsistencies before a cataloger’s review
- `WIA-S-LIB-C-03` Designing a usability test for a library’s AI tool, with a chatbot reviewing the protocol
- `WIA-S-ART-C-02` A literature review on practice-based research methods, with sources found by AI-assisted search and confirmed in the library
- `WIA-S-BUS-C-03` A timed competitive scan with an AI search tool, followed by verification against primary sources
- `WIA-S-HEA-C-06` Running one clinical question through several search tools and auditing what each returns
- `WIA-S-HEA-C-07` Organizing extracted study findings by outcome with a chatbot, then writing the synthesis
- `WIA-S-HEA-C-08` Extracting effect sizes for a meta-analysis by hand for two studies, then with an AI extraction tool
- `WIA-S-LIB-C-04` Recording a selector’s view of collection gaps, then comparing it with an AI-assisted scan of highly cited work
- `WIA-S-LIB-C-05` Designing an observational study of how patrons seek information with AI tools
- `WIA-S-LIB-C-06` A needs assessment for research data services with AI-assisted analysis of survey and interview data
- `WIA-S-CRO-C-28` Building a literature matrix with an AI extraction tool and verifying it against the papers
- `WIA-S-CRO-C-29` Designing a data extraction form for a review and asking a chatbot what it omits
- `WIA-S-SOC-C-02` A reflexive ethics statement for community-engaged research, with AI limited to locating frameworks
- `WIA-S-CRO-C-30` Mapping dense and sparse areas of a literature with a citation-network tool and testing each apparent gap
- `WIA-S-CRO-C-31` A meta-narrative review across research traditions, with a chatbot consulted on how traditions frame a question
- `WIA-S-CRO-C-32` Documenting a systematic search in a PRISMA flow diagram, with AI limited to tallying and duplicate detection
- `WIA-S-CRO-C-33` Practicing risk-of-bias judgments, with a chatbot explaining criteria and students making every call
- `WIA-S-STE-C-02` Mapping kinds of AI tools to stages of a research workflow and marking where they are excluded
- `WIA-S-STE-C-03` Listing differences between AI search tools and subject databases from memory
- `WIA-S-SOC-C-03` A mixed-methods research design in which students supply the methodological architecture
- `WIA-S-EDU-C-02` Developing a codebook for classroom observation transcripts from preliminary codes suggested by a source-grounded tool
- `WIA-S-EDU-C-03` Writing a classroom observation protocol and asking a chatbot whether its categories are specific enough
- `WIA-S-CRO-C-35` Documenting a research dataset, with a chatbot consulted on which metadata standard applies
- `WIA-S-SOC-C-04` Coding five excerpts by hand, then treating a chatbot’s coding of the rest as a second coder
- `WIA-S-ART-C-03` An autoethnographic study of one’s own creative practice, with AI limited to locating literature
- `WIA-S-LIB-C-07` A bibliometric study of AI in the library science literature, with a chatbot’s reading of the network tested against the data
- `WIA-S-CRO-C-36` Auditing an AI-assisted survey or interview instrument for bias using persona responses
- `WIA-S-SOC-C-05` Proposing a theoretical sampling strategy, then asking a chatbot what dimensions of variation it omits
- `WIA-S-SOC-C-06` Identifying focus group themes by hand before comparing them with themes from a source-grounded tool
- `WIA-S-SOC-C-07` A validity plan for a qualitative study that states how AI use bears on each criterion
- `WIA-S-SOC-C-08` A reflexive memo comparing one’s own coding with a chatbot’s themes for the same data
- `WIA-S-SOC-C-09` Tracking thematic saturation across interviews, with your own themes recorded before a chatbot’s
- `WIA-S-STE-C-05` Comparing a student’s own solution to a coding problem with one a chatbot produces
- `WIA-S-STE-C-06` Asking a chatbot to review student code and requiring a written explanation of each accepted fix
- `WIA-S-STE-C-07` Digitizing handwritten field notebooks and testing AI-suggested patterns against sampling
- `WIA-S-SOC-C-10` Refining a qualitative codebook over three rounds, starting from hand-drafted codes and AI suggestions
- `WIA-S-SOC-C-11` Evaluating a chatbot-drafted interview protocol against standards for open, neutral questions
- `WIA-S-SOC-C-13` Checking a mixed-methods study against a chatbot-generated list of quality criteria that students first verify
- `WIA-S-ART-C-04` A documentation protocol for practice-based arts research, with AI help limited to structuring reflective memos
- `WIA-S-CRO-C-40` Generating comments and a README for your analysis code, then correcting them and adding the reasons
- `WIA-S-CRO-C-41` A simulated defense in which a panel questions a student’s AI methodology
- `WIA-S-CRO-C-42` A term-long portfolio in which students revise AI-assisted reflections on their own work
- `WIA-S-LIB-C-09` Answering one research question in a library database first and then with an AI tool
- `WIA-S-LIB-C-11` A research brief on how AI tools change students’ information-seeking behavior
- `WIA-S-LIB-C-13` Building a Boolean search string, running it, and then restating the same logic as an AI prompt
- `WIA-S-LIB-C-15` Explaining the preservation problems that AI-generated content poses for libraries and archives
- `WIA-S-LIB-C-17` Mapping AI literacy skills onto information literacy competencies and assessing the fit
- `WIA-S-LIB-C-19` A source evaluation lab with instructor-generated specimens mixed with a real source
- `WIA-S-LIB-C-21` Applying authority criteria to sources an AI tool recommends
- `WIA-S-LIB-C-23` Verifying an AI-generated bibliography entry by entry and working out a quick checking routine
- `WIA-S-LIB-C-25` Evaluating an AI tool for library adoption with collection development criteria
- `WIA-S-LIB-C-27` Analyzing who has access to AI tools in an academic setting and proposing three policies
- `WIA-S-LIB-C-31` Checking one factual claim against an AI tool, a library database, and an authoritative website
- `WIA-S-LIB-C-33` Following a citation from an AI-generated paragraph back through two or three levels of sources
- `WIA-S-LIB-C-35` Assessing a three-tier account of which reference questions suit AI assistance
- `WIA-S-LIB-C-39` Writing a specification for a hypothetical library chatbot
- `WIA-S-LIB-C-41` Explaining what happens to traditional authority indicators when text is AI-generated
- `WIA-S-LIB-C-43` Explaining retrieval-augmented generation in plain language and describing a library application
- `WIA-S-LIB-C-45` Recalling the formats of library instruction and proposing how each might address AI
- `WIA-S-SOC-C-15` A legal memo on the constitutional questions raised by one AI surveillance technology
- `WIA-S-SOC-C-17` A reflexivity memo on how AI assistance has shaped a student’s analysis
- `WIA-S-SOC-C-19` Briefing a case independently and comparing the brief with one a chatbot produces
- `WIA-S-SOC-C-21` Comparing policing policies across jurisdictions, with one jurisdiction extracted by hand before AI extraction
- `WIA-S-SOC-C-23` Listing the components of an AI transparency statement for a research paper from memory
- `WIA-S-SOC-C-27` Evaluating algorithmic risk assessment instruments used in criminal justice from their documentation
- `WIA-S-SOC-C-31` Analyzing one AI application through three accounts of power
- `WIA-S-SOC-C-33` Applying ethics review principles to four scenarios of AI use in social research
- `WIA-S-SOC-C-35` Assessing whether an AI model’s likely training data fit a study population
- `WIA-S-SOC-C-39` Writing a protocol for assessing how an AI system affects a community
- `WIA-S-SOC-C-41` Drafting an ethics protocol for a study that processes participant data with AI
- `WIA-S-SOC-C-43` Evaluating one algorithmic decision system under three theories of justice
- `WIA-S-SOC-C-47` Having a chatbot read survey items as a naive respondent and sorting its criticisms
- `WIA-S-SOC-C-49` Practicing interpretation on instructor-generated statistical output
- `WIA-S-SOC-C-51` Designing a mixed-methods study under a transformative framework, with a chatbot consulted on how each phase would change

## Added works

- `CSR-0512` Qualitative case study methodology: Study design and implementation for novice researchers
- `CSR-0513` Faculty AI Evaluation Tool
- `CSR-0514` Thematic analysis: Striving to meet the trustworthiness criteria
- `CSR-0515` Framework for Information Literacy for Higher Education
- `CSR-0516` The FAIR Guiding Principles for scientific data management and stewardship
- `CSR-0517` Living guidelines on the responsible use of generative AI in research (4th ed.)
- `CSR-0518` Authorship and AI tools
- `CSR-0519` The PRISMA 2020 statement: An updated guideline for reporting systematic reviews
- `CSR-0520` Ten simple rules for reviewers
- `CSR-0521` Ten simple rules for structuring papers
- `CSR-0522` Preparing for interview research: The interview protocol refinement framework
- `CSR-0523` Think. Check. Submit. Journals checklist
- `CSR-0524` Ten simple rules for effective statistical practice
- `CSR-0525` The impact of patient, intervention, comparison, outcome (PICO) as a search strategy tool on literature search quality: A systematic review
- `CSR-0526` IFLA statement on libraries and artificial intelligence
- `CSR-0527` Creative practice as research: Discourse on methodology
- `CSR-0528` Researcher positionality: A consideration of its influence and place in qualitative research: A new researcher guide
- `CSR-0529` The Classroom Observation Protocol for Undergraduate STEM (COPUS): A new instrument to characterize university STEM classroom practices
- `CSR-0530` How to conduct a bibliometric analysis: An overview and guidelines
- `CSR-0531` Synthetic replacements for human survey data? The perils of large language models
- `CSR-0532` Grounded theory research: A design framework for novice researchers
- `CSR-0533` A simple method to assess and report thematic saturation in qualitative research
- `CSR-0534` Ten simple rules for documenting scientific software
- `CSR-0535` Retrieval-augmented generation for knowledge-intensive NLP tasks
- `CSR-0536` Carpenter v. United States
- `CSR-0537` Large legal fictions: Profiling legal hallucinations in large language models
- `CSR-0538` The accuracy, fairness, and limits of predicting recidivism
- `CSR-0539` The Belmont Report: Ethical principles and guidelines for the protection of human subjects of research
