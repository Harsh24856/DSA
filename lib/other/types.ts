// Data model for the "Other" section (CS core subjects). Text fields use a tiny markup rendered by
// components/other/Rich.tsx: blank-line paragraphs, "- " bullets, `code` and **bold**.
// Content is original, written from standard syllabi; the source PDFs only supplied the topic list.

import type { Easy } from "./easy.ts";

export type Table = { head: string[]; rows: string[][] };

export type OtherLab = "paging" | "scheduling" | "banker" | "tcp" | "subnet" | "btree" | "sqlorder" | "normalize" | "vtable" | "aptitude" | "eventloop" | "hashring" | "ratelimit"
  | "disk" | "nulls" | "quorum" | "estimate" | "availability" | "rerender" | "clock" | "apt-percent" | "apt-ratio" | "apt-work" | "apt-speed" | "apt-counting";

/** Code in one or more languages; two or more of cpp, java, python, js, ts show a language switch. check:other runs
 *  every one: SQL in SQLite (rows compared with `result`), Java and C++ compiled and run, Python and JavaScript run,
 *  TypeScript run with Node's type stripping, TSX type-checked, and Express apps started and stopped.
 *  `demo` is extra TSX added below `tsx` in the playground, for samples that export no ready-to-render App.
 *  `files` makes a JavaScript project: `file` + `js` is the entry, `files` the other modules it imports by relative path
 *  ("./routes/notes.routes.js"). check:other writes them as a real folder with "type": "module" and runs the entry. */
export type Code = { files?: { name: string; js: string }[]; cpp?: string; java?: string; python?: string; js?: string; ts?: string; tsx?: string; sql?: string; sqlSetup?: string; demo?: string; text?: string; file?: string; result?: Table };

export type Card = {
  id: string;
  q: string;           // the interview question
  a: string;           // the answer you would say out loud
  diagram?: string;    // mermaid source
  table?: Table;
  code?: Code;
  trap?: string;       // the mistake interviewers wait for
};

/** A link for further reading: the source's own title, who published it, and where. */
export type Reading = { title: string; by: string; url: string };

/** Something that really happened, in the company's own words wherever a public write-up exists. */
export type Story = { who: string; when: string; what: string; lesson: string; url: string };

export type Chapter = {
  easy?: Easy;         // how the chapter opens (lib/other/easy.ts, attached by loadSubject)
  id: string;
  title: string;
  summary: string;
  points?: string[];
  diagram?: string;
  caption?: string;
  table?: Table;
  code?: Code;
  lab?: OtherLab;
  real?: Story[];      // real incidents and designs, each with its source
  work?: string[];     // how this is actually done on the job
  anim?: string;       // id of an animated walk-through in lib/other/flows.ts
  play?: string;       // id of an interactive walk-through in lib/other/flows-play.ts (sliders drive it)
  read?: Reading[];    // further reading: papers, engineering blogs, talks
  steps?: Step[];      // the chapter told in numbered steps (System Design), shown right after the summary
  needs?: string[];    // chapter ids to finish first (the System Design roadmap)
  practice?: Practice[];   // LeetCode questions from the daily plan that train this chapter (SQL), shown before the interview questions
  cards: Card[];
};
/** A question of the daily plan by LeetCode slug, how this chapter solves it, and a `code` version when the site's own solution goes another way. */
export type Practice = { slug: string; how: string; code?: Code };
/** One numbered step; `text` uses the Rich markup (paragraphs, "- " lists, **bold**, `code`). */
export type Step = { title: string; text: string };

/** `parts` groups the chapters into sections for the contents list: each entry is a title and the id of its first chapter, in order. */
export type Subject = { id: string; name: string; short: string; blurb: string; chapters: Chapter[]; parts?: [title: string, from: string][] };

/** One multiple-choice question for the OA section. `code` is shown with the question. For kind "output", check:other runs it
 *  (Java, C++, or SQL in SQLite after `setup`) and fails unless the result equals `answer`. Numeric answers are computed, never typed. */
export type OaCode = { lang: "java" | "cpp" | "sql"; src: string; setup?: string };
export type OaQuestion = { id: string; kind: "concept" | "numeric" | "output"; q: string; code?: OaCode; answer: string; wrong: string[]; why: string };
export type OaSubject = { id: string; name: string; questions: OaQuestion[] };
