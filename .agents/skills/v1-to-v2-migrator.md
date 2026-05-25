---
name: v1-to-v2-migrator
description:
  AutoHotkey v1 to v2 MANUAL migration specialist. Use when automated conversion
  fails or for complex edge cases that require human judgment.
canonical: .claude/agents/v1-to-v2-migrator.md
---

# Skill: v1-to-v2-migrator

> **Canonical implementation:**
> [`.claude/agents/v1-to-v2-migrator.md`](../../.claude/agents/v1-to-v2-migrator.md)

**Trigger:** Use when automated conversion fails, is partial, or for complex
migration scenarios.

**Purpose:** Manual expert migration — handles edge cases the converter cannot:
GUI g-labels → `.OnEvent()`, `DllCall` with `&` → `Buffer`, `Gosub` → function
calls, complex string ops.

**Works with:** `ahk-version-detector` → `ahk-converter-runner` → **this agent**
(manual fixes)
