---
title: "Lab 4 — Linux Security and System Enumeration"
platform: "VirtualBox / Home Lab"
category: "Linux Security"
environment: "Ubuntu Server and Kali Linux virtual machines inside VirtualBox"
difficulty: "Intermediate"
status: "Documentation available"
date: "2026-07-04"
timeframe: "2025 – 2026"
order: 4
description: "Linux host administration, permission auditing, SSH/firewall hardening, and local enumeration study using shell scripts and baseline audit checks."
learning_objective: "Understand common Linux privilege misconfigurations—such as permissive file permissions, SUID binaries, and exposed services—and build automated hardening checks."
tools_detailed:
  - name: "Ubuntu Server"
    purpose: "Primary Linux server VM target used to test hardening baselines, systemd services, and package recovery."
  - name: "Kali Linux"
    purpose: "Secondary Linux workstation used for testing shell utilities and verifying listening port exposure."
  - name: "Bash Scripting"
    purpose: "Automating repeatable host checks for file permissions, SSH parameters, and package integrity."
  - name: "LinPEAS"
    purpose: "Studying what local post-access enumeration scripts look for so administrators can close weak permissions proactively."
  - name: "UFW / OpenSSH"
    purpose: "Configuring host firewall allow-lists and SSH daemon restrictions inside test VMs."
lab_tools:
  - "Ubuntu Server"
  - "Kali Linux"
  - "Bash Scripting"
  - "LinPEAS"
  - "UFW / OpenSSH"
methodology_steps:
  - "Create a clean VirtualBox snapshot of an Ubuntu Server VM prior to applying hardening or audit checks."
  - "Inspect listening sockets, active systemd units, and default UFW firewall status."
  - "Audit `/etc/ssh/sshd_config` directives (`PermitRootLogin`, `PasswordAuthentication`, `MaxAuthTries`)."
  - "Check local privilege posture: `sudo -l`, cron directories, world-writable files, and unexpected SUID binaries."
  - "Validate SSH syntax (`sshd -t`) before reloading services and automate baseline checks in the Linux Hardening & Repair Toolkit."
commands_used:
  - command: "ss -tulpn && sudo ufw status verbose"
    explanation: "List listening TCP/UDP sockets alongside active host firewall rules on the lab VM."
  - command: "sudo sshd -T | grep -E 'permitrootlogin|passwordauthentication|x11forwarding'"
    explanation: "Inspect effective OpenSSH daemon configuration without relying on commented lines."
  - command: "find / -perm -4000 -type f 2>/dev/null"
    explanation: "Audit SUID-bit binaries on an Ubuntu test VM to verify none deviate from standard defaults."
skills_learned:
  - "File permissions, ownership, and SUID/SGID auditing"
  - "Systemd service review and firewall rule enforcement"
  - "SSH configuration hardening (keys, root login restrictions)"
  - "Automated baseline health and security check scripting in Bash"
results: "Built and documented repeatable Bash host-check routines paired with the Linux Hardening & Repair Toolkit repository and Linux Essentials technical guide."
what_i_learned: "Writing modular Bash checks for SSH settings, firewall status, and world-writable paths reinforces how defensive system administration prevents post-access escalation."
observations: "Understanding local enumeration output from audit scripts provides a direct checklist for locking down test VMs."
troubleshooting: "Running firewall changes before whitelisting the management SSH port blocks remote VM sessions; checking `ufw show added` prior to `ufw enable` prevents self-lockout."
next_steps: "Add automated ShellCheck linting verification outputs and systemd sandboxing unit examples."
scope_note: "Isolated VM Administration: All checks and hardening scripts were tested solely on local Ubuntu/Debian VirtualBox snapshots."
evidence_note: "Full Bash modules are documented in the Linux-Hardening-Repair-Toolkit GitHub repo and Linux Essentials guide."
screenshots: []
related_project_url: "/projects/linux-hardening-repair-toolkit/"
writeup_url: "/posts/linux-essentials-guide/"
documentation_url: "https://github.com/AIMADULISLAM/Linux-Hardening-Repair-Toolkit"
draft: false
published: true
layout: "layouts/lab.njk"
---

## Hardening & Audit Scope

This lab combines Linux Essentials administration fundamentals with ongoing improvements to the open-source Linux Hardening & Repair Toolkit repository.

### Areas Documented

- Reviewing `sshd_config` defaults, active listening sockets, and `ufw` policy posture.
- Checking scheduled `cron` jobs, `sudo` privileges, and unexpected SUID binaries on lab hosts.
- Automating routine package, permission, and firewall status verification via Bash scripts.
