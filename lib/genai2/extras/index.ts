// Server only: the reference pages' text. Pages import this; the browser gets one page as props.
import type { LinkTo } from "../../lesson.ts";
import { MODULES } from "../index.ts";
import type { ExtraPage } from "./types.ts";
import { CAPSTONE, DESIGN, GLOSSARY, INTERVIEW, RESOURCES } from "./data.ts";

export const EXTRAS: ExtraPage[] = [INTERVIEW, DESIGN, CAPSTONE, GLOSSARY, RESOURCES];
export const EXTRA = Object.fromEntries(EXTRAS.map((p) => [p.id, p])) as Record<string, ExtraPage>;
/** Where [[id]] in a written Gen AI lesson goes: a module or a reference page. */
export const genaiLink: LinkTo = (id) => { const p = MODULES[id] ?? EXTRA[id]; return p && { href: `/genai/${id}`, title: p.title }; };
export type { ExtraPage } from "./types.ts";
