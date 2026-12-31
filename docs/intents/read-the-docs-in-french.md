---
title: Read the documentation in French
status: proposed
actors: [maintainer]
spec: ../spec/coding-agent-harness.md
last_reviewed: 2026-12-31
---

# Read the documentation in French

As a French-speaking maintainer, I want the documentation that presents
the project in my language, figures included, so that I can adopt it and
show it to my team without translating it myself. English stays the
canonical version, and everything under `docs/` stays in English only
([workflow §6](../workflow/coding-workflow.md#6-languages)).

## Read the README and its figures in French

status: proposed
requires: doc
creates: doc
acceptance:
- A French README sits next to `README.md`, and each one links to the other in its first screen.
- Every figure under `.github/readme/` has a French variant, in its light and dark forms, and the French README shows only those.
- No file under `docs/` is translated, and the rendered `AGENTS.md` and skills stay in English.

## Read how to contribute and report a vulnerability in French

status: proposed
requires: doc
creates: doc
acceptance:
- `CONTRIBUTING.md` and `SECURITY.md` have a French version, linked from the French README.
