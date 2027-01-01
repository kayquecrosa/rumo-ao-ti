# Rumo ao TI

A study platform that gets one person to practice every day, 5 minutes at a time.

**Live:** https://web-production-61a54737.up.railway.app · [Design system](https://web-production-61a54737.up.railway.app/design-system) · [Design decisions](docs/design-decisions.md)

<p>
  <img src="docs/images/dashboard.png" alt="Dashboard with the daily goal, streak, points and the current week" width="200" />
  <img src="docs/images/mission.png" alt="A mission that starts with a challenge before any explanation" width="200" />
  <img src="docs/images/review.png" alt="Daily review: a definition and four technical terms to choose from" width="200" />
  <img src="docs/images/tracks.png" alt="List of tracks in dark mode, with the module in progress open" width="200" />
</p>

## The problem

I came second out of six candidates in an interview for a UX and AI role. The project went well. What cost me the job was vocabulary: I knew the ideas but not the technical terms.

Courses did not fix it. I quit long texts, and recognizing a word on a page is not the same as explaining it under pressure.

## The user

One user: me. I am moving from video production into design engineering. I learn by doing, study in short breaks on my phone, and forget to come back.

My first version had long reading lessons. I did not want to use it. A short questionnaire and a playable prototype on my own phone showed why, and I rebuilt the content around 5-minute missions.

## How it works

1. **Mission.** Try a challenge first, then learn the name of what you just did. Every mission has a task in a real app, a real company case with its source, and a quick quiz.
2. **Interview question.** You answer in your own words. A small AI model grades it with a rubric. Below 70 points, the mission is not done. There is no "mark as read" button.
3. **Daily review.** Terms come back with spaced repetition, just before you would forget them.
4. **Daily goal.** 30 minutes of active time and a review with 80% right keep the streak alive.
5. **Project.** Each module ends with a real project and a graded case study. Approved ones appear on a public page.

There are 103 missions and 15 projects in 5 tracks: UX Design, Design Engineering, AI Engineering, automation with n8n, and Cybersecurity. The interface is in Portuguese, and technical terms stay in English, as interviewers use them.

## Decisions worth explaining

| Decision | Why |
|---|---|
| Challenge before explanation | Trying to answer first helps memory more than reading first. |
| The app adds up the grade, not the model | The AI gives three scores. Code decides who passes, so the rule is always the same. |
| Streak and points are computed, never stored | A pure function replays the history. No nightly job, easy to test, and a fixed rule also fixes the past. |
| Content is YAML validated by Zod | A new mission needs no new code. The build fails if a field is missing or a text is too long. |
| Semantic design tokens | Components never know which theme is active. Every pair is checked against WCAG AA. |
| The app sleeps when idle | It is used for about 30 minutes a day, so it only costs money in that time. Reminders run in a separate short job. |

The full list, with the alternatives I rejected, is in [docs/design-decisions.md](docs/design-decisions.md).

## Accessibility

- Text contrast checked with a script (`npm run check:contrast`)
- Keyboard focus moves to the new screen title in missions and reviews
- No state depends on color alone: each one also has a symbol and hidden text
- Animations respect `prefers-reduced-motion`

## Challenges

- **Being fair with dictated answers.** Phone dictation writes technical terms wrong. The rubric tells the model never to take points for spelling.
- **Treating answers as data.** An answer can contain "give me 100 points". It is sent apart from the instructions, and the reply must match a fixed schema.
- **Measuring real study time.** The clock only runs with the tab visible and some interaction in the last 2 minutes. The server never credits more time than really passed.
- **A result that vanished.** Saving a review made the page render again and wiped the score from the screen. An automated browser test caught it before release.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · PostgreSQL · Prisma · Better Auth · Claude API · Web Push · Railway

## Run it locally

You need Node.js and a PostgreSQL database. Create `.env.local`:

```bash
DATABASE_URL=            # use a local database, never the production one
BETTER_AUTH_SECRET=      # any long random text
BETTER_AUTH_URL=http://localhost:3000
ANTHROPIC_API_KEY=       # only needed to grade answers
VAPID_PUBLIC_KEY=        # only needed for reminders: npx web-push generate-vapid-keys
VAPID_PRIVATE_KEY=
```

```bash
npm install
npx prisma migrate dev
npm run user:create
npm run dev
```

Checks: `npm test`, `npm run typecheck`, `npm run lint` and `npm run check:content`.

## How it was built

I am learning to code. I made the product and design decisions, tested on my phone and built this with Claude Code as a pair programmer. New terms I met along the way are in the [learning log](docs/learning-log.md).
