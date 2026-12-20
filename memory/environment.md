---
title: Development environment
tags: [environment, node, tooling]
updated: 2026-12-20
[[numeria]]
---

# This Mac's dev environment

- **Node arch:** default `node` can resolve to a broken binary; use `PATH=/opt/homebrew/bin:$PATH npx/npm/node ...` (Node 24.x Homebrew). Seen exit 134 (SIGABRT) with plain `npx jest` and `npx tsc` until prefixed.
- **Ports:** 3000 often busy → keep dev servers on 3001+; check with `curl -s localhost:<port>`.
- **Built-in browser CDP:** `browser.open_url` target may report innerWidth/innerHeight = 0 with screenshots timing out at 15s while the page actually runs (dev-log showed the hits). `browser_eval` still verifies DOM/interaction. For visual checks, try resizing the OmniWork side panel first.
- **Workspace:** `/Users/ahmedsoliman/Desktop/Repos/Playground/numeria` (git repo, authorized).
