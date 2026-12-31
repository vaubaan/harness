---
title: Read the documentation in French
status: proposed
actors: [maintainer]
spec: ../spec/coding-agent-harness.md
last_reviewed: 2026-12-31
---

# Read the documentation in French

As a French-speaking maintainer, I want the whole documentation in my
language, figures included, so that I can adopt the project and present it
to my team without translating it myself. English stays the canonical
version ([workflow §6](../workflow/coding-workflow.md#6-languages)).

## Read the README and its figures in French

status: proposed
requires: doc
creates: doc
acceptance:
- A French README sits next to `README.md`, and each one links to the other in its first screen.
- Every figure under `.github/readme/` has a French variant, in its light and dark forms, and the French README shows only those.
- `CONTRIBUTING.md` and `SECURITY.md` have a French version linked from the French README.

## Read the spec and the other pillars in French

status: proposed
requires: doc, pillar
creates: doc
acceptance:
- Every file under `docs/` has a French version, and each French file names the English file it translates.
- `lint` passes on the repository: the French copies are not counted as pillars and trigger no check of their own.
- The rendered `AGENTS.md` and skills stay in English and point to the English files only.
