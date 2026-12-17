---
title: "SOC Monitoring & Endpoint Telemetry Lab"
order: 5
category: "Windows and Active Directory"
status: "Learning Exercise"
difficulty: "Intermediate"
timeframe: "2026"
description: "Blue Team monitoring lab and repository exploring Wazuh/Sysmon log ingestion, Windows Event ID correlation, and alert triage workflows mapped to common MITRE ATT&CK techniques."
featured_image: "/images/edr-shield-bypass-dataflow.png"
cover_image_label: "Illustrative Cover Art — Telemetry monitoring concept illustration (not a SIEM screenshot)"
objective: "Practice configuring endpoint telemetry collection on Windows lab hosts, correlating Sysmon process and network events with Windows Security logs, and structuring repeatable alert triage playbooks."
environment: "Isolated Windows endpoint and Linux SIEM test VMs running Sysmon, Windows Event Logging, and Wazuh SIEM agent/manager architecture."
tools_used:
  - name: "Sysmon"
    purpose: "Capturing granular process creation (Event ID 1), network connection (ID 3), and registry modification (ID 13) telemetry."
  - name: "Wazuh"
    purpose: "Open-source SIEM/XDR manager aggregating host logs and triggering rule-based alerts."
  - name: "Windows Event Viewer"
    purpose: "Reviewing raw Security log Event IDs such as failed logons (4625) and explicit credential use (4648)."
  - name: "Log Analysis"
    purpose: "Filtering noisy OS services from anomalous command-line arguments and scripted executions."
tools: []
technologies:
  - "Wazuh"
  - "Sysmon"
  - "Windows Logs"
  - "SIEM"
  - "Blue Team"
methodology_steps:
  - "Deploy a Sysmon configuration on the isolated Windows lab VM to enrich standard OS audit logging."
  - "Forward Security and Sysmon event channels into the SIEM collector for centralized indexing."
  - "Run controlled administrative vs. suspicious PowerShell test scripts to observe parent-child process trees."
  - "Map observed behavioral telemetry patterns to defensive detection notes and analyst triage questions."
  - "Document clean investigation checklists inside the public SOC-Monitoring-Lab repository."
findings: "Default Windows logs alone often miss command-line parameters and parent process context; adding Sysmon Event IDs makes triage of encoded or living-off-the-land execution significantly clearer."
lessons_learned: "Reducing false positives requires explicit exclusion tuning for trusted update mechanisms and administrative scripts before promoting alerts."
future_improvements: "Add sanitized Sysmon XML rule diffs and live triage log snippets from isolated AD range exercises."
scope_note: "Controlled Simulation Environment: Conducted in an isolated home-lab testbed without live enterprise endpoints or production user accounts."
evidence_note: "Learning guide notes, Sysmon reference notes, and repository scripts are available in the public GitHub repository."
screenshots: []
github_link: "https://github.com/AIMADULISLAM/SOC-Monitoring-Lab"
related_lab_url: "/labs/windows-security-active-directory/"
documentation: "/labs/active-directory-homelab/"
live_demo: ""
pdf: ""
published: true
draft: false
layout: "layouts/project.njk"
---

## Telemetry Correlation Focus

* **Endpoint Layer:** Windows Security Event IDs (`4624`, `4625`, `4688`) paired with Sysmon Event IDs (`1`, `3`, `7`, `11`, `13`).
* **Analyst Triage Questions:** Verify parent process lineage, inspect working directory and command-line flags, check network egress destination, and validate whether execution aligns with normal scheduled tasks.
