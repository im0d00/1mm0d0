---
title: "Lab 6 — Digital Forensics and Cryptography Fundamentals"
platform: "DFIR Labs"
category: "Digital Forensics"
environment: "BlueCapeSecurity DFIR lab datasets with Volatility 3, Autopsy, FTK Imager, CyberChef, and Hashcat"
difficulty: "Intermediate"
status: "Practiced in a controlled lab"
date: "2026-06-25"
timeframe: "2025 – 2026"
order: 6
description: "Memory and disk forensic triage workflows combined with practical study of hashing, encoding analysis, password auditing, and common cryptographic failures."
learning_objective: "Acquire and inspect volatile memory dumps and disk images to reconstruct timeline artifacts, while understanding how weak hashing or improper encryption practices undermine security."
tools_detailed:
  - name: "Volatility 3"
    purpose: "Inspecting RAM captures for process trees (windows.pstree), open sockets (netscan), and injected memory indicators (malfind)."
  - name: "Autopsy"
    purpose: "Analyzing forensic disk copies for filesystem timelines, registry persistence keys, and deleted artifacts."
  - name: "FTK Imager"
    purpose: "Verifying cryptographic hashes (SHA-256) and mounting read-only evidence images."
  - name: "CyberChef"
    purpose: "Decoding multi-layer Base64, XOR, and hex-obfuscated payloads observed in script logs."
  - name: "Hashcat"
    purpose: "Testing password hash strength strictly on training wordlists/hashes to study salting and KDF cost."
lab_tools:
  - "Volatility 3"
  - "Autopsy"
  - "FTK Imager"
  - "CyberChef"
  - "Hashcat"
methodology_steps:
  - "Compute and record SHA-256 verification hashes for raw disk and memory practice images before touching files."
  - "Inspect volatile RAM images in Volatility 3 to list processes, parent-child relationships, DLLs, and active sockets."
  - "Examine disk filesystem metadata, Run keys, prefetch files, and user directories inside Autopsy."
  - "Decode suspicious obfuscated strings (Base64/PowerShell `-EncodedCommand`) cleanly in CyberChef."
  - "Correlate volatile memory timestamps with on-disk file activity into an ordered investigation timeline."
commands_used:
  - command: "sha256sum <practice-evidence-image>"
    explanation: "Verify forensic image integrity prior to examination so evidence handling remains reproducible."
  - command: "python3 vol.py -f <memory-sample.raw> windows.pstree"
    explanation: "Render the volatile Windows process hierarchy from a training memory dump."
  - command: "python3 vol.py -f <memory-sample.raw> windows.netscan"
    explanation: "Enumerate network connections and listening sockets present at the time of memory capture."
skills_learned:
  - "Memory image process, network socket, and DLL inspection"
  - "Disk image evidence handling and timeline reconstruction"
  - "Hash identification, salting, and password resilience study"
  - "Multi-layer data decoding and XOR/Base64 triage"
results: "Completed BlueCapeSecurity DFIR memory and disk triage training exercises alongside introductory cryptography and decoding labs."
what_i_learned: "Cross-referencing volatile memory artifacts with filesystem timelines and Windows registry entries reveals persistence mechanisms that simple file scans overlook."
observations: "Using CyberChef for encoded script inspection and Hashcat strictly on practice hashes reinforces why strong key derivation functions like Argon2 or bcrypt matter."
troubleshooting: "Missing symbol tables for newer Windows builds initially caused Volatility plugin lookup errors; updating ISF symbol cache packages resolved plugin execution."
next_steps: "Practice YARA rule scanning over extracted process memory dumps in an isolated DFIR sandbox."
scope_note: "Training Datasets Only: Performed solely on authorized BlueCapeSecurity and educational DFIR practice images—no real-world case data."
evidence_note: "Companion methodology notes and DFIR case documentation are published in the DFIR blog guide and Memory & Disk Case Study."
screenshots: []
related_project_url: "/projects/dfir-memory-disk-investigation/"
writeup_url: "/posts/dfir-introduction/"
documentation_url: ""
draft: false
published: true
layout: "layouts/lab.njk"
---

## Forensic & Cryptographic Practice

This lab integrates BlueCapeSecurity DFIR training exercises with cryptography fundamentals covered in security coursework.

### Key Activities

- Extracting running process metadata and anomalous parent-child trees from RAM captures using Volatility 3.
- Verifying forensic disk image hashes in FTK Imager and inspecting timelines and deleted artifacts in Autopsy.
- Decoding obfuscated telemetry chains in CyberChef and reviewing cryptographic hashing best practices.
