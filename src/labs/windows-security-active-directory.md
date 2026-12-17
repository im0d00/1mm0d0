---
title: "Lab 5 — Windows Security and Endpoint Telemetry"
platform: "VirtualBox / Home Lab"
category: "Windows Security"
environment: "Windows Server 2022, Windows 11 endpoint, and Splunk log collector VMs inside VirtualBox"
difficulty: "Intermediate"
status: "In progress"
date: "2026-07-06"
timeframe: "2026 – Ongoing"
order: 5
description: "Studying Windows host architecture, Sysmon telemetry, Security Event IDs, privilege hygiene, and log forwarding into Blue Team monitoring dashboards."
learning_objective: "Understand how Windows Security logs and Sysmon telemetry capture process execution, network connections, and privilege posture on endpoint hosts."
tools_detailed:
  - name: "Windows Server 2022"
    purpose: "Host operating system used to study Windows Event logging, local services, and server configuration baselines."
  - name: "Sysmon"
    purpose: "Capturing enriched process creation (Event ID 1), network (ID 3), and registry persistence (ID 13) telemetry."
  - name: "Splunk Enterprise"
    purpose: "Ingesting forwarded Windows Event and Sysmon channels for timeline correlation and search triage."
  - name: "WinPEAS"
    purpose: "Inspecting local Windows service path quoting, registry AutoLogon checks, and scheduled task hygiene concepts."
  - name: "PowerShell"
    purpose: "Querying local event logs and reviewing Script Block Logging visibility."
lab_tools:
  - "Windows Server 2022"
  - "Sysmon"
  - "Splunk Enterprise"
  - "WinPEAS"
  - "PowerShell"
methodology_steps:
  - "Provision Windows Server 2022 and Windows 11 test VMs isolated on a VirtualBox internal network."
  - "Install Sysmon with a baseline monitoring configuration and verify Sysmon Operational channel events."
  - "Configure Windows Event forwarding / Universal Forwarder telemetry into the Splunk lab server."
  - "Review logon Event IDs (4624, 4625, 4648) and process creation lineage during controlled test commands."
  - "Check common local Windows hardening weaknesses such as unquoted service paths and overly permissive scheduled tasks."
commands_used:
  - command: "sysmon64.exe -c"
    explanation: "Verify the active Sysmon driver status and rule configuration on the Windows test endpoint."
  - command: "wevtutil qe Microsoft-Windows-Sysmon/Operational /c:5 /f:text /rd:true"
    explanation: "Inspect the five most recent Sysmon operational telemetry events directly from an elevated Windows prompt."
skills_learned:
  - "Windows Security Event IDs and Sysmon log triage"
  - "PowerShell logging visibility in Blue Team workflows"
  - "Local Windows privilege-hygiene concepts (services & ACLs)"
  - "Centralized Windows event forwarding to SIEM"
results: "Telemetry forwarding from Windows test VMs to Splunk is operational in the home lab; expanded WinPEAS and detection-tuning notes are currently in progress."
what_i_learned: "Default Windows logs miss process command lines and parent lineage without enabling process creation auditing or deploying Sysmon."
observations: "Combining Security Event IDs with Sysmon Event ID 1 clarifies whether administrative scripts originated from an interactive shell or an unexpected child process."
troubleshooting: "Splunk Universal Forwarder initially dropped custom Sysmon channels until the explicit `WinEventLog://Microsoft-Windows-Sysmon/Operational` stanza was enabled in `inputs.conf`."
next_steps: "Capture annotated PowerShell Script Block Logging examples and map additional Event IDs in the SOC Monitoring repository."
scope_note: "Isolated VirtualBox Endpoints: Practiced strictly on local Windows evaluation VMs—never against production corporate hosts."
evidence_note: "Paired with the Enterprise Active Directory & SOC Homelab Range and SOC-Monitoring-Lab GitHub repository; Windows Event Viewer screenshots can be uploaded via Decap CMS."
screenshots: []
related_project_url: "/projects/soc-monitoring-lab/"
writeup_url: "/labs/active-directory-homelab/"
documentation_url: "https://github.com/AIMADULISLAM/SOC-Monitoring-Lab"
draft: false
published: true
layout: "layouts/lab.njk"
---

## Endpoint Telemetry Focus

Built alongside the Enterprise Active Directory & SOC Homelab Range, this track focuses on local Windows logging visibility and privilege-hygiene hardening.

### Study Modules

- Monitoring Windows Security Events (logon events, account changes) and Sysmon operational telemetry inside Splunk.
- Reviewing host privilege hygiene, service permissions, and scheduled tasks on isolated Windows test endpoints.
