/* Starting points for "Browse by faculty task" in The Register's Sources catalog.
 *
 * Each entry names a task a faculty member would recognize and the Register filters that stand for it.
 * Choosing a task lists the works cited by the use-case ideas those filters return, and links to that
 * same filtered list of use-case ideas, so the two always agree.
 *
 *   key    appears in the address (#sources?task=<key>); keep it stable once published
 *   label  the task, as a reader would say it
 *   match  Register filters, all of which must hold: focus, task, theme, move, role, cap, op
 *          (the same names and values as the address of a filtered list, #activities?task=feedback&…)
 *
 * To add, remove, or reword a starting point, edit this list; nothing else needs to change.
 * tests/sources-catalog.test.js checks that every rule uses values the published collection has and
 * returns at least one use-case idea and one work.
 * Kept separate from the fingerprinted corpus release in data/. */
window.REGISTER_SOURCE_TASKS = [
  {
    "key": "feedback-on-writing",
    "label": "Giving feedback on writing",
    "match": {"task": "feedback", "theme": "AI in the Writing Process: Invention, Feedback and Revision"}
  },
  {
    "key": "verifying-ai-output",
    "label": "Verifying AI output",
    "match": {"theme": "Verifying AI Output: Facts, Sources and Fabrication"}
  },
  {
    "key": "research-protocol",
    "label": "Designing a research protocol",
    "match": {"task": "design", "theme": "Research Methods and Scholarly Information Workflows"}
  },
  {
    "key": "assessments",
    "label": "Designing assessments and rubrics",
    "match": {"focus": "teaching", "task": "assessment"}
  },
  {
    "key": "course-ai-policy",
    "label": "Writing a course AI policy",
    "match": {"theme": "Academic Integrity, Authorship and Course AI Policy"}
  },
  {
    "key": "literature-review",
    "label": "Working through a literature review",
    "match": {"task": "litreview"}
  },
  {
    "key": "qualitative-analysis",
    "label": "Analyzing qualitative data",
    "match": {"task": "qualitative"}
  },
  {
    "key": "committee-work",
    "label": "Committee and program work",
    "match": {"focus": "admin"}
  }
];
