---
description: Update the site to match the latest design in design/redesign/index.html
argument-hint: "[optional notes about what changed]"
---

The design source of truth is `design/redesign/index.html`, a standalone HTML
page exported from my Claude design canvas. It has just been updated. Bring the
Next.js frontend in `frontend/` in line with it.

Notes from me about this change (may be empty): $ARGUMENTS

## 1. Find what changed in the design

- Run `git diff -- design/redesign/index.html` to see what changed since the
  last commit. If the file is untracked or the diff is empty, compare the
  design against the current components directly.
- Summarise the changes as a short list before editing anything: which
  sections changed (Nav, Hero, Statement, Work, Process, Experience, Toolkit,
  MoreProjects, Footer, Agent dock/panel), and what changed in each (copy,
  layout, colours, animation, new elements).

## 2. Update only what changed

- Map each change to its component in `frontend/src/components/` (Hero.tsx,
  Work.tsx, work/ProjectCard.tsx, work/Thumbnails.tsx, Process.tsx,
  agent/AgentDock.tsx, agent/AgentPanel.tsx, etc.). Text and lists live in
  `frontend/src/data/*.json`: change copy there, not in components.
- Follow the existing conventions: TypeScript, Tailwind, the existing tokens
  in `globals.css` / `tailwind.config.ts`, and next/font for fonts. Don't
  paste the design's raw HTML or inline styles in; translate them.
- Leave everything the design didn't change exactly as it is.
- New animations: copy the keyframes, and keep `prefers-reduced-motion`
  support.

## 3. Things the design file must never overwrite

- **The agent.** The design's chat uses a scripted `reply()` function for the
  preview only. The real agent goes through `frontend/src/lib/agent.ts` and
  `backend/`. Keep that wiring; take only visual and copy changes from the
  design. If the design's copy describes agent features the backend doesn't
  have (for example phone callbacks), tell me instead of adding them.
- **Icons** in `frontend/src/app/` (favicon.ico, icon.png, apple-icon.png):
  only replace them if the design folder's icon files changed.
- The `email-triage` route and anything in `backend/`.

## 4. Check it

- Run `npm run build` in `frontend/` and fix any type or build errors.
- Start the dev server and compare against `design/redesign/index.html` at
  1440px and 390px wide. Fix differences in the sections you touched.

## 5. Report

Tell me in a few lines what changed in which files, anything you left out on
purpose (and why), and anything I should check by eye. Don't commit; I'll
review the diff first.
