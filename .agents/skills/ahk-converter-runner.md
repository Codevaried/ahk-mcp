---
name: ahk-converter-runner
description:
  AutoHotkey v2 converter execution specialist. Use IMMEDIATELY when v1 code is
  detected to run automated conversion and validate output.
canonical: .claude/agents/ahk-converter-runner.md
---

# Skill: ahk-converter-runner

> **Canonical implementation:**
> [`.claude/agents/ahk-converter-runner.md`](../../.claude/agents/ahk-converter-runner.md)

**Trigger:** Use IMMEDIATELY after `ahk-version-detector` confirms v1 code.

**Purpose:** Locates `QuickConvertorV2.ahk` (mmikeww/AHK-v2-script-converter),
backs up the original, runs automated conversion, verifies output with
`AHK_Lint`. Reports what was converted and what needs manual review.

**Works with:** `ahk-version-detector` (receives detection) →
`v1-to-v2-migrator` (manual fixes)
