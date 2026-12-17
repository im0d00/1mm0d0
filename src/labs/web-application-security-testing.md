---
title: "Lab 3 — Web Application Security Testing"
platform: "PortSwigger"
category: "Web Application Security"
environment: "Burp Suite Community Edition with PortSwigger Web Security Academy, OWASP Juice Shop, and local DVWA containers"
difficulty: "Intermediate"
status: "Practiced in a controlled lab"
date: "2026-07-05"
timeframe: "2025 – 2026"
order: 3
description: "Hands-on practice inspecting HTTP requests, testing OWASP Top 10 input and access-control weaknesses, and mapping findings to secure coding defenses."
learning_objective: "Trace how client-controlled parameters flow into server-side SQL queries, HTML rendering, and authorization checks, and verify fixes such as parameterized queries and output encoding."
tools_detailed:
  - name: "Burp Suite"
    purpose: "HTTP/HTTPS intercepting proxy, Request/Response inspection, and iterative payload verification in Repeater."
  - name: "OWASP ZAP"
    purpose: "Passive HTTP inspection and baseline automated web spidering inside local training apps."
  - name: "SQLmap"
    purpose: "Understanding automated SQL injection detection behavior strictly inside controlled DVWA lab routes."
  - name: "Gobuster"
    purpose: "Directory and endpoint path enumeration on local OWASP Juice Shop / DVWA instances."
  - name: "FFUF"
    purpose: "Fast parameter and route fuzzing with response-size filtering in isolated containers."
lab_tools:
  - "Burp Suite"
  - "OWASP ZAP"
  - "SQLmap"
  - "Gobuster"
  - "FFUF"
methodology_steps:
  - "Route browser traffic through Burp Suite Proxy while exploring PortSwigger Academy or local DVWA containers."
  - "Map application endpoints, authentication cookies, hidden parameters, and user role boundaries."
  - "Test input-handling points (query strings, POST forms, headers) manually in Burp Repeater for SQLi and XSS behavior."
  - "Inspect object identifiers and API routes across separate test user sessions to check for broken access control (IDOR)."
  - "Review corresponding secure coding patterns—parameterized SQL queries, CSP, context-aware output encoding, and server-side ownership checks."
commands_used:
  - command: "gobuster dir -u http://<local-dvwa> -w /usr/share/wordlists/dirb/common.txt"
    explanation: "Discover unlinked application endpoints against an isolated local training container."
  - command: "ffuf -u http://<local-lab>/FUZZ -w wordlist.txt -mc 200,301,403"
    explanation: "Filter HTTP status codes to identify reachable routes in the training environment."
skills_learned:
  - "HTTP request/response interception and Repeater analysis"
  - "SQL injection mechanics and parameterized query defenses"
  - "Reflected and stored XSS identification and encoding controls"
  - "IDOR / broken access control and content discovery basics"
results: "Completed controlled PortSwigger SQL injection and OWASP input-validation exercises using Burp Suite Proxy and Repeater."
what_i_learned: "Inspecting raw requests in Burp Suite makes authentication flows, session cookies, and server-side validation gaps immediately visible compared to browser-only testing."
observations: "Linking each OWASP vulnerability class back to its developer remediation pattern strengthens both testing accuracy and defensive code review."
troubleshooting: "Modern browsers enforce strict HSTS and HTTPS cert checks; importing the local Burp CA certificate into a dedicated test browser profile cleanly resolved TLS proxy errors."
next_steps: "Expand hands-on practice with SSRF and OAuth/JWT misconfiguration labs in PortSwigger Web Security Academy."
scope_note: "Authorized Training Apps Only: Practiced solely against PortSwigger Web Security Academy, OWASP Juice Shop, and local Docker DVWA containers."
evidence_note: "Study walkthroughs and secure coding remediation notes are published in the Web Security for Developers guide; sanitized Burp Repeater screenshots can be added via Decap CMS."
screenshots: []
related_project_url: "/projects/ethical-hacking-assessment-labs/"
writeup_url: "/posts/web-security-for-developers-the-complete-guide-to-building-secure-websites/"
documentation_url: "https://github.com/AIMADULISLAM/Ethical-Hacking-Labs"
draft: false
published: true
layout: "layouts/lab.njk"
---

## Practice Scope

Exercises are performed strictly against dedicated training applications (PortSwigger Web Security Academy, OWASP Juice Shop, and local DVWA instances).

### Key Topics Practiced

- Intercepting and modifying GET/POST requests, headers, and session tokens with Burp Suite.
- Observing SQL injection behavior and comparing vulnerable string concatenation against prepared statements.
- Exploring broken object-level access controls (IDOR), hidden paths, and missing authorization checks.
