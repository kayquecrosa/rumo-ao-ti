# Design Decisions

Each entry records what was decided, the alternatives considered and why.

## 001. Interface language: Portuguese with English technical terms

- **Decision:** The UI and lesson content are written in Portuguese. Technical terms stay in English, always followed by a short Portuguese explanation.
- **Alternatives:** Full English UI (better for international recruiters, harder to learn from); full Portuguese including terms (easier, but does not train the vocabulary asked in interviews).
- **Why:** The goal is to learn the concepts deeply and to recognize the terms exactly as interviewers use them. Code, commits and README stay in English for portfolio readers.

## 002. Installable web app (PWA) from the start

- **Decision:** The site ships with a web app manifest and icon in the first stage, so it can be added to the iPhone home screen.
- **Alternatives:** Native app (out of scope for v1); adding the manifest only in the push notifications stage.
- **Why:** Daily study happens on the phone, and the home screen widget plus Web Push on iOS require the site to be installed.

## 003. Color palette: "Energia" (warm orange accent)

- **Decision:** Brand accent is orange (`#c2410c` in light mode, `#fb923c` in dark mode) on warm neutral backgrounds (stone and cream). Success (green) and danger (red) are fixed semantic colors.
- **Alternatives:** "Foco" (indigo accent, calm and corporate); "Terminal" (teal accent, technical, close to the success green).
- **Why:** The product's core job is building a daily habit. A warm, energetic accent ties the brand to the streak flame, the main motivation mechanic. All text and background pairs pass WCAG AA (lowest pair: success badge in light mode, 4.6:1).

## 004. Typeface: Inter

- **Decision:** Inter for all UI text, loaded with `next/font` (self-hosted, no layout shift).
- **Alternatives:** Geist (modern, already installed); Plus Jakarta Sans (rounded, friendlier).
- **Why:** Inter was designed for screens and stays readable at small sizes, which matters on a phone. It has tabular numbers for XP, minutes and streak counts, and it is the industry default, so the focus stays on content.

## 005. Two-layer token architecture

- **Decision:** Tokens live in `src/styles/tokens.css` in two layers: primitive tokens (raw values, like `--orange-700`) and semantic tokens (roles, like `--accent`). Tailwind only exposes the semantic layer, and its default palette is removed.
- **Alternatives:** Use Tailwind's default palette directly (`bg-orange-700`); a single layer of tokens.
- **Why:** Components describe intent, not raw values. Dark mode is a swap of semantic tokens, with no `dark:` classes in components. Removing the default palette makes it impossible to use an off-system color by accident.

## 006. Theme toggle with three options and no flash

- **Decision:** A segmented control with Automatic, Light and Dark. Automatic follows the system setting. The choice is saved in `localStorage` and applied by a tiny inline script in `<head>`, before the first paint.
- **Alternatives:** Only follow the system (no user control); a two-state light/dark switch (loses "follow system"); a cookie read on the server (would make every page dynamic).
- **Why:** People study at night and may want dark mode even with a light system theme. The inline script prevents a flash of the wrong theme (FOUC). The control is a native radio group, so keyboard arrows and screen readers work without extra code.

## 007. Automated contrast check

- **Decision:** `npm run check:contrast` reads `tokens.css` and tests every text and UI pair against WCAG AA in both themes. It also fails if the two copies of the dark theme drift apart.
- **Alternatives:** Manual checks in a browser tool, once.
- **Why:** Colors change over time. An automated check turns accessibility from a one-time review into a rule the project enforces.

## 008. Authentication library: Better Auth

- **Decision:** Better Auth with email and password, a single user, and public sign-up disabled.
- **Alternatives:** Auth.js v5 (the original plan); a hand-written session with bcrypt and a signed cookie.
- **Why:** Auth.js v5 is still in beta and, since its team joined Better Auth in 2025, only receives security fixes. Better Auth is actively maintained, recommended by the Auth.js team for new projects, and ships password hashing, sessions and a Prisma adapter. Writing auth by hand teaches a lot, but security mistakes are easy to make and hard to notice.

## 009. Route protection: deny by default, checked twice

- **Decision:** `src/proxy.ts` sends every request without a session cookie to `/login`, except an explicit list of public paths. Protected pages also call `requireUser()`, which validates the session in the database.
- **Alternatives:** Protect only a list of private paths (allow by default); check only in the proxy.
- **Why:** With deny by default, a new page is private unless someone decides otherwise, so forgetting a rule fails safe. The proxy check is fast but only sees that a cookie exists. The real validation lives in one Data Access Layer function, so the security rule is in one place (defense in depth).

## 010. Login hardening

- **Decision:** Public sign-up is disabled, the user is created from the terminal with a hidden password prompt, passwords need 11+ characters, sign-in is limited to 5 attempts per minute per IP, the error message is the same for a wrong email or a wrong password, and the post-login redirect only accepts paths inside the site.
- **Why:** Each rule closes a common attack: fake accounts, brute force, user enumeration and open redirects. The password never passes through code, chat or files, only its hash is stored.

## 011. Infrastructure as Code and automatic migrations

- **Decision:** Railway service settings live in `.railway/railway.ts`. Before each deploy, Railway runs `npm run db:deploy` (`prisma migrate deploy` with the version pinned in the project, never one fetched by `npx`), so the production database always matches the schema. Secrets stay in Railway variables, outside the repository.
- **Alternatives:** Configure everything by hand in the Railway dashboard; run migrations inside the start command; the older `railway.json` format (deprecated by Railway).
- **Why:** Infrastructure written as code is versioned, reviewable and reproducible. A pre-deploy migration fails before the new version goes live, so a broken migration never takes the site down.

## 012. Patched transitive dependency with an npm override

- **Decision:** `package.json` forces `effect@3.22.6` (used by the Prisma CLI) through `overrides`.
- **Alternatives:** `npm audit fix --force`, which would downgrade Prisma to version 6 and break the setup; ignoring the warning.
- **Why:** Version 3.20.0 has a high severity ReDoS advisory. 3.22.6 is the patched release in the same major version, and Prisma was verified to work with it (validate, generate, migrate status).

## 013. Cost control: serverless app with a resource ceiling

- **Decision:** The `web` service sleeps when idle (`sleepApplication`) and is capped at 1 vCPU and 1 GB of memory, set in `.railway/railway.ts`. Background jobs must not keep the app awake.
- **Alternatives:** Always-on service (instant loads, pays 24 hours a day for a few minutes of daily use).
- **Why:** This is a personal app used for about 30 to 60 minutes a day. Sleeping trades a few seconds on the first load (cold start) for paying only while it is in use. The ceiling guarantees a bug can never create a large bill.

## 014. Lesson layout: step by step, with a full view

- **Decision:** A lesson is a sequence of short screens (objective, explanation, example, key terms, flashcards, interview exercise) with a fixed "Continuar" button, like a mobile learning app. A "Ver aula inteira" button shows everything on one page for review.
- **Alternatives:** One long scrolling page (good for review, weak sense of progress); tabs with a bottom sheet (more elements on a small screen).
- **Why:** Most theory is studied on the phone. One idea per screen keeps focus and gives a sense of progress on every tap, which supports the daily habit. The full view keeps quick review possible.

## 015. Content as MDX files validated at build time

- **Decision:** Tracks, modules and lessons live in `/content/tracks` as YAML and MDX files. Lesson metadata (objective, key terms, exercise) is in the frontmatter and validated with Zod. Folder and file names start with a number that sets the order. Key terms in the text use a `<Term>` component.
- **Alternatives:** Lessons in the database with an admin screen (more work, content not versioned); a headless CMS (external service and cost).
- **Why:** Content is versioned in Git and easy to edit. The build fails with a clear message when a lesson is missing a field, uses an em dash, repeats a slug, defines a term twice or references a term that does not exist. Lesson pages are generated at build time, so they load instantly.

## 016. Every key term has depth, not just a definition

- **Decision:** Each key term has two screens. "O que é" shows a short definition, a diagram when the concept is visual, why it exists and when to use it. "Na prática" shows how to use it, step by step, a concrete example and the source. The content validation requires all of these fields. Questions and explanations are in Portuguese; only technical terms stay in English.
- **Alternatives:** One-line definitions in a list (fast to write, easy to memorize, hard to apply in an interview).
- **Why:** Requested by the learner after the first lesson. In an interview, knowing a definition is not enough: you need to explain why a practice exists, when you would use it and give an example. Diagrams are SVG with design tokens, so they follow light and dark mode and have text alternatives for screen readers.

## 017. Navigation for the installed app

- **Decision:** Private pages share a layout with a top navigation (Painel, Trilhas), the home page has an "Entrar" button, and the installed app starts at `/dashboard`.
- **Why:** An app added to the iPhone home screen has no address bar and no browser back button. Without links on every page, the user was stuck on the home page.

## 018. Full page load after sign in and sign out

- **Decision:** After a successful sign in or sign out, the app navigates with `window.location.assign` instead of the client router.
- **Alternatives:** `router.replace` plus `router.refresh` (the Next.js default for in-app navigation).
- **Why:** A real bug on the phone: the home page prefetched `/dashboard` before login and cached the redirect to `/login`. After signing in, the client router reused that cached redirect and the user was stuck on the login screen with a spinning button. A full page load always asks the server again with the new session cookie. On sign out, it also clears private pages from the client cache. The lint rule against this is disabled on that line with the reason.

## 019. Glossary with search in Portuguese and English

- **Decision:** `/glossario` lists every key term with a search that ignores accents and case. Each term can have `aliases` (usually its Portuguese name). Matches in the name or alias come first, then the definition, then the full explanation. "Ver mais" uses the native `<details>` element.
- **Alternatives:** Search only the English term (fails for "protótipo"); a search library with fuzzy matching (extra dependency for 19 terms).
- **Why:** The learner thinks in Portuguese and is learning the English terms, so the search must work in both. A browser test showed that searching "prototipo" did not return "prototype" first, which led to aliases and ranking. `<details>` is accessible by keyboard and screen reader without extra code.

## 020. Missions instead of reading lessons

- **Decision:** Content moved from long MDX lessons to 5-minute missions in YAML, one per key term. Each mission has 8 screens: hook, challenge first (tap the problem on a fake screen, choose, or put in order), a concept of at most 220 characters, a task in a real app on the phone, a real company case, a yes-or-no quiz, the interview "boss" question with a model answer, and an end screen with XP. The full explanation stays in a collapsed "Saiba mais" and in the glossary. The MDX setup was removed.
- **Alternatives:** Keep the lessons and add narration (paused earlier); curated videos; shorter text lessons.
- **Why:** User research with the only user. A short questionnaire showed he learns by doing, studies in short breaks on phone or computer, likes everyday apps, company stories and games, and quits because of long text and forgetting to come back. A playable prototype was tested on his phone and approved before the rebuild. Text limits are enforced by the content schema, and challenges are data-driven, so a new mission needs no new code.
- **Also:** The type scale gained two steps (4xl, 5xl) with the same 1.25 ratio for big numbers, instead of off-scale sizes.

## 021. A mission is done only when the boss answer passes

- **Decision:** The boss question is answered in writing (or with the phone's dictation) and graded on the server by a small Claude model (`claude-haiku-5-5`) with the mission's rubric: technical terms (0 to 40), concept (0 to 40) and clarity (0 to 20). 70 points pass. Every attempt is saved in `mission_attempt`; passing creates one row in `mission_completion`, with the XP earned the first time. The model gives the three scores, and the app adds them up and decides who passes.
- **Alternatives:** Keep "I answered out loud" (no proof, against the main rule of the project); a multiple choice check (trains recognition, not recall); a larger model (better nuance, higher cost, not needed for short answers with a rubric).
- **Why:** Failing to recall and use terms under pressure is what cost the interview. The feedback shows what was missing and a model answer, and the text stays in the field for the next try. If the API fails or the reply has an invalid shape, nothing is saved and the attempt does not count. A limit of 10 gradings a day protects against bugs and loops.
- **Privacy:** Only the question, rubric and answer are sent to the API, never the name or email.

## 022. Drawings described as data, and five complete tracks

- **Decision:** All five tracks are written: 85 missions in 12 modules. New missions describe their drawing in YAML (`visual`) with one of three shapes: `flow` (steps with arrows), `parts` (items with no order) and `compare` (two sides). One component draws all of them. The hand-made SVG diagrams of the first module stay.
- **Alternatives:** One SVG per term (66 more components to write and maintain); images (heavy, no dark mode, no text for screen readers).
- **Why:** The shape carries meaning: arrows are only used when order matters. The drawings are real HTML lists and text, so they follow the theme and are read by screen readers. In the tracks page, only the module in progress starts open, because 85 rows at once made the page too long on a phone.
- **Content rule:** every company case has a source, and a case that could not be confirmed was rewritten or replaced.

## 023. Streak, freeze and XP are computed from history

- **Decision:** The database stores only what happened: study time per day, reviews, missions and projects. A pure function (`computeGame`) replays those days and returns the streak, the freeze, the XP and the current week.
- **Alternatives:** Counters in the database, updated by a job at midnight (costs money every night, and a missed run leaves wrong numbers).
- **Why:** No scheduled job, and the rules are covered by tests that need no database. Changing a rule also corrects the past.
- **Rules chosen for missions:** the weekly goal stays at 3 missions (an approved project also covers the week). A mission keeps the XP earned while playing, plus 5 when the boss passes on the first try. The 7-day streak bonus is 35 XP (5 for each day). The first day and a first partial week are never charged.

## 024. Daily review with Leitner boxes

- **Decision:** Every finished mission adds one card. A review has up to 10 cards, the most overdue first. A right answer moves the card up a box (2, 4, 7, 15, 30 and 60 days), and a wrong one brings it back tomorrow. Only the first answer of the day moves a card or gives XP.
- **Alternatives:** The SM-2 algorithm used by Anki (asks the user to rate how hard each card was, one more decision per card); random cards (no memory benefit).
- **Why:** Simple to explain and to test. The card shows the definition and asks for the term, because missing the word was the real problem in the interview. Wrong options come from the same module, so similar terms must be told apart.

## 025. Active time is measured in the browser and limited on the server

- **Decision:** A small component counts time only while the page is visible and there was an interaction in the last 2 minutes. It sends at most one request a minute and nothing while idle. The server never adds more than the time that passed since the last request.
- **Alternatives:** Time between opening and closing the page (counts a forgotten tab); an analytics service (cost and privacy).
- **Why:** The goal must be honest to be worth keeping, and an idle tab must not keep the server awake.

## 026. Module projects graded from the case study

- **Decision:** Each module ends with a project defined in `project.yaml`. The delivery is a link and five short texts: problem, process, decisions, result and learnings. The model scores them and checks each item of the list. Passing needs 70 points and the whole list. Three projects are marked as main portfolio pieces.
- **Alternatives:** Let the model open the link (slower, more expensive, and the server would fetch addresses typed by a user); no grading (against the main rule of the project).
- **Why:** Writing a case study is itself interview practice. The page says clearly that the model reads only the text. Before publishing, the person chooses if the project is public and is reminded not to include client data.

## 027. Reminders in a separate short job

- **Decision:** A Railway cron service runs a script that reads the database, sends the push and exits. There are at most 3 reminders a day (20:00, 21:30 and 23:00 in São Paulo), only if the goal is not met.
- **Alternatives:** A cron that calls the web app (wakes it and keeps it on for several minutes each time); a timer inside the app (never sleeps).
- **Why:** The job is billed only for the seconds it runs. Railway can start a run a few minutes late, so the script accepts a 25-minute window. The service worker only shows notifications and does not cache pages, so the app is never out of date. The server only sends to known push services, which blocks requests to other addresses.

## 028. Plan coverage check and 18 more missions

- **Decision:** The content plan in `CLAUDE.md` was compared with the 85 missions, topic by topic. UX and Cybersecurity were complete. 18 missions and 3 modules were added: component variants, Figma Dev Mode and motion; UX of AI products; and, for n8n, no-code and low-code, iPaaS, executions, HTTP methods, OAuth, expressions, Code node, Merge, Loop, AI Agent node, chat models and vector stores. The total is 103 missions in 15 modules, each with a project.
- **Alternatives:** Mention these topics inside existing missions (no practice, no review card and no interview question for them).
- **Why:** The n8n track had the largest gap, and it is often asked for in AI jobs. Two missions (agent memory and human in the loop) moved to the new modules, where they fit better. Progress is saved by mission slug, so moving a file never loses it.

## 029. First real project test: missions first, and the grader sees the address

- **Decision:** The project page shows a card with the progress in the module and a button to the next mission while there are missions left. The form stays open. The grader now receives the address of the link, without the query string.
- **Alternatives:** Lock the project until every mission is done (blocks someone who already knows the topic); let the model open the link (see 026).
- **Why:** In the first real use, a project was sent before any mission, because nothing on the page explained the order. The feedback also asked for the name of the app, although it was clear from the link. An address identifies the product but never counts as evidence of the work.

## 030. Grading calibrated with about 1,000 real corrections

- **Decision:** The grader prompt now has score ranges for each criterion and grades against what the screen asks for: two or three sentences, the expected terms and one example. Extra details can appear in the feedback but do not lower the score.
- **Alternatives:** Lower the passing score from 70 (weak answers would pass too); ask for longer answers on the screen (harder on a phone, and the goal is to speak briefly).
- **Why:** An eval with the real model showed that vague, off-topic, copied-instruction and term-list answers always failed, but 39 of 103 short and correct beginner answers failed too, because the model wanted details that the screen never asked for. With the same kind of answers, most now pass, and the ones that fail usually skip the expected terms. Confident but wrong answers still fail in almost every case. The answers were written by a model, so real use can still show new problems.

## 031. One try in the challenge, and a visible study step

- **Decision:** The opening challenge accepts one answer. After a mistake, the screen marks the right answer, explains it, gives no XP and lets the learner continue. The opening screen lists the four steps (challenge, study, practice, interview), and the explanation screen is now labeled as the study part.
- **Alternatives:** Keep asking until the answer is right (the previous version: people can click on everything until it works, which teaches nothing); lose points after a mistake (punishes guessing before learning, which is the purpose of the challenge).
- **Why:** In real use, the learner noticed that the retry could be cheated, and also asked where the studying was. Trying before reading only works when the screen says that mistakes are expected and that the explanation comes next.

## 032. Missions continue where the learner stopped

- **Decision:** The screen, the XP and the draft answer are saved in the database on every step. The mission opening offers to continue or to start again. A question that was already answered counts as done, so coming back is not a second try. The saved position is deleted when the mission is finished.
- **Alternatives:** Save only in the browser (simpler, but a mission started on the computer would not continue on the phone); jump straight to the saved screen (confusing some days later, with no way to start again).
- **Why:** In real use, a window was closed in the middle of a mission and everything was lost. Short breaks are how this learner studies. The cost is one small request per step, and only while the site is already awake.
