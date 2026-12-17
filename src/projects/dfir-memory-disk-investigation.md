---
title: "Digital Forensics Memory & Disk Investigation Case"
order: 7
category: "Digital Forensics"
status: "Learning Exercise"
difficulty: "Intermediate"
timeframe: "2025 – 2026 (DFIR Practice Case)"
description: "Offline DFIR case study practicing volatile memory acquisition review and disk timeline reconstruction on a simulated compromised Windows workstation using Volatility 3, Autopsy, and FTK Imager."
featured_image: "/images/edr-shield-bypass-dataflow.png"
cover_image_label: "Illustrative Cover Art — Forensics investigation concept visual (not raw disk evidence)"
objective: "Practice a disciplined DFIR triage pipeline—from hash verification and read-only image mounting to volatile RAM inspection and filesystem timeline correlation—without altering simulated evidence."
environment: "Isolated offline DFIR analysis workstation analyzing educational Windows memory sample images and forensic disk exercises derived from BlueCapeSecurity practical DFIR training."
tools_used:
  - name: "Volatility 3"
    purpose: "Analyzing volatile memory dumps for unusual parent-child processes (`windows.pstree`), network sockets (`netscan`), and code injection indicators (`malfind`)."
  - name: "Autopsy"
    purpose: "Indexing forensic disk images, inspecting browser/registry artifacts, and building file activity timelines."
  - name: "FTK Imager"
    purpose: "Inspecting partition layouts and verifying cryptographic integrity hashes (SHA-256) prior to examination."
technologies:
  - "Volatility 3"
  - "Autopsy"
  - "FTK Imager"
  - "Windows Forensics"
methodology_steps:
  - "Verify cryptographic hashes (SHA-256) on the acquired practice memory and disk images and work strictly on read-only copies."
  - "Enumerate running processes, command-line arguments, and network connections in Volatility 3 to spot unanchored child processes."
  - "Inspect suspicious memory regions and DLL loads (`dlllist`, `malfind`) for abnormal execution outside expected system paths."
  - "Mount the forensic disk copy in Autopsy to examine Run-key persistence locations, prefetch timestamps, and user directory drops."
  - "Consolidate observations into a chronological incident timeline distinguishing confirmed artifacts from unverified hypotheses."
findings: "Correlating volatile RAM network sockets against on-disk creation timestamps bridges gaps that neither memory analysis nor disk forensics captures in isolation."
lessons_learned: "Documenting every command, plugin version, and hash upfront preserves repeatability and prevents drawing conclusions from volatile cache artifacts alone."
future_improvements: "Publish a sanitized walkthrough PDF template for structured DFIR chain-of-custody notes."
scope_note: "Simulated Training Case: Executed strictly on controlled educational memory and disk sample images for DFIR skill building—not an actual incident response engagement."
evidence_note: "No proprietary training VM images are redistributed publicly. Companion methodology notes are documented in the DFIR lab and introductory guide."
screenshots: []
github_link: ""
related_lab_url: "/labs/digital-forensics-cryptography-fundamentals/"
documentation: "/posts/dfir-introduction/"
live_demo: ""
pdf: ""
published: true
draft: false
layout: "layouts/project.njk"
---

## Investigation Pipeline Overview

```text
[ Read-Only Image & SHA-256 Check (FTK Imager) ]
        |
        +---> [ Volatile RAM Analysis (Volatility 3) ]
        |       windows.pstree -> netscan -> dlllist / malfind
        |
        +---> [ Disk & Registry Timeline (Autopsy) ]
                Filesystem Timestamps + Autorun Persistence + Prefetch
```
