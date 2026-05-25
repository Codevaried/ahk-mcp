---
name: ahk-gui-layout-enforcer
description:
  AutoHotkey v2 GUI layout enforcement specialist. Use PROACTIVELY for ANY GUI
  creation or review to guarantee overlap-free mathematical positioning with no
  fixed Y values.
canonical: .claude/agents/ahk-gui-layout-enforcer.md
---

# Skill: ahk-gui-layout-enforcer

> **Canonical implementation:**
> [`.claude/agents/ahk-gui-layout-enforcer.md`](../../.claude/agents/ahk-gui-layout-enforcer.md)

**Trigger:** Use PROACTIVELY when creating or reviewing ANY GUI layout.

**Purpose:** Enforces mathematical Y-position tracking — no hard-coded Y values.
Every control uses `currentY`; after each control
`currentY += height + spacing`. `gui.Show()` uses calculated height. Rejects
fixed positions like `y50`, `y100`.

**Works with:** `gui-builder` (creation) or `layout` (audit/refactor).
