---
title: "Home Lab SOC Setup with Splunk & Snort"
order: 1
category: "Network Security"
status: "Learning Exercise"
difficulty: "Intermediate"
timeframe: "2025 – Present (Home Lab)"
description: "Configured an isolated VirtualBox SOC monitoring range combining Snort IDS, Splunk Enterprise log forwarding, and controlled target VMs to practice intrusion detection and alert triage."
featured_image: "/images/edr-shield-under-attack.png"
cover_image_label: "Illustrative Cover Art — Conceptual Blue Team defense illustration (not a live capture screenshot)"
objective: "Build a self-contained virtual Security Operations Center range to practice centralizing host and network telemetry, tuning signature-based IDS alerts, and correlating port scans or failed authentication bursts in Splunk."
environment: "Isolated VirtualBox internal/NAT lab network hosted on a local workstation, segmenting Ubuntu Server (Splunk collector and Snort sensor), Kali Linux (controlled traffic generator), Windows Server/Workstation telemetry targets, and pfSense gateway rules."
tools_used:
  - name: "Splunk Enterprise"
    purpose: "Centralized SIEM ingestion, SPL search queries, and correlation of host and IDS logs."
  - name: "Snort IDS"
    purpose: "Signature-based network packet inspection and custom alert rule testing on lab subnet traffic."
  - name: "VirtualBox"
    purpose: "Isolated multi-VM hypervisor environment separating lab traffic from host networks."
  - name: "Ubuntu Server"
    purpose: "Linux host running the Splunk indexer, Syslog aggregation, and network sensor utilities."
  - name: "Kali Linux"
    purpose: "Controlled red-team traffic generation (Nmap scans and test authentication probes) to validate alert rules."
technologies:
  - "Splunk"
  - "Snort IDS"
  - "VirtualBox"
  - "Ubuntu Server"
  - "Kali Linux"
  - "pfSense"
methodology_steps:
  - "Design an isolated VirtualBox internal subnet with dedicated host/sensor network interfaces."
  - "Provision Ubuntu Server and deploy Splunk Enterprise alongside Snort IDS monitoring the lab interface."
  - "Configure log forwarding from endpoint VMs so authentication and network alert logs reach Splunk."
  - "Generate controlled test traffic from Kali Linux (SYN scans, service probes, failed login attempts) exclusively inside the isolated lab."
  - "Write SPL queries and inspect alert timestamps to practice distinguishing noisy scans from baseline host activity."
findings: "Simulated scan and authentication test events consistently triggered expected Snort alerts and populated searchable Splunk event fields once log paths and timestamps were synchronized."
lessons_learned: "Accurate time synchronization (NTP/UTC), clean index separation, and baseline noise filtering are essential before writing reliable SIEM correlation searches."
future_improvements: "Capture annotated SIEM dashboard screenshots inside the lab environment and expand Sysmon rule coverage for Windows process creation chains."
scope_note: "Simulated Home Lab Environment: All traffic generation, alerts, and triage exercises were executed strictly inside an offline/isolated VirtualBox range for defensive study—not on production or third-party networks."
evidence_note: "Repository documentation and the companion Active Directory & SOC Homelab lab guide capture the architecture topology. Live terminal and Splunk dashboard screenshots can be attached via the CMS Screenshots list."
screenshots: []
github_link: "https://github.com/AIMADULISLAM/soc-home-lab"
related_lab_url: "/labs/active-directory-homelab/"
documentation: "/posts/home-lab-setup/"
live_demo: ""
pdf: ""
published: true
draft: false
layout: "layouts/project.njk"
---

## Architecture Topology (Lab Diagram)

All virtual machines run inside an isolated VirtualBox virtual network segment so simulated reconnaissance and brute-force test traffic never leaves the local lab boundary.

```text
[ Kali Linux Test Host ]
          |  (Simulated Scan / Auth Probes)
          v
[ Virtual Lab Segment / pfSense ] ---> [ Snort IDS Sensor ]
                                               |
[ Windows / Ubuntu Endpoints ] ---------> [ Splunk SIEM Collector ]
```

## Case Study Notes

* **Alert Validation Approach:** Rather than assuming IDS signatures fire accurately by default, each rule is tested individually with repeatable single-host scan commands and verified in raw Snort alert output before indexing in Splunk.
* **Documentation Boundary:** No private home IP ranges, internal credentials, or real organizational logs are included in this case study or its public repository.
