---
title: "Lab 1 — Network Reconnaissance and Enumeration"
platform: "TryHackMe / VirtualBox"
category: "Network Reconnaissance"
environment: "Kali Linux VM paired with isolated VirtualBox lab machines and Cisco Packet Tracer topologies"
difficulty: "Beginner"
status: "Practiced in a controlled lab"
date: "2026-06-15"
timeframe: "2025 – 2026"
order: 1
description: "Structured network host discovery, port scanning, service fingerprinting, and passive OSINT enumeration methodology practiced across isolated training ranges."
learning_objective: "Build a repeatable workflow for identifying live hosts, exposed TCP/UDP services, banner metadata, and HTTP/DNS attack surfaces without noisy or unfocused scanning."
tools_detailed:
  - name: "Nmap"
    purpose: "Host discovery, TCP/UDP port sweeps, service version detection (-sV), and safe NSE banner scripts."
  - name: "Wireshark"
    purpose: "Inspecting captured SYN, SYN-ACK, and RST packets on the wire to verify scan behavior and firewall filtering."
  - name: "Cisco Packet Tracer"
    purpose: "Validating subnet reachability, routing boundaries, and ACL behavior inside simulated topologies."
  - name: "WhatWeb"
    purpose: "Fingerprinting web frameworks, server headers, and CMS indicators on lab HTTP targets."
  - name: "curl"
    purpose: "Checking raw HTTP response headers and status codes quickly from the CLI."
  - name: "theHarvester"
    purpose: "Practicing passive domain, DNS, and public metadata discovery techniques."
lab_tools:
  - "Nmap"
  - "Wireshark"
  - "Cisco Packet Tracer"
  - "WhatWeb"
  - "curl"
  - "theHarvester"
methodology_steps:
  - "Confirm isolated VirtualBox or TryHackMe OpenVPN lab target boundaries before starting enumeration."
  - "Perform initial live-host ping/ARP sweep discovery across the authorized lab subnet."
  - "Run staged TCP port scanning followed by targeted service version and default script enumeration on open ports."
  - "Inspect HTTP headers and web technology banners with curl and WhatWeb while capturing traffic in Wireshark."
  - "Document discovered services alongside protocol purpose and defensive exposure-reduction notes."
commands_used:
  - command: "nmap -sn <lab-subnet>"
    explanation: "Host discovery sweep to identify active lab machines without full port probing."
  - command: "nmap -sV -sC -oN recon-scan.txt <lab-target>"
    explanation: "Targeted service version detection and default safe NSE scripts saved to a plain-text log."
  - command: "whatweb http://<lab-target> && curl -I http://<lab-target>"
    explanation: "Fingerprint web technologies and inspect raw HTTP response headers from the lab service."
skills_learned:
  - "Host discovery and TCP/UDP port enumeration"
  - "Service version and Nmap Scripting Engine (NSE) banner inspection"
  - "DNS record and HTTP header fingerprinting concepts"
  - "PCAP verification of scan packets and handshake behavior"
results: "Successfully practiced staged host discovery, service enumeration, and PCAP packet-handshake correlation across isolated TryHackMe and VirtualBox targets."
what_i_learned: "Combining Nmap service discovery with Wireshark packet inspection highlights how SYN/ACK, RST, and filtered responses appear on the wire and helps validate results."
observations: "Documenting open ports alongside protocol purpose and exposure risk makes remediation recommendations far clearer than raw port lists alone."
troubleshooting: "Initial all-port scans timed out across throttled lab interfaces; switching to staged top-port discovery followed by targeted -p <ports> version checks improved reliability."
next_steps: "Expand UDP service enumeration practice (SNMP, DNS, TFTP) in isolated lab subnets."
scope_note: "Authorized & Simulated Scope: Executed exclusively inside TryHackMe training rooms and offline VirtualBox lab segments—never against unauthorized external networks."
evidence_note: "Scan methodology, display filter notes, and companion Wireshark documentation are linked via the GitHub repositories and technical guide below; sanitized terminal screenshots can be uploaded via Decap CMS."
screenshots: []
related_project_url: "/projects/wireshark-network-analysis-lab/"
writeup_url: "/posts/nmap-complete-guide/"
documentation_url: "https://github.com/AIMADULISLAM/Ethical-Hacking-Labs"
draft: false
published: true
layout: "layouts/lab.njk"
---

## Scope & Workflow Diagram (Illustrative)

```text
[ Kali Linux Lab VM ]
      |-- 1. Host Discovery (nmap -sn)
      |-- 2. Service Enumeration (nmap -sV -sC)
      |-- 3. Web Banner Inspection (curl / WhatWeb)
      '-- 4. Packet Handshake Verification (Wireshark PCAP)
```

- Comparing passive DNS, certificate, and HTTP technology checks with active port enumeration.
- Capturing scan traffic in Wireshark to inspect TCP three-way handshakes, timeouts, and firewall filtering.
- Mapping discovered services cleanly to defensive exposure reduction steps such as closing unused ports and tightening access rules.
