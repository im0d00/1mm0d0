---
title: "Linux Hardening & Repair Toolkit"
order: 3
category: "Linux Security"
status: "Completed"
difficulty: "Intermediate"
timeframe: "2026"
description: "Modular shell administration and security baseline toolkit designed to audit OpenSSH and UFW firewall postures, inspect file permissions, and assist with broken Linux package recovery."
featured_image: "/images/chatgpt-image-sep-18-2026-02_36_36-am.png"
cover_image_label: "Illustrative Cover Art — Conceptual Linux system security graphic (not a terminal capture)"
objective: "Automate repeatable Linux host posture verification and package troubleshooting checks on Debian/Ubuntu and multi-distro virtual machines without manually retyping lengthy command checklists."
environment: "Debian and Ubuntu virtual machine testbeds running Bash, systemd, OpenSSH, UFW, and native package managers (`apt`, `dpkg`, `dnf`)."
tools_used:
  - name: "Bash"
    purpose: "Portable modular shell scripting for system checks, interactive menus, and safe logging."
  - name: "Linux"
    purpose: "Target host operating system environment, kernel sysctl parameters, and permission auditing."
  - name: "UFW"
    purpose: "Verifying default deny-incoming posture and active firewall rule state."
  - name: "OpenSSH"
    purpose: "Auditing sshd_config settings such as root login policies and password authentication state."
  - name: "Systemd"
    purpose: "Inspecting enabled unit states, listening services, and daemon health."
technologies:
  - "Bash"
  - "Linux"
  - "UFW"
  - "OpenSSH"
  - "Systemd"
methodology_steps:
  - "Snapshot clean Ubuntu/Debian virtual machines before running configuration audits or repair checks."
  - "Inspect package manager database state and verify broken dependencies or unconfigured packages."
  - "Check host network exposure using UFW status rules and listening socket inspection."
  - "Audit OpenSSH daemon parameters, critical file permissions, and SUID/SGID binaries against hardening baselines."
  - "Generate terminal compliance notes and document remediation steps cleanly without destructive auto-edits."
findings: "Separating read-only baseline checks from interactive repair routines reduces the risk of locking out administrative access or breaking live package states during hardening practice."
lessons_learned: "Always test SSH and firewall modifications on a non-production snapshot VM and validate sshd syntax with `sshd -t` before restarting the SSH daemon."
future_improvements: "Expand automated ShellCheck CI linting across every helper script module and add sample VM verification logs."
scope_note: "Controlled VM Testing: All hardening checks and package recovery workflows were tested in local Debian/Ubuntu virtual machines."
evidence_note: "Shell modules, setup helpers, and README documentation are publicly inspectable in the GitHub repository."
screenshots: []
github_link: "https://github.com/AIMADULISLAM/Linux-Hardening-Repair-Toolkit"
related_lab_url: "/labs/linux-security-system-enumeration/"
documentation: "/posts/linux-essentials-guide/"
live_demo: ""
pdf: ""
published: true
draft: false
layout: "layouts/project.njk"
---

## Baseline Audit Workflow

| Check Area | Inspected Target | Defensive Objective |
| :--- | :--- | :--- |
| **Package Health** | `apt` / `dpkg` status & broken dependencies | Ensure reliable security update installation |
| **Firewall Posture** | `ufw` active rules & default policy | Enforce default-deny inbound traffic rules |
| **SSH Hardening** | `/etc/ssh/sshd_config` flags | Review root login, auth retries, and idle timeouts |
| **Services & Sockets** | `systemd` units & listening ports | Identify unnecessary exposed services |
