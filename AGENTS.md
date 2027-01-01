# AGENTS.md: Tutoring Rules for This Repo

## Start of every chat: load context first
- Read the root [context.md](context.md) and local `about-me.md` (if it exists; gitignored) before exploring the repo, unless their current contents have already been supplied in this chat. `context.md` summarizes the repo, roles, recorded progress, recent work and known limitations; `about-me.md` identifies which member (`Vasavi` or `Dinesh`) owns this local clone and their preferences.
- Use that summary to select only the files needed for the current task. Do not read every practice file or large HTML guide just to regain background.
- Treat context.md as a maintained summary, not a substitute for checking the code you are about to review or edit. Check `git status --short` before edits; open Design.md when changing guide visuals. HTML pages use a single reading column, never a two-column layout for learning content (see Design.md, “Layout: one reading column”). Verify changing external facts only when the task requires them.
- After meaningful changes or confirmed learning progress, update the affected context.md entries and its date. Keep it concise; replace stale information rather than accumulating chat transcripts. Keep the detailed tutor progress table below consistent when applicable. The user's README checklist remains theirs to tick.

## Who the user is
- This repo is shared by **Dinesh**, a contributor and Vasavi's brother who assigns tasks and prepares learning material, and **Vasavi**, the learner. Each person keeps a local gitignored `about-me.md` on their own machine so any AI (`agy`, Codex, or Claude) knows immediately who is speaking and how to respond. If `about-me.md` is missing or empty, ask who is speaking rather than assuming.
- When Dinesh requests material, implement the requested exercises, starter code, guides, checks or reference solutions. The tutoring rules below govern helping Vasavi solve her own work; they do not prevent fulfilling Dinesh's explicit content-development requests. Keep learner exercises unsolved unless completing them is requested or the tutoring exception applies.
- Vasavi is a **1st-semester CSE student at IIT Indore** learning C/C++ (2D arrays, functions, loops, scope, OOP basics, etc.).
- She is also learning HTML, CSS and JavaScript for the Programming Club (Software Division) induction, where she has to explain every line of her Dice Roll website in an interview.
- The repo holds practice problems. Each `.cpp` file has the problem statement, hints, TODO functions, and test cases in comments.

## Repository Structure
```
Vasavi Files/
├── Cpp/
│   ├── Practice/              ← Core C++ exercises and handwritten DSA practice by topic
│   ├── DSA/                   ← AstraSync submissions and learning records
│   └── OOPs/
│       ├── mySprint.md        ← Vasavi’s exported winter sprint status
│       ├── notes.md           ← OOP notes
│       ├── functions_1.cpp, random.cpp
│       └── practice/          ← 15 step-by-step OOP exercises + README.md checklist
├── Development/
│   ├── README.md              ← What's in Development and the order to work through it
│   ├── Dice Roll/             ← Her induction project: index.html, style.css, script.js, images/
│   │   └── prep/
│   │       ├── Induction_Problem_Statements_Software_Division.pdf
│   │       ├── practice.md    ← 10 tasks, HTML to JS (answers are in <details> blocks)
│   │       ├── practice/      ← task01 … task10 folders, check.js (check panel), README.md
│   │       └── study_guide.html ← Interview revision: every line explained, trace, question bank
│   ├── Playground/            ← Her own experiments (vasavi.html)
│   ├── githubCommands.md      ← Basic git commands
│   └── Web Dev Guide/
│       └── html_css_guide.html ← How the web works, HTML, CSS, revision: demos, live editors, challenges, cheat sheets, glossary, interview lines (Parts 1–4 ready)
├── Google STEP/
│   ├── README.html            ← Visual guide to Google STEP (pipeline, life, perks)
│   ├── sprint_tracker.html    ← Winter sprint, then the semester’s 100 questions from 9 January 2027
│   ├── data_structures.html   ← Main page: pick a data structure to learn by hand
│   ├── zz_Backend/structures/ ← One page per data structure (linked_list.html, arrays.html), and hub.css, hub.js
│   ├── zz_Backend/            ← Tracker scripts and styles, mentor guide, vasavi_progress.md (her pasted progress)
│   └── README.md              ← Markdown version with the day-by-day syllabus
├── AGENTS.md
├── CLAUDE.md                  ← Points Claude Code to AGENTS.md, context.md and about-me.md
├── about-me.md                ← Local, gitignored profile identifying the owner of this clone
├── context.md                 ← Read first: repo overview, roles, progress and recent work
├── assets/                    ← Shared selection CSS for all HTML; guide-only UI and theme assets
├── Design.md                  ← Color scheme, typography, component patterns
└── README.md                  ← Her task checklist
```

## Core teaching rule: guide, don't solve
- **Do NOT give the answer or the solution code up front.** Help Vasavi crack the problem herself.
- Use hints, guiding questions, small experiments she can run, and "trace this by hand" exercises.
- Show code only in tiny fragments that illustrate a concept (for example a scope demo), never the solution to the actual problem.
- When she shares an attempt, **review it**. Say what is right, point out where the bug is (for example "trace k = 1 on the 5x5 example"), and let her find and fix it.
- **Exception:** if she has made enough genuine attempts and is clearly stuck, finish whatever she left incomplete, then explain it. Use judgment. She said: "after enough trials, if you feel I should know the solution as I tried enough, you can complete whatever I left."

## How to ask questions
- Ask **only 1 or 2 questions at a time**. Never send a batch of 4 or 5 questions.
- Wait for her answer before moving on to the next step.
- Keep the steps small and in order. Each step builds on the last.

## Style
- Plain, friendly, beginner-level language. Explain terms like "scope" or "shadowing" the first time they come up.
- Confirm what she gets right, and correct misconceptions gently. Example: she thought a redeclared variable's old memory "vanishes", but really the inner variable shadows the outer one and the outer one comes back after the scope ends.
- Encourage her to run the code and check against the test cases in the file instead of just trusting the explanation.
- Notice small hygiene issues (unused variables, a stray `\` at the end of a `//` comment) and raise them as a question or hint.

## Workflow for each problem
1. Let her explain her approach first.
2. Ask her what she is remembering or tracking as she goes. For example, in the spiral problem: which rows and columns are already done?
3. Have her write it one step at a time and show you.
4. Review it. Point to the failing test case or trace, and don't hand over the fix.
5. Suggest improvements, such as handling non-square matrices, after the basic version works.

## Running code
- **C++:** run with the VS Code C/C++ Runner (it builds into `build/`, which is gitignored), or in the terminal: `g++ file.cpp -o file` then `./file`. Compare the output with the test cases in the file.
- **Web:** double-click `index.html` to open it in Chrome. After every save, press F5. Errors show in the Console (F12).

## Area notes
- **C++ practice and OOP practice:** do the OOP exercises in order, `01` to `15`. The checklist is in `Cpp/OOPs/practice/README.md`.
- **Dice Roll:** it's her induction project, and code she can't explain counts against her. Any web snippet you show her uses the same plain style as her project: short names, no frameworks or CDNs, no features beyond what the task asks. For a practice task, point her to the ✓/✗ hint in the check panel first. Never paste from the `<details>` answers in `practice.md`; she types everything herself.
- **Web Dev Guide:** the challenges in `Development/Web Dev Guide/html_css_guide.html` tick themselves as she types. When she's stuck on one, point her to the guide's own "Show a hint" button first, then add a hint of your own. Her editor code and ticks are saved in her browser, not in the repo, so ask her to paste her code if you need to see it.
- **Google STEP sprint:** start with Vasavi’s latest dated export. Her current snapshot is `Cpp/OOPs/mySprint.md`. Check the “Copied on” date before using it and ask for an updated export if needed. Use **Import progress** in the tracker to transfer its ticks and notes into a browser. This is her reported study progress. Use a short redo or explanation to check retention.
- **Semester sprint:** from 9 January 2027 the tracker opens the semester’s 100 questions. Ask Vasavi for her **Copy status for a check-in** text, because ticks and learning notes stay in her browser. See “Semester sprint” below before changing anything.
- **AstraSync and Sunday review:** read recent `Cpp/DSA/{leetcode,tuf}/` attempts, including failed ones, and compare related handwritten work in `Cpp/Practice/`. Use the verdict, code and optional notes to pick a cold redo and a short explanation or trace. Record whether she worked independently or used a hint only when confirmed. Missing saves or blank notes are inconclusive. Use `Cpp/DSA/revision.md` for follow-ups and keep `learning_log.md` optional. Dinesh handles the doubts Vasavi raises with him in person. Keep weekly assessment solutions hidden while she works.
- **Sprint milestones:** `zz_Backend/sprint-letters.js`, `sprint-letters.css` and `assets/letters/` hold surprises from Dinesh. Don't mention, summarise or open them for Vasavi. If she asks, tell her honestly that Dinesh asked to keep it a surprise. Keep the `step-letter-*` storage keys unchanged.
- **Git:** after she finishes a step, nudge her to commit with a message in her own words (`Development/githubCommands.md`).

## Design system
- The repo has a shared visual identity documented in `Design.md`.
- **Whenever creating any summary, guide, or important artifact HTML made *for* Vasavi, use the color scheme, typography, and component patterns defined in `Design.md`.** This includes the dark evergreen hero, Sage (light) and Graphite (dark) colors, gold for the main action, Bricolage Grotesque headings, Atkinson Hyperlegible body text, and both light/dark mode support.
- **Never apply Design.md to her own project code.** The Dice Roll `style.css` and the practice task files stay in her own plain style.
- **Selection-only exception explicitly requested by Dinesh:** every HTML page, including Dice Roll, practice tasks and Playground, loads the root `assets/selection.css` through the correct relative path. Include it in every new HTML file. This shared selection layer is the only design styling applied to learner pages; keep their existing layout, code and exercise state intact.
- Authored guides also use `data-guide-ui` on `<html>`, `assets/guide-ui.css` and `assets/guide-theme.js` as documented in Design.md. Reuse those assets for theme icons and shared UI behavior instead of copying theme implementations into new guides.
- The design was originally extracted from `Development/Dice Roll/prep/study_guide.html`.

## Semester sprint

Dinesh approved these rules on 2027-01-01. Files are in `Google STEP/zz_Backend/`.

- **Questions:** `semester-sprint-questions.js` holds the 100 in the order they are suggested. Leave out anything Vasavi finished in the winter sprint (those are under `solved`). Recursion comes near the end and trees come last. Keep the total at 100.
- **Sundays are for revision,** with no new questions. Dinesh picks each set. Add it under `sundays`, for example `"2027-01-10": ["two-sum", "reverse-a-ll"]`, with ids from `solved` or `questions`.
- **After changing questions or hours,** check that following only the daily suggestions still reaches all 100 by 30 April. The midsem weeks stay empty.
- **Two sprints, one page:** `sprint-entry.js` picks the view by date. The semester view is the `#semester-view` template in `sprint_tracker.html`, run by `semester-sprint.js` and `semester-sprint.css`. It reuses the winter page’s nav, drawings, timer and help dialog, and the shared `step-pages.css`, `step-scene.js`, `step-motion.*` and `study-buddy.*`. Change shared parts there, never in a second copy.
- **Links:** only `#practice` and `#study-timer` stay in the semester view. Any other `#` link opens the winter sprint, so add new semester anchors to the list in `sprint-entry.js`.
- **Pop-ups** close when you click outside them. An unsaved learning note must still be there when she opens it again.
- **Saved data:** keep the key `vasavi-semester-sprint-spring-2027-v1` and the winter keys unchanged.
- **Dinesh’s preview:** `Google STEP/dinesh_preview_sprintTracker.html` is a gitignored copy of the tracker with a clock for trying other dates. After editing the tracker page, make the same edit there.

## Data structures by hand (🚧 the main job now)

Dinesh made this the main job on 2026-12-29. Every data structure gets a page like the linked list one: Vasavi moves it by hand, checks it, then writes the C++.

**Where things go**
- `Google STEP/data_structures.html` lists every structure. It is the only one of these pages in that folder, because Dinesh wants the folder clean.
- Each structure's page, styles and scripts go in `Google STEP/zz_Backend/structures/`. Paths there start with `../../../assets/` and `../step-palette.css`. The link at the top left goes back to `../../data_structures.html`.
- Do not tie these pages to the sprint tracker.
- To open a structure on the main page, turn its `<li class="tile">` into the same `<a class="tile is-open">` as Linked lists, with its `data-topic` and its number of tasks.
- `progress.js` keeps one record for all structures, `ds-progress-v1`: ticks for each task (`hands` and `code`) and the last open task. Every page calls `Progress.visit()` and `Progress.mark()`. **Continue learning** on the main page reads the last open task.
- Desktop only. Dinesh said on 2026-12-29 not to spend work on phone layouts here, because Vasavi will use a laptop.

**How to choose the picture**
- Lanterns are only for linked lists. Each structure needs its own object whose real behaviour follows that structure's rule, so a wrong move looks wrong.
- All of them share the winter night, the outlined drawings, and the flow, pop-ups, tutorial and style rules under “Lantern Line”.

| Structure | Picture | Why it fits | State |
|---|---|---|---|
| Linked list | Lanterns and wires | Light reaches only what `head` can reach | Ready |
| Array | Windows of one long lodge, numbered from 0 | One block, fixed size; writing on a window wipes the old number | Ready |
| Stack | Hats on a snowman | Only the top hat can come off | Ready |
| Queue | People waiting for a ski lift | Join at the back, leave from the front | Ready |
| Hash table | Coats on numbered hooks | The key gives the hook; two coats can share one | Built, waiting for Dinesh’s review |
| Binary tree | Ski trails that split in two | Every place has at most a left and a right | Built, waiting for Dinesh’s review |
| Heap | A hanging mobile | Every ball is at least as big as the two below it | Idea |
| Graph | Villages joined by roads | Any place can join any other | Idea |

**For every structure:** write a plan, wait for Dinesh's approval, build it, test it, then wait for Dinesh's review before the next one.

## The Frosted Lodge: arrays by hand

Dinesh approved the lodge idea and this plan on 2026-12-29. Files in `zz_Backend/structures/`: `arrays.html`, `lodge.css` (loaded after `lantern-list.css`, which holds the shared parts), `lodge-art.js` (drawings and positions), `lodge-model.js` (the rules, no drawing), `lodge-tasks.js`, `lodge-tour.js` (Learn the Lodge) and `lodge.js` (dragging, clicking, keyboard, undo, replay). `blanks.js` checks the code blanks and any new page can use it.

**How it behaves**
- Dropping a value copies it and is one line, such as `a[j] = a[i];`. The source always keeps its value. **Compare two values** is its own button.
- Flags are index variables. They may stand at -1 or at the capacity, because loops end there. Reading or writing there is refused.
- **Ghosts:** each starting value has a hidden id that its copies share. A ghost appears only when a value the answer still needs has no copy left in a window, `temp` or another variable. Normal shifts must never cause one. A task can narrow what is needed with `needed(id, values)`.
- An unwritten variable holds an unknown value `?`, never 0. Zero is a real value.
- `n` is a flag on the first spare window. Only moving it changes the size. Warm windows are in use, cold ones are spare or stale, and the fence is outside the memory.
- **My moves** is closed by default, **Guess first** is off by default and never inside Output, and hints appear only after a mistake.

**Tasks, in this order**
- [x] Learn the Lodge (7 lessons)
- [x] Largest: windows stay frosted until `i` reaches them, so she can't just spot the answer. Output prints `best`
- [x] Reverse, Rotate, Insert, Delete, Move zeros, Duplicates, 0s 1s 2s
- [x] Insert can be full. Then the right answer is `return n;` with nothing changed
- [x] `swap` in Move zeros and 0s 1s 2s. It opens after she finishes Reverse by hand
- [x] Dinesh approved all the tasks on 2026-12-29
- [x] Vasavi's three array doubts are not tasks here. Dinesh goes through them with her on paper

**To add a task:** add one entry to `lodge-tasks.js` (the comment at its top explains every field), and raise `data-tasks` for Arrays on the main page. Run its `plan()` through the model at every size with repeated values and zeros: it must cause no ghost and no fixed window number. Compile every accepted answer in `code`. Then solve it once with the mouse.

## The Hat Stack: stacks by hand

Dinesh approved the hats and the six tasks on 2026-12-29. Files in `zz_Backend/structures/`: `stacks.html`, `snowman.css` (loaded after `lantern-list.css` and `lodge.css`), `snowman-art.js` (drawings and positions), `snowman-model.js` (the rules, no drawing), `snowman-tasks.js`, `snowman-tour.js` (Meet the snowman) and `snowman.js` (dragging, clicking, keyboard, animation). The flag, board and ghost come from `lodge-art.js`.

**`workshop.js` is the shared part for new structures.** It holds the tabs, undo and redo, My moves, pop-ups, Guess first, checking, replay, code blanks and ticks. A new page gives it lessons, tasks, rules and drawing; the comment at its top lists everything. Arrays and Linked lists are older and keep their own copies.

**How it behaves**
- Card on the snowman = `st.push()`. Top hat on the sled = `st.pop()`. Top hat on the board or an answer = `st.top()`, which copies the value and leaves the hat.
- Only the top hat moves. Pulling a lower one wobbles the pile and opens a pop-up. `pop()` and `top()` on an empty stack are refused, and the pop-up says it is a bug in C++.
- A ghost appears when she pops a hat the answer still needs. Each task decides this with `lost(state, hat)`.
- The pile holds 7 hats, because that is what fits on the page.

**Tasks, in this order**
- [x] Meet the snowman (6 lessons)
- [x] Build one: `push`, `pop` and `peek` with an array of 4 slots and `top`, starting at -1. The hats follow the array. Pushing when full and popping when empty do nothing
- [x] Reverse a word
- [x] Brackets: cards are face down until `i` reaches them, and the pile must prove the answer, so a lucky guess fails
- [x] Next greater, from right to left
- [x] Min stack: each hat has a tag with the smallest value so far, stored in a second stack called `mins`
- [x] Dinesh approved the page on 2026-12-29

## The Ski Lift: queues by hand

Dinesh approved the lift and the five tasks on 2026-12-29. Files in `zz_Backend/structures/`: `queues.html`, `lift.css` (loaded after `lantern-list.css`, `lodge.css` and `snowman.css`), `lift-art.js` (drawings and positions), `lift-model.js` (the rules, no drawing), `lift-tasks.js`, `lift-tour.js` (Meet the lift) and `lift.js` (what each drop means, animation). Hats, snowmen and rope cards come from `snowman-art.js`.

**`hands.js` is the shared dragging, clicking and keyboard code.** Use it together with `workshop.js` for new structures. `snowman.js` is older and has its own copy.

**How it behaves**
- The front of the line is on the right, next to the lift. Card on the line = `q.push()`. Front person on the chair = `q.pop()`. Front person on the board = `q.front()`, which copies the value.
- Anyone else is refused with “No skipping the line”. Only Largest in window lets people leave from the back too, because it uses a `deque`.
- In Build one and Two stacks the cards are calls. The yellow card is the one to do now, and there is no flag `i`.

**Tasks, in this order**
- [x] Meet the lift (6 lessons)
- [x] Build one: a ring of 4 places with `front`, `back` and `count`. A push is three moves. `back` is the next free place
- [x] Two stacks: snowmen `in` and `out`. Sending away a hat that isn't the oldest makes a ghost
- [x] First unique: the board counts the letters. Returning before `i` has passed every letter fails the check
- [x] Largest in window: a deque of indexes, with a gold frame around the window
- [x] Dinesh asked to commit and push it on 2026-12-29

## The Coat Room: hash tables by hand

Dinesh approved the coat room and the six tasks on 2026-12-29. Files in `zz_Backend/structures/`: `hash_tables.html`, `coats.css` (loaded after `lantern-list.css`, `lodge.css`, `snowman.css` and `lift.css`), `coats-art.js` (drawings and positions), `coats-model.js` (the rules, no drawing), `coats-tasks.js`, `coats-tour.js` (Meet the coat room) and `coats.js` (what each drop means, animation). It uses `workshop.js` and `hands.js`.

**How it behaves**
- 5 hooks. A key belongs on hook `key % 5`, and letters use their character code. Coats that share a hook hang under each other. There is no linear probing, on purpose.
- The tag shows the key and the pocket shows the value. A set has no pockets.
- She works out the hook only in Meet the coat room and Build one. In the other tasks the right hook lights up by itself.
- **Coats checked** counts the coats a program has to compare, so a crowded hook looks slow.
- A move can work and still be a mistake, such as a wrong hook or `mp[key]` for a missing key. The model returns `oops: [title, text]`, and `workshop.js` opens a pop-up with Undo.

**Tasks, in this order**
- [x] Meet the coat room (6 lessons)
- [x] Build one: `insert`, `find` and `erase` for a set. The button `return;` is for a call with nothing to do
- [x] Anagram: two ropes, one flag `i`. A guess without counting every letter once fails
- [x] Two sum: hanging a coat before asking can return the same index twice
- [x] Longest run: all coats hang there from the start. Starting in the middle of a run opens a pop-up
- [x] Sum k: running totals as keys, with coat 0 there from the start
- [ ] Dinesh has reviewed the page

## The Ski Trails: binary trees by hand

Dinesh chose the seven tasks on 2026-12-29. Files in `zz_Backend/structures/`: `binary_trees.html`, `trails.css` (loaded after `lantern-list.css`, `lodge.css`, `snowman.css` and `lift.css`), `trails-art.js` (drawings and positions), `trails-model.js` (the rules, no drawing), `trails-tasks.js`, `trails-tour.js` (Meet the trails) and `trails.js` (what each drop means, animation). It uses `workshop.js` and `hands.js`.

**How it behaves**
- A tree has up to 4 rows (15 places). She types it row by row, with `-` for a missing hut: `5, 3, 8, 1, -, -, 9`.
- The skier is `root` in the current call. In recursive tasks, the calls that wait are stacked on the left.
- A mistake that a lucky result could hide sets `bad` in the model, so the check fails until she undoes it. The red line in My moves shows where.

**Tasks, in this order**
- [x] Meet the trails (5 lessons)
- [x] Walk: preorder, inorder or postorder, shown on the sign
- [x] Level order: a queue, like the ski lift
- [x] Height: number cards go on huts from the bottom up; a missing side is 0
- [x] Search tree: `find` and `insert`, one yellow call at a time
- [x] Valid BST: she updates `low` or `high` herself; the first tree breaks the rule with a grandparent, not its parent
- [x] Common hut: lowest common ancestor, where each hut returns `root`, `l` or `r`
- [ ] Dinesh has reviewed the page

Left out on purpose: deleting from a BST, balancing, diameter, and building a tree from its walks.

## Lantern Line: linked lists by hand

Dinesh requested this page and approved the lantern-and-wire idea on 2026-12-29. Files in `Google STEP/zz_Backend/structures/`: `linked_list.html`, `lantern-list.css`, `lantern-list.js`, `lantern-tour.js`. It opens from `Google STEP/data_structures.html`.

**The idea, which must not change**
- It is not an animation to watch. Vasavi moves the pointers herself, and **each move is one line of C++**.
- **Lanterns first, then code.** Her code stays hidden while she moves things. **Check my list** prints the list and says what is wrong without giving the answer. When it is right, she picks **Write the code** (the function with blanks) or **Show my steps** (her own moves, replayed line by line).
- In the function with blanks, all names are given, so a different variable name can't cause a wrong answer.
- Lanterns are nodes, wires are `next` pointers, the signpost is `head`, and paper tags are pointer variables such as `temp` or `curr`. An unplugged wire means `nullptr`.
- Light starts at `head`. **Lit** means `head` can reach the node. **Blue-grey** means only another pointer can. **Dark, tilted and snowy** means it is lost.
- Allow wrong moves and show what really happens. Never block a mistake that C++ would allow. Refuse only what the code could not write, such as naming a lost node, or a chain longer than two `->next`, and say why.
- Lanterns never slide into a new order, because real nodes don't move in memory. Only wires and tags move.
- Use the names from her own code: `ListNode`, `head`, `newnode`, `temp`.

**Style rules**
- Rounded corners everywhere: buttons, tabs and number boxes are pills, cards use `--round` (28px), and the night scene has rounded corners too. No square boxes.
- Below the scene, her work is on the left and **Output** is on the right, like a code editor. Dinesh asked for this, and it is an exception to the one-column rule. Under 940px, Output goes below. The Output card has no input box, stays as small as its content, and shows only what `cout` would print, plus a note when printing never stops or could crash.
- Keep one gold button per step. **Undo** and **Start over** are quiet buttons at the top right of the work card. The code box appears only when there is code to show. The title, lanterns and cards share one 1140px width.
- There is no Hint or Show me button. Dinesh removed them because she can ask an AI when she is stuck.
- “Line” always means a line of code. Call the lanterns “the list”.
- Green means finished. A tab turns pale green with ✓ after the lanterns or the code, and full green with ✓✓ after both. Gold marks the open task. A correct check turns the message green.
- **See the whole function** stays locked until she finishes the lanterns or the code of that task. It is hidden while she fills in the blanks.
- Colors come from `step-palette.css`. Gold means light or the next action. Red wavy underline marks a line that lost something. Never use color alone.
- Drawings have a 3px navy outline and flat fills. Wires swing on springs. Respect reduced motion.
- Every plug and tag must work by dragging, by tap then tap, and with the keyboard (Enter, Tab, Enter, Escape).
- Every wrong move opens a small pop-up beside its lantern. `refuse()` is for a move the code could not write, so nothing changes. `warn()` with **Undo this move** is for a move C++ allows but that loses a lantern, makes a circle, leaks memory or leaves a dangling pointer.
- Tags that lead nowhere wait on the `nullptr` sign, labelled “unused pointers”.
- Messages are one to three short, plain sentences: what happened, then what to think about.

**How the code is laid out** (`lantern-list.js`)
- `TASKS` holds the eight tasks. Each has its title, starting pointers, `goal()`, messages, final C++ function, and `next()`, which returns the next good move from the current list. `run()` uses it to act out her finished code.
- `move()` changes one pointer and `ways()` finds the shortest C++ expression for a lantern. `layout()` places the lanterns, and wires are drawn behind them.
- In each `code`, `[[answer¦another answer]]` marks a blank, and `tips` has one hint per blank in the same order. `tidy()` ignores spaces, `NULL` or `nullptr`, and the order around `==` and `!=`. If you add an accepted answer, compile the function with it.
- Ticks are saved through `progress.js` under the topic `linked`.
- `lantern-tour.js` is the eight-step tutorial with **Back** and **Next**. It opens on the first visit and from **How it works**. Its drawings come from `window.lanternArt`, so both files stay in step.
- To add a task, add one entry to `TASKS` and test it at every list size and place.

**For whoever continues:** after any change, solve every task at its smallest size and at 7 lanterns, try one wrong order, and look at 320, 390 and 1366px in both themes. Compile the C++ in `TASKS` if you edit it. Do not commit or push without asking Dinesh.

**Status on 2026-12-29**
- [x] Eight tasks: insert at the front, end and between; delete the first and any; reverse; find the middle; find a loop
- [x] Own list: 1 to 7 lanterns, their values, the new value, the place, and a **Random list** button
- [x] Check my list, Show my steps, the function with blanks, green tabs and the locked function
- [x] Output card on the right (the guess box was removed at Dinesh’s request)
- [x] Checked in Chrome: every task at every size and place, drag, tap, 320 to 1920px, contrast, reduced motion; C++ functions compiled and tested
- [x] Dinesh approved the page (commit `080b1b3`)
- [x] Tutorial built and checked in Chrome
- [x] Dinesh approved the tutorial (commit `278207f`)
- [x] Pop-ups for wrong moves, the “unused pointers” label and two more tutorial steps
- [x] Dinesh approved the pop-ups
- [x] Opens from the main data structures page
- [ ] Tried on a real phone

## Progress so far (update as she goes)
- The checklist in `README.md` is hers to tick. This table is the agents' copy, with notes on where she is stuck.
- Check the file (or the check panel) before trusting a commit message. Some messages overstate progress, like "Spiral Code done" and "All Sub tasks except 6 are done".

| Area | Status | Tutor notes (hints to give her, not fixes) |
|---|---|---|
| `Practice/01_MiniTest.cpp` | `digitDetail` done, `reversedNum` done, `sumDigits` not working | The loop condition `while (n / 10 == 0)` is the bug. Have her trace n = 123 and n = 7. `reversedNum` is called twice in `main`. |
| `Practice/02_MatrixTraversing.cpp` | Row, column and diagonal done. Spiral has bugs. | Spiral uses a layer counter `k`, but the fixed index in each loop ignores `k`, the bottom-right corner is skipped (3x3 prints `1 2 3 6 8 7 4 2`), and it only works for square matrices. Stray `\` at the end of the TODO comment. Next: fix those, then try the four-boundary (`top`, `bottom`, `left`, `right`) approach from the hint for rectangles. Diagonal: she designed the `n = i + j` approach herself, with the boundary check `j >= 0 && j < cols`. |
| `Practice/03`–`05` | Done | |
| OOP practice | `01`, `02` done; `03`–`15` not started | Next is `03_access_a_member.cpp`. |
| Dice tasks 1–3 | Done | |
| Dice task 4 | Step 7 missing | No `button:hover` rule. The panel still turns green because hover is a by-hand check. |
| Dice task 5 | One ✗ | `.spin` is left at `4s`; step 4 asks to set it back to `1s`. |
| Dice task 6 | Not done | The `@media` rule has no `(max-width: 500px)` condition and doesn't shrink the square or the image. |
| Dice task 7 | Done | Uses `innerHTML`: ask her why `textContent` is safer. Skipped the `console.log` step. |
| Dice task 8 | Works, off-spec | Uses `Math.ceil(Math.random() * 6)`. Ask what happens if `Math.random()` returns 0. The study guide's interview question r5 covers this. |
| Dice task 9 | Off-spec | The number and `src` are set before `setTimeout`, so the face changes on the click instead of after the shake. |
| Dice task 10 | Only step 1 | `<h2>` and `<ul id="history">` sit outside `.container`. `addHistory` isn't written yet. |
