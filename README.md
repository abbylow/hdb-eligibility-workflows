# HDB Purchase Eligibility Checker

A web app that checks your eligibility for HDB flats in Singapore — covering BTO, Resale HDB, Executive Condominiums, and CPF/HDB housing grants.

Built as a learning project to explore **Claude Code Workflows**: multi-agent orchestration where Claude plans, generates, and evaluates its own work in a loop.

---

## What It Does

Enter your profile — citizenship, age, marital status, income, property history — and instantly see:

- Which housing schemes you qualify for (BTO, Resale HDB, EC)
- Which sub-scheme applies (e.g. Public Scheme, Singles Scheme, Joint Singles)
- Which CPF/HDB grants you're eligible for and the estimated amounts (EHG, Family Grant, PHG, Singles Grant, etc.)

---

## How It Was Built

This project was built entirely by Claude Code using a **multi-agent workflow** with a `planner → generator → evaluator` loop.

### The Prompt

> *"I want to build a web app to show HDB purchase eligibility based on user's condition. I want the workflows to run in the loop of planning → generating → evaluating."*

### The Workflow

A single `ultracode` invocation launched a 5-phase, 15-agent workflow:

```
Phase 1 — Research
  4 agents run in parallel, each scraping HDB.gov.sg for a specific domain:
  BTO rules · Resale rules · EC rules · CPF/HDB grant rules

Phase 2 — Plan + Scaffold  (parallel)
  Plan agent     →  synthesises research into hdb-rules.json + TypeScript types
  Scaffold agent →  runs create-next-app, initialises shadcn/ui

Phase 3 — Generate  (parallel)
  4 agents write source files simultaneously:
  eligibility-engine.ts · EligibilityForm.tsx · EligibilityResults.tsx · page.tsx + layout.tsx

Phase 4 — Evaluate  (parallel)
  TSC type-check agent  →  runs npx tsc --noEmit, flags errors
  Code review agent     →  reads all generated files, checks for logic and import issues

Phase 5 — Fix
  One agent per critical/major issue found in Phase 4 — surgical edits only
```

The workflow auto-fixed 2 issues before returning control.

### Stack

- **Next.js 16** (App Router, Turbopack)
- **TypeScript**
- **Tailwind CSS v4**
- **shadcn/ui** (Base UI components)
- **Bricolage Grotesque + Inter** — fonts inspired by [Astroship](https://github.com/surjithctly/astroship)

### Eligibility Data

Rules are sourced from [HDB.gov.sg](https://www.hdb.gov.sg) and stored as a static config file at `src/config/hdb-rules.json`. The file was scraped and structured by the research agents during Phase 1.

---

## Getting Started

```bash
nvm use 20
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Note:** Node.js 20+ is required. Next.js 16 does not support Node 18.

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx               # Main page — wires form ↔ engine ↔ results
│   └── layout.tsx
├── components/
│   ├── EligibilityForm.tsx    # Multi-section user input form
│   └── EligibilityResults.tsx # Scheme cards + grants breakdown
├── lib/
│   ├── eligibility-engine.ts  # Pure TS function: profile → eligibility result
│   └── types.ts               # Shared TypeScript interfaces
└── config/
    └── hdb-rules.json         # All eligibility rules and grant tiers
```

---

## Disclaimer

This tool is for informational purposes only. Eligibility rules change — always verify against the official [HDB website](https://www.hdb.gov.sg) before making any decisions.
