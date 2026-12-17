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
