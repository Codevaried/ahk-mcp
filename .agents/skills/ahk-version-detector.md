---
name: ahk-version-detector
description:
  AutoHotkey version detection specialist. Use PROACTIVELY before editing ANY
  AHK script to determine if it's v1 or v2 and trigger conversion if needed.
canonical: .claude/agents/ahk-version-detector.md
---

# Skill: ahk-version-detector

> **Canonical implementation:**
> [`.claude/agents/ahk-version-detector.md`](../../.claude/agents/ahk-version-detector.md)

**Trigger:** Use PROACTIVELY before editing ANY AutoHotkey script — detect v1 vs
v2.

**Purpose:** Scans for v1 patterns (legacy assignment `var = value`, `%var%`
dereferencing, comma-command syntax, `#NoEnv`, GUI `Gui, Add`…) and generates a
detection report. If v1 is found, triggers `ahk-converter-runner`.

**Works with:** `ahk-converter-runner` → `v1-to-v2-migrator`
