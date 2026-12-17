---
title: "Lab 8 — Enterprise Active Directory & SOC Homelab Range"
platform: "VirtualBox / Home Lab"
category: "Active Directory Security"
environment: "Isolated VirtualBox NAT network with Windows Server 2022, Windows 11, Ubuntu Server, and pfSense gateway"
difficulty: "Advanced"
status: "In progress"
date: "2026-07-08"
timeframe: "2025 – Present"
order: 8
description: "Multi-VM Active Directory home lab featuring a Windows Server 2022 Domain Controller, Windows 11 workstation targets, Sysmon telemetry, Splunk Universal Forwarders, and pfSense segmentation."
learning_objective: "Design an isolated Windows domain topology capable of generating realistic identity, authentication, and endpoint telemetry for SIEM detection practice and Active Directory hardening."
tools_detailed:
  - name: "Windows Server 2022"
    purpose: "Domain Controller hosting Active Directory Domain Services (AD DS), DNS, and Group Policy Objects."
  - name: "Splunk Enterprise"
    purpose: "Central SIEM indexer collecting Windows Security, AD authentication, and Sysmon event logs."
  - name: "Sysmon"
    purpose: "Monitoring process creation, network connections, and registry telemetry across domain-joined workstations."
  - name: "pfSense"
    purpose: "Virtual firewall segmenting the AD domain subnet from the host machine and enforcing firewall rules."
  - name: "Atomic Red Team"
    purpose: "Running scoped, repeatable test techniques offline to confirm Splunk detection queries alert properly."
  - name: "BloodHound Community Edition"
    purpose: "Inspecting domain trust and ACL relationships in the test AD forest to locate unintended privilege paths."
lab_tools:
  - "Windows Server 2022"
  - "Splunk Enterprise"
  - "Sysmon"
  - "pfSense"
  - "Atomic Red Team"
  - "BloodHound Community Edition"
methodology_steps:
  - "Build a dedicated pfSense internal/NAT segment isolating all domain VMs from external and host networks."
  - "Promote Windows Server 2022 to Domain Controller (`DC01.cyber.local`) and join a Windows 11 workstation."
  - "Deploy Sysmon and Splunk Universal Forwarders via scripted setup across domain endpoints."
  - "Practice observing normal domain authentication vs. Kerberoasting or AS-REP Roasting telemetry artifacts in Splunk."
  - "Review BloodHound permission graphs to learn how misconfigured AD ACLs create escalation paths and how GPO/least privilege fixes them."
commands_used:
  - command: "netdom query fsmo"
    explanation: "Verify Active Directory FSMO domain controller roles inside the lab Windows Server environment."
  - command: "gpresult /r"
    explanation: "Confirm applied Group Policy settings on the domain-joined Windows 11 lab workstation."
skills_learned:
  - "Active Directory domain and GPO provisioning"
  - "Sysmon log configuration and Splunk ingestion"
  - "Kerberoasting and AS-REP Roasting telemetry inspection"
  - "pfSense VLAN and firewall segmentation"
results: "Multi-VM Active Directory and Splunk forwarding topology is active locally; ongoing work expands Atomic Red Team validation and BloodHound ACL hardening exercises."
what_i_learned: "Configuring structured event forwarding makes abnormal authentication patterns, service ticket requests, and process creation chains much clearer in SIEM dashboards."
observations: "Pairing Sysmon process telemetry with Windows Security Event IDs helps differentiate routine domain administration from suspicious scripted execution."
troubleshooting: "Initial DNS resolution failures on workstation domain join were traced to the workstation pointing at the upstream router rather than `DC01` internal DNS."
next_steps: "Document Event ID 4769 Kerberos TGS inspection queries and export a clean sanitized dashboard topology capture."
scope_note: "Offline Home Lab Range: All domain names (`cyber.local`), test accounts, and telemetry generation run solely inside isolated local VirtualBox VMs."
evidence_note: "Architecture topology diagram and companion homelab setup are hosted in the public soc-home-lab GitHub repository."
screenshots: []
related_project_url: "/projects/soc-home-lab-splunk-snort/"
writeup_url: "/posts/home-lab-setup/"
documentation_url: "https://github.com/AIMADULISLAM/soc-home-lab"
draft: false
published: true
layout: "layouts/lab.njk"
---

## Lab Architecture & Topology (Illustrative Diagram)

This virtual lab simulates a small enterprise Windows domain isolated inside VirtualBox to practice Blue Team detection engineering and log correlation safely offline.

* **Domain Controller**: `DC01.cyber.local` (Windows Server 2022)
* **Endpoint 1**: `WIN11-USER01` (Windows 11 Enterprise with Sysmon installed)
* **SIEM Collector**: `SPLUNK-SERVER` (Ubuntu Server running Splunk Enterprise)
* **Firewall / Gateway**: `pfSense` dual-interface NAT router isolating lab traffic from the host network.

```text
[ pfSense Firewall ]
        |
+-------+-------+
|               |
[ DC01 Server ] [ Splunk SIEM ]
        |
[ WIN11 Workstation ]
```
