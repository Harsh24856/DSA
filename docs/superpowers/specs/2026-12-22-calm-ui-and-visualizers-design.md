# Calm UI and proper visualizers

Date: 2026-12-22. Request: "redesign the whole ui as easy to read and easy on eyes, this one is little too robotic, and also improve all visualizers, only show visualizers where needed and wherever you are making make it proper. First plan then implement." Later: "check visualiser in gen ai and system design also and redo the full ui of website."

## What is wrong today

**Look.** Blue-black background, a tight grotesk typeface, outlined boxes inside outlined boxes, a hairline under every row and a counter on every line ("0 of 4", "0/6", "#1 to 3 of 380"). It reads like a control panel. A permanent sidebar takes a fifth of the screen on pages whose job is reading.

**Visualizers.** Two systems compete:

| System | Count | Problem |
|---|---|---|
| `Visualizer` (real algorithm frames) | about 200 | Right idea, but small, heaps are drawn as a bucket, the queue or stack of a graph walk is missing, colours are not explained |
| Walk-throughs (`FLOWS`, `PLAY_FLOWS`) | 365 | Nearly all are tables or numbered boxes. BFS has no graph, a linked list has no arrows, a clock question is a bar chart. As stills they repeat every table once per step, so one join fills three screens |

A pattern overview shows up to six of them, a Gen AI module up to seven.

## Rules

1. **A picture must earn its place.** It stays only if it shows something words cannot: a structure that changes, an order between several parties, or a quantity the reader can move. A list of steps is written as a list.
2. **Draw the real thing.** A graph is a graph, a heap is a tree over an array, a list has arrows, a system is a map with a request moving through it, a clock is a clock.
3. **One moving picture per idea, one step at a time.** The stage keeps its size, the caption sits next to it, and the only thing that moves is what changed.
4. **Colour has one meaning everywhere** and a legend says it: looking at now, still in play, finished, answer, ruled out.
5. **Every number is computed**, as before.

## The look: a good textbook under a lamp

- **Type.** Literata for headings (drawn for long reading on screens), Figtree for everything else, Geist Mono for code. Body 17px, lesson prose 18px at 1.7, lines up to 66 characters.
- **Colour.** The two surfaces people already study from: a chalkboard at night (soft green-grey charcoal, chalk-white text) and exercise paper by day, in place of blue-black. No pure black or white, body text near 12:1. One quiet denim accent. Green, amber and brick are only for meaning.
- **Shape.** Soft filled surfaces with no outline; space separates things before lines do. 16px cards, 10px controls, round ticks.
- **Words.** Sentences before counters: "4 questions today" rather than four boxes of numbers.
- **Frame.** The sidebar goes. Wide screens get one slim bar: Today, Plan, Learn, Practice, Progress. Phones get the same five as tabs at the bottom, within thumb reach. Learn and Practice open a short menu that says what each place is for. Lesson pages keep their own contents list beside the text.

Routes, features, content, saved progress and the theme picker stay.

## The visualizers

One player for the whole site (`components/viz/`): Back, Play, Next, a scrubber, arrow keys, a fixed stage, a caption and a legend. It replaces the Remotion player, the still pictures and the old player. New or rebuilt stages:

| Stage | Draws |
|---|---|
| graph | bigger nodes, with the queue, stack or heap that drives the walk beside it |
| heap | the tree and its array together; values travel when they swap |
| cells | larger cells, named pointers that slide; height bars for water, histogram and stock problems |
| list | nodes with arrows that really rewire |
| table, tables | one real table, only the changed cells marked |
| map | components of a system, or states of a process, with the message moving along the wire |
| lanes | a sequence chart that builds one message at a time |
| bars, scene | live charts and drawings (clock, compass, circles, trees) |

What stays where:

- **Patterns.** One visualizer per page. All 70 table walk-throughs go, and so do tabs that only repeat another pattern.
- **System Design.** Each chapter's request walks through a real map of the system. Labs stay. Sliders stay only where the quantity is the lesson.
- **CS core.** One of lab, walk-through or slider per chapter, whichever shows the idea best.
- **Aptitude.** Drawn only where a drawing is how you solve it (clock, directions, seating, family tree, Venn, interest curves, motion). Arithmetic keeps its worked examples.
- **Gen AI.** Figures and labs stay. At most one walk-through and one slider per module, and a slider is one live chart, not three copies of it.

`check:other` and `check:genai` keep validating every flow that remains and gain the limits above.

## Order of work

1. Tokens, type, shared classes, frame.
2. Pages: Today, Plan, Problems, Analytics, hubs, lessons, practice, revision, syntax, landing.
3. The player and its stages, then patterns, System Design, CS core, aptitude, Gen AI.
4. Delete what nothing uses. Update checks, tests and CLAUDE.md.
5. All checks, every view in light and dark at 1280 and 375px.

## The notes: written like a tutor

Later request: teach the notes the way three shared chats did (a Gen AI topic, a System Design topic and a data structure). They set the style only; every lesson is original.

Every Gen AI module, System Design and CS core chapter, pattern and topic Overview gets a written lesson in `lib/lessons/<section>/<id>.md`:

1. An everyday intuition first, before any term.
2. Numbered parts, one small idea each, in short sentences. No word is used before it is explained.
3. A formula with every symbol named, then the same formula worked by hand with small numbers.
4. The one picture of the topic, placed where it helps.
5. Code read line by line, with its real output.
6. Common mistakes, a quick question with an answer, and "Simply remember".

The interview-depth text that was there stays below, under "Go deeper". `check:lessons` works out every sum and runs every program with an output. CS core and the Overviews followed in a second pass, and then the five Gen AI reference pages, so all 336 notes now read the same way.
