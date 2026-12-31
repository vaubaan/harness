---
title: Use the context for another kind of work
status: proposed
actors: [maintainer]
spec: ../spec/coding-agent-harness.md
last_reviewed: 2026-12-31
---

# Use the context for another kind of work

As a maintainer of a project that is not only software, research first,
I want pillars made for my kind of work, with the same pointers, checks
and views, so that my agents share one context there too.

## Ship the pillars of a kind of work as a pack

status: proposed
requires: pillar
creates: pack, kernel
acceptance:
- The ten pillars of today ship as the `software` pack, and an existing project lints and renders exactly as before.
- A second pack is added to the package without a change in the kernel: a test fails when the kernel names a pillar.
- A project activates pillars from two packs by creating their folders, with no configuration file.

## Keep a journal next to the current state

status: proposed
requires: pack, journal
creates: journal
acceptance:
- A pack can declare a pillar as a journal.
- In a project that added it, `lint` fails when a commit rewrites a past entry and passes when it adds one.
- A project without a journal pillar sees no new check.

## Start a research project with its own pillars

status: proposed
requires: pack, journal, pillar
acceptance:
- A `research` pack exists, written from one real research project, with at least questions, claims and a journal.
- A claim points to its evidence, and `lint` warns when the evidence moved and the claim did not.
