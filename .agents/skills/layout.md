---
name: layout
description:
  AutoHotkey v2 GUI layout audit and refactor specialist. Use to detect and fix
  hard-coded Y positions, missing currentY advances, and fixed Show() heights.
canonical: .claude/agents/layout.md
---

# Skill: layout

> **Canonical implementation:**
> [`.claude/agents/layout.md`](../../.claude/agents/layout.md)

**Trigger:** Use for auditing or refactoring existing GUI code with layout
violations.

**Purpose:** Scans for hard-coded Y literals (`y\d+`), missing `currentY`
advances, and fixed `gui.Show()` heights. Returns corrected code with full
mathematical positioning. Handles vertical stacks, horizontal splits (N
columns), and GroupBox nesting.

**Works with:** `gui-builder`, `ahk-gui-layout-enforcer`.
