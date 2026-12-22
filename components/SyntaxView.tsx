"use client";
// Syntax: one idea at a time, the same program in C++, Java, Python, JavaScript, TypeScript and Rust, plus tracks for one
// language family (Python for Gen AI, React and Node.js). Edit and run it, compare it with another language, and tick it
// off per language.
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "@phosphor-icons/react";
import { usePatterns } from "@/lib/patternStore";
import { CONTAINERS, groupsFor, langsOf, playMode, SYN_GROUPS, SYN_LANGS, SYN_TOPICS, synKey, topicsFor, type BuiltinRef, type SynLang } from "@/lib/syntax/topics";
import { inline } from "./other/Rich";
import { Bar, Seg } from "./ui";

const Playground = dynamic(() => import("./other/playground/Playground"), { ssr: false, loading: () => <div className="pg h-[360px]" aria-hidden /> });
const LANG_KEY = "dsa-syntax-lang";
const label = (l: SynLang) => SYN_LANGS.find(([k]) => k === l)![1];
const CORE = SYN_GROUPS.filter((g) => !g.langs).reduce((n, g) => n + g.topics.length, 0);

export function SyntaxView({ code, out, outBy }: { code: Record<string, Partial<Record<SynLang, string>>>; out: Record<string, string>; outBy: Record<string, Partial<Record<SynLang, string>>> }) {
  const { done, toggle } = usePatterns();
  const [lang, setLangRaw] = useState<SynLang>("cpp");
  const [topic, setTopicRaw] = useState(SYN_TOPICS[0].id);
  const [compare, setCompare] = useState<SynLang | "">("");
  useEffect(() => {
    try { const l = localStorage.getItem(LANG_KEY); if (SYN_LANGS.some(([k]) => k === l)) setLangRaw(l as SynLang); } catch {}
    const fromHash = () => {
      const h = location.hash.slice(1);
      if (!SYN_TOPICS.some((t) => t.id === h)) return;
      setTopicRaw(h);
      setLangRaw((l) => (langsOf(h).includes(l) ? l : langsOf(h)[0]));   // a React or Gen AI topic opens in its own language
    };
    fromHash();
    addEventListener("hashchange", fromHash);              // a search result or link to another topic on this page
    return () => removeEventListener("hashchange", fromHash);
  }, []);
  const setLang = (l: SynLang) => {
    setLangRaw(l);
    if (compare === l) setCompare("");
    if (!langsOf(topic).includes(l)) setTopic(topicsFor(l)[0].id);   // this topic is not written in that language
    try { localStorage.setItem(LANG_KEY, l); } catch {}
  };
  const setTopic = (id: string) => { setTopicRaw(id); history.replaceState(null, "", `#${id}`); };

  const list = topicsFor(lang);
  const i = Math.max(0, list.findIndex((t) => t.id === topic)), t = list[i], prev = list[i - 1], next = list[i + 1];
  const learned = (id: string, l: SynLang) => !!done[synKey(id, l)];
  const count = list.filter((x) => learned(x.id, lang)).length, key = synKey(t.id, lang), on = learned(t.id, lang);
  const group = SYN_GROUPS.find((g) => g.topics.includes(t))!, cmp = compare && langsOf(t.id).includes(compare) ? compare : "";
  const expected = outBy[t.id]?.[lang], containers = group.title === "DSA containers";

  return (
    <div className="flex flex-col gap-6">
      <p className="lede">The same {CORE} small programs in six languages, so you can learn a new one by comparing it with one you know. Python adds a Gen AI track; JavaScript and TypeScript add React and Node.js.</p>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <Seg<SynLang> label="Language" value={lang} onChange={setLang} className="max-sm:grid max-sm:w-full max-sm:grid-cols-3" options={SYN_LANGS} />
        <div className="flex min-w-60 flex-1 items-center gap-3 text-sm text-muted"><Bar value={count} max={list.length} className="flex-1" /><span className="num">{count} / {list.length} learned</span></div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-12 gap-y-6 xl:grid-cols-[232px_minmax(0,1fr)] xl:items-start">
      <label className="flex items-center gap-3 text-sm xl:hidden"><span className="text-muted">Topic</span>
        <select className="field min-w-0 flex-1" value={t.id} onChange={(e) => setTopic(e.target.value)}>
          {groupsFor(lang).map((g) => <optgroup key={g.title} label={g.title}>{g.topics.map((x) => <option key={x.id} value={x.id}>{x.title}{learned(x.id, lang) ? " (learned)" : ""}</option>)}</optgroup>)}
        </select>
      </label>
      <nav aria-label="Topics" className="hidden gap-5 overflow-y-auto xl:sticky xl:top-8 xl:grid xl:max-h-[calc(100dvh-4rem)]">
        {groupsFor(lang).map((g) => (
          <div key={g.title}>
            <p className="mb-1 px-2 text-sm font-semibold">{g.title}</p>
            {g.topics.map((x) => (
              <button key={x.id} type="button" aria-current={x.id === t.id ? "step" : undefined} onClick={() => setTopic(x.id)}
                className={`flex w-full cursor-pointer items-center gap-2 rounded-control px-2 py-1.5 text-left text-sm leading-snug transition-colors ${x.id === t.id ? "bg-accent-soft font-medium" : "text-muted hover:bg-surface-2 hover:text-ink"}`}>
                <span className="min-w-0 flex-1">{x.title}</span>{learned(x.id, lang) && <Check size={14} weight="bold" className="shrink-0 text-accent" aria-label="learned" />}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className="flex min-w-0 flex-col gap-8">
      <section className="flex min-w-0 flex-col gap-4" aria-labelledby="topic-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="t-eyebrow">Topic {i + 1} of {list.length}</span>
          <button type="button" onClick={() => toggle(key, !on)} aria-pressed={on} className="btn btn-sm">
            <span className="tick pointer-events-none size-5" data-on={on || undefined} aria-hidden>{on && <Check size={12} weight="bold" />}</span>Learned in {label(lang)}
          </button>
        </div>
        <h2 id="topic-title" className="heading-5">{t.title}</h2>
        <p className="max-w-[72ch] text-base leading-relaxed">{inline(t.idea)}</p>
        {t.notes[lang] && <p className="callout text-sm leading-relaxed"><b>{label(lang)}:</b> {inline(t.notes[lang]!)}</p>}
        {t.ref?.[lang] && <BuiltinCard r={t.ref[lang]!} name={label(lang)} />}
        {containers && (
          <details className="tile p-4 text-sm">
            <summary className="cursor-pointer font-semibold">Every container in {label(lang)}: what exists and what does not</summary>
            <div className="mt-3 overflow-x-auto">
              <table className="pg-table w-full text-left">
                <thead><tr><th>Need</th><th>Use</th><th>Cost</th><th>Watch out</th></tr></thead>
                <tbody>{CONTAINERS[lang].map(([need, use, cost, watch]) => <tr key={need}><td>{need}</td><td className={use.startsWith("not") ? "text-hard" : ""}>{inline(use)}</td><td className="num">{cost}</td><td>{inline(watch)}</td></tr>)}</tbody>
              </table>
            </div>
          </details>
        )}
        <Playground key={`${t.id}:${lang}`} mode={playMode(t.id, lang)} code={code[t.id][lang]!} title={`${t.title} in ${label(lang)}`} />
        <div className="grid gap-1">
          <p className="text-xs font-semibold text-muted">{group.title === "Built-in data structures" ? `Expected output in ${label(lang)}` : expected ? `Expected output in ${label(lang)}: the last lines show what happens when you try the version that does not work` : outBy[t.id] ? "Expected output (some languages print an extra line here)" : group.play === "react" ? "The first render as HTML; the preview above is live, so click and type in it" : group.langs?.length === 1 ? "Expected output" : group.langs ? `Expected output, the same in ${group.langs.map(label).join(" and ")}` : "Expected output, the same in every language"}</p>
          <pre className="code overflow-x-auto text-xs" tabIndex={0}>{expected ?? out[t.id]}</pre>
        </div>
        <div className="grid gap-2 border-t border-line pt-4">
          <label className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted">Compare with</span>
            <select className="field w-auto" value={cmp} onChange={(e) => setCompare(e.target.value as SynLang | "")}>
              <option value="">nothing</option>
              {SYN_LANGS.filter(([k]) => k !== lang && langsOf(t.id).includes(k)).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </label>
          {cmp && <>
            {t.notes[cmp] && <p className="text-sm text-muted"><b className="text-ink">{label(cmp)}:</b> {inline(t.notes[cmp]!)}</p>}
            <pre className="code overflow-x-auto text-xs" tabIndex={0} aria-label={`${t.title} in ${label(cmp)}`}>{code[t.id][cmp]}</pre>
          </>}
        </div>
      </section>

      <nav className="grid gap-3 sm:grid-cols-2" aria-label="Previous and next topic">
        {prev ? <button type="button" onClick={() => setTopic(prev.id)} className="btn btn-nav justify-start gap-3 text-left"><ArrowLeft size={16} aria-hidden /><span><span className="block text-xs font-normal text-muted">Previous</span>{prev.title}</span></button> : <span />}
        {next && <button type="button" onClick={() => { if (!on) toggle(key, true); setTopic(next.id); }} className="btn btn-nav justify-end gap-3 text-right"><span><span className="block text-xs font-normal text-muted">{on ? "Next" : "Learned, next"}</span>{next.title}</span><ArrowRight size={16} aria-hidden /></button>}
      </nav>
      </div>
      </div>
    </div>
  );
}

/** A built-in data structure's reference card: the types it takes, every operation with its cost, and the traps. */
function BuiltinCard({ r, name }: { r: BuiltinRef; name: string }) {
  return (
    <div className="grid gap-4">
      <section aria-label={`Types in ${name}`} className="grid gap-2">
        <h4 className="text-base font-semibold">What you can put in it</h4>
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)]">
          {r.types.map(([role, works, fails]) => (
            <div key={role} className="tile grid gap-1 p-3 text-sm leading-relaxed">
              <p className="font-semibold">{role}</p>
              <p><span className="font-semibold text-easy">Works: </span>{inline(works)}</p>
              {fails && <p><span className="font-semibold text-hard">Does not work: </span>{inline(fails)}</p>}
            </div>
          ))}
        </div>
      </section>
      <section aria-label={`Operations in ${name}`} className="grid gap-3">
        <h4 className="text-base font-semibold">Every operation</h4>
        {r.ops.map((g) => (
          <div key={g.group} className="grid gap-2">
            <p className="t-eyebrow">{g.group}</p>
            <dl className="grid gap-2 sm:hidden">
              {g.rows.map(([call, what, cost]) => (
                <div key={call} className="tile grid gap-1 p-3 text-sm">
                  <dt className="font-mono text-sm font-semibold break-all">{call}</dt>
                  <dd className="m-0 leading-relaxed">{inline(what)}</dd>
                  {cost && <dd className="num m-0 text-muted">{cost}</dd>}
                </div>
              ))}
            </dl>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full text-left text-sm">
                <thead><tr>{["Call", "What it does", "Cost"].map((h) => <th key={h} className="border-b border-line-strong px-3 py-2 font-semibold text-muted">{h}</th>)}</tr></thead>
                <tbody>{g.rows.map(([call, what, cost]) => (
                  <tr key={call}>
                    <td className="border-b border-line px-3 py-2 align-top font-mono font-semibold">{call}</td>
                    <td className="border-b border-line px-3 py-2 align-top leading-relaxed">{inline(what)}</td>
                    <td className="num whitespace-nowrap border-b border-line px-3 py-2 align-top">{cost}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        ))}
      </section>
      <section aria-label={`Traps in ${name}`} className="grid gap-2">
        <h4 className="text-base font-semibold">Traps</h4>
        <ul className="grid gap-2">{r.traps.map((x) => <li key={x} className="callout callout-warn py-3 text-sm leading-relaxed">{inline(x)}</li>)}</ul>
      </section>
    </div>
  );
}
