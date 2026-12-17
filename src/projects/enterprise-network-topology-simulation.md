---
title: "Enterprise Network Topology Simulation"
order: 8
category: "Network Security"
status: "Learning Exercise"
difficulty: "Intermediate"
timeframe: "2025 (Cisco NetAcad Lab)"
description: "Segmented multi-VLAN enterprise network simulation built in Cisco Packet Tracer featuring dynamic OSPF routing, extended Access Control Lists (ACLs), DHCP snooping, and site-to-site IPsec VPN tunnels."
featured_image: "/images/chatgpt-image-sep-22-2026-12_42_46-am.png"
cover_image_label: "Illustrative Cover Art — Network topology concept artwork (not a Packet Tracer export)"
objective: "Design and validate defense-in-depth Layer 2 and Layer 3 network controls—segmenting internal departments cleanly while encrypting branch-to-HQ traffic and preventing rogue DHCP spoofing."
environment: "Cisco Packet Tracer multi-router, Layer 2/3 switch simulation environment developed alongside Cisco Networking Academy networking coursework."
tools_used:
  - name: "Cisco Packet Tracer"
    purpose: "Virtual router, switch, and branch topology simulation with packet-flow trace verification."
  - name: "OSPF"
    purpose: "Dynamic interior gateway routing across HQ and branch router areas."
  - name: "ACLs"
    purpose: "Extended Access Control Lists enforcing inter-VLAN least-privilege traffic rules."
  - name: "DHCP Snooping"
    purpose: "Switch port trust enforcement preventing unauthorized DHCP server responses on access ports."
  - name: "IPsec VPN"
    purpose: "Encrypting site-to-site WAN traffic between simulated branch and headquarters gateways."
technologies:
  - "Cisco Packet Tracer"
  - "OSPF"
  - "ACLs"
  - "DHCP Snooping"
  - "IPsec VPN"
methodology_steps:
  - "Plan distinct IPv4/VLAN subnets separating administrative, user, and server zones with dedicated trunk links."
  - "Configure Layer 2 switchport access assignments, trunk encapsulation, and DHCP snooping on untrusted access interfaces."
  - "Deploy OSPF routing across core and branch routers to verify baseline reachability."
  - "Apply extended ACLs on router interfaces to restrict sensitive management VLAN access and verify denials via ICMP/TCP tests."
  - "Configure crypto maps and site-to-site IPsec VPN parameters between simulated edge gateways and validate encrypted tunnel bring-up."
findings: "Misplaced ACL directions (`in` vs. `out`) or missing implicit permit/deny awareness quickly break legitimate return traffic—highlighting why structured packet-tracer flow verification is vital."
lessons_learned: "Defense in depth starts at Layer 2 hygiene (port security, DHCP snooping, VLAN pruning) before layering routing policies and encrypted WAN tunnels on top."
future_improvements: "Export the `.pkt` topology diagram screenshot once finalized for visual reference on this case study page."
scope_note: "Simulation Exercise: Built entirely inside Cisco Packet Tracer using RFC 1918 lab ranges as an academic/coursework design exercise."
evidence_note: "Built inside Cisco Packet Tracer; topology diagrams and switch/router CLI verification screenshots can be attached via Decap CMS."
screenshots: []
github_link: ""
related_lab_url: "/labs/network-reconnaissance-enumeration/"
documentation: "/#training"
live_demo: ""
pdf: ""
published: true
draft: false
layout: "layouts/project.njk"
---

## Segmented Lab Design

```text
[ HQ Access Switches ]      [ Core Router / OSPF ]      [ Branch Edge Router ]
 (VLANs + DHCP Snooping) ---> (Extended ACLs / NAT) ===(IPsec VPN)=== [ Branch LAN ]
```
