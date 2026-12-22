# There Is No Place Like 127.0.0.1

## Building a Home SOC From Bare Metal Up

**Author:** Tom Graham  
**Platform:** Parrot Security OS (bare metal), hosting an Ubuntu Server 22.04 VM  
**Stack:** Wazuh, Netdata, Sysmon, OpenWrt, VMware Workstation Pro  
**Series:** Security Research Portfolio — [tgraham.dev](https://tgraham.dev)  
**Status:** Complete — historical lab implementation

> **Scope:** Every device in this write-up is mine, sitting in my home, on a network I control. Nothing here is pointed at anything I do not own. The only thing under attack in this lab is my own free time.

> This report documents the environment at the time of testing, not my current production home network. Subsequent infrastructure changes are separate projects.

## Table of Contents

- [Overview](#overview)
- [The Cast](#the-cast)
- [Step Zero: Pin Everything Down](#step-zero-pin-everything-down)
- [Neptune Gets a Makeover](#neptune-gets-a-makeover)
- [How Is the Router Feeling? Netdata](#how-is-the-router-feeling-netdata)
- [How Is the Security Doing? Wazuh](#how-is-the-security-doing-wazuh)
- [The Agents](#the-agents)
- [Getting the Router's Logs Into Wazuh](#getting-the-routers-logs-into-wazuh)
- [The Part Where the Clock Lied](#the-part-where-the-clock-lied)
- [Keeping the Lights On, the Hard Way](#keeping-the-lights-on-the-hard-way)
- [Making It Earn Its Keep: Detection Engineering](#making-it-earn-its-keep-detection-engineering)
- [One Full Test, Start to Finish: Kerberoasting](#one-full-test-start-to-finish-kerberoasting)
- [Where This Leaves Things](#where-this-leaves-things)
- [References](#references)

---

## Overview

Every other lab in this portfolio is something I *did*. This one is the place I did it in.

Before you can write a convincing "I popped a domain controller" write-up, the domain controller, the attacker box, the network it all rides on, and ideally something quietly watching the whole mess have to exist somewhere. For a while that somewhere was "whatever VM I spun up that afternoon and deleted by Friday." That stops being good enough the moment you want to actually *detect* the attacks instead of just running them.

So I built a SOC. A real one, small but real, out of the hardware already sitting in the room: a router, a desktop, and a laptop, plus the VMs riding on top of them. The desktop runs the virtualized environment. The router feeds it logs. The endpoints report in like good little agents. And in the middle sits Wazuh, watching all of it and occasionally yelling about things that turn out to be the kernel being dramatic.

This is the write-up for the environment that makes the other labs possible. It is, in the most literal sense, a lab built to do labs.

### Project outcomes

- Centralized Linux, macOS, Windows, and router security telemetry.
- Separated infrastructure health monitoring from security event analysis.
- Configured custom Wazuh rules and tuned alert severity for three security tools.
- Investigated a file-integrity warning and a clock synchronization alert.
- Validated an end-to-end Kerberoasting detection mapped to MITRE ATT&CK T1558.003.
- Configured service and VM startup to reduce monitoring interruptions.

There really is no place like 127.0.0.1.

---

## The Cast

| Host | Role | OS | Lab address |
|---|---|---|---|
| Parrot (bare metal) | Hypervisor, test platform, Wazuh agent | Parrot Security OS | 192.168.8.118 |
| Ubuntu Server (VM) | Wazuh manager, indexer, dashboard | Ubuntu Server 22.04 | 192.168.8.238 |
| Mac endpoint | Wazuh agent | macOS (M1) | 192.168.8.184 |
| DC01 | Domain controller (`corp.local`), Wazuh agent | Windows Server 2025 | 192.168.8.10 |
| DESKTOP42 | Domain workstation, Wazuh agent | Windows 11 Pro | 192.168.8.11 |
| Neptune (MT6000) | Edge router, log source, Netdata host | OpenWrt | 192.168.8.1 |

The Ubuntu Server box is a VM living inside VMware Workstation Pro on the Parrot desktop. That detail matters more than it looks, and we will get to why a virtual machine forced me to go fight my own power settings.

![Historical SOC architecture](screenshots/soc-lab-architecture.svg)

---

## Step Zero: Pin Everything Down

Before a single log moves, addresses have to stop moving.

My Ubuntu Server VM landed on `192.168.8.238` by way of DHCP rolling the dice, and by the time I noticed I already had scripts, cron jobs, and a frankly embarrassing amount of muscle memory all assuming that address. Letting it drift would have quietly broken half of them at the worst possible moment, which is the only moment things ever break.

So I reserved it. The server, endpoints, and domain controller received fixed DHCP leases or static addresses. The domain controller especially needs a stable address because it also provides the domain's DNS service.

Everything that matters has a known address. DHCP reservations also make it easier to correlate source addresses with monitored hosts, though they are not a substitute for authenticated host identity.

![OpenWrt static DHCP leases](screenshots/soc-lab-dhcp-leases.png)

---

## Neptune Gets a Makeover

The router is named Neptune and it runs OpenWrt. I wanted control of the firewall, logging, and monitoring configuration rather than depending exclusively on the stock firmware.

I also could not leave the LuCI login screen alone. The default theme is fine in the way hospital lighting is fine. So Neptune now greets me with a Catppuccin Frappé skin, a fjord, and a boat, because if I am going to log into this thing constantly I would like it to be pleasant about it. None of this makes the network more secure. All of it makes me more likely to actually look at the router instead of avoiding it.

![Custom LuCI login skin](screenshots/soc-lab-router-rice.png)

Underneath the paint, Neptune is doing real work. banIP runs on nftables, with log-driven blocking configured for selected authentication failures. DNS query logging is enabled, and WAN drops are logged with rate limiting so a port scan informs me without burying the indexer. The exact service coverage and ban thresholds are configuration-dependent.

None of this is exotic, but it is the difference between a router and a sensor.

![OpenWrt status dashboard](screenshots/soc-lab-router-homepage.png)

---

## How Is the Router Feeling? Netdata

Two different questions get asked about this network, and they are not the same question.

The first is **"is the hardware okay?"** That is Netdata's job. It runs on Neptune as a Docker container and provides real-time router telemetry: CPU, memory, interface throughput, and process information. It is the dashboard I glance at when something feels slow.

Getting Docker onto this router was its own small adventure, which is the polite word for it. The MT6000 kernel configuration presented container-networking limitations during setup, so I used host networking as a workaround. With read-only host mounts for `/proc`, `/sys`, and `/etc/os-release`, the container could collect host telemetry rather than just its own resource usage.

Host networking and host filesystem visibility reduce container isolation. Restricting dashboard access and minimizing mounted resources are important considerations for this design.

![Netdata router monitoring dashboard](screenshots/soc-lab-netdata-screen.png)

---

## How Is the Security Doing? Wazuh

The second question is **"is anything trying to ruin my day?"** That one is Wazuh's, and it lives on the Ubuntu Server VM: manager, indexer, and dashboard, with the performance analyzer service also present in this installation.

Netdata primarily provides numeric time-series metrics; Wazuh primarily processes security logs and events through decoders and rules. Integrations are possible, but I chose to keep these responsibilities separate instead of forcing both workflows into one dashboard.

Netdata answers "is it healthy?" Wazuh helps answer "is something suspicious happening?" Different layer, different tool, different pane. The router's health monitoring stays at the edge, and Wazuh sits inside doing event analysis.

![Wazuh login](screenshots/soc-lab-wazuh-open.png)

---

## The Agents

Wazuh receives telemetry from the Parrot desktop, the Mac, and the two Windows systems, including the domain controller. The original notes reported five active agents, but the host inventory identifies four distinct external agent hosts; the fifth registration is not identified in this report. All documented hosts were on the same flat subnet.

![Wazuh agents overview](screenshots/soc-lab-wazuh-homepage.png)

The Ubuntu manager host did not have a separate Wazuh agent. That does not mean it was completely unmonitored: its own manager-side logcollector collected selected local security tool logs. Full host monitoring coverage remained a known gap. Honest beats tidy.

### File Integrity Monitoring on the Mac

On the Mac, syscheck monitors configured paths for file changes. File integrity monitoring can report paths, change types, and hash information depending on the configured checks. I configured FIM as an endpoint visibility control; no separate event screenshot is included in the current evidence set.

### Security Configuration Assessment

SCA evaluates the Mac against configured policy checks. The score is the headline. The interesting part is always the failed checks, which are a to-do list pretending to be a report card. A separate scorecard screenshot is not available in this report.

### A Lynis Scan That Reports In

The Mac also runs Lynis on a schedule, with results reported to Wazuh. Real-time detection rules catch what is happening *now*; the scheduled audit is the slower second opinion on how the box is holding up over time.

### Teaching the Manager to Read rkhunter, Lynis, and ClamAV

The manager runs three security tools locally, and there is no reason their findings should die in a logfile nobody reads. I configured the manager's logcollector to read their logs:

```xml
<localfile>
  <log_format>syslog</log_format>
  <location>/var/log/rkhunter.log</location>
</localfile>
<localfile>
  <log_format>syslog</log_format>
  <location>/var/log/lynis.log</location>
</localfile>
<localfile>
  <log_format>syslog</log_format>
  <location>/var/log/clamav/clamav.log</location>
</localfile>
```

![Security tool log collection and rules](screenshots/soc-lab-rules-log-injest.png)

Getting the lines in is the easy half. The interesting half is deciding which ones deserve attention.

**ClamAV** was the satisfying one. Its stock Wazuh detection fired at level 8 in my setup. I added a custom rule for malware findings in the scan log, rated at level 12. I proved both alert paths with the harmless EICAR antivirus test signature: the stock alert from the journal and the custom alert from the logfile. Belt and suspenders, with the suspenders set to yell.

```xml
<rule id="100113" level="12">
  <match>FOUND$</match>
  <location>/var/log/clamav/clamav.log</location>
  <description>ClamAV: Malware detected in scan log</description>
  <group>virus,pci_dss_10.6.1,</group>
</rule>
```

This is the original lab rule. Its matching behavior should be validated against positive and negative log samples before production use; duplicated alerts from the journal and file are another tuning opportunity.

**Lynis** was the opposite problem: too eager. One audit produced zero warnings and 45 suggestions, and a SOC that throws 45 medium-priority alerts every time a box audits itself is a SOC you stop looking at by Thursday. I assigned warnings level 9 and hardening suggestions level 3. Whether lower-level events are retained, indexed, or shown depends on the Wazuh alert threshold and archive configuration.

**rkhunter** taught the lesson it always teaches, which is that the analyst is the detection. On its first scheduled run it flagged a change to `/etc/passwd`. I pulled the log, reviewed the change, and confirmed that it aligned with package installs I had performed. Only after that did I update the baseline using `--propupd`. Re-baselining before investigation is how you bless an unknown change as trusted.

rkhunter performs several classes of checks, including file property changes and indicators associated with rootkits. Its warnings require context and investigation; they are not automatic proof of compromise.

Three tools, three different rule-level decisions. That is the unglamorous middle of detection engineering: tuning the boring sources so the dashboard is worth looking at on a normal day.

### Sysmon on the Windows Boxes

Both DC01 and DESKTOP42 run Sysmon using Olaf Hartong's modular configuration. Sysmon provides additional process, network, and registry telemetry where configured. Applicable rules include ATT&CK metadata; not every event necessarily carries a technique tag.

The Wazuh agent collects the Sysmon event channel alongside standard Windows event logs. The Kerberoasting detection later in this report uses the Windows Security event log, with its ATT&CK mapping supplied by the custom Wazuh rule.

---

## Getting the Router's Logs Into Wazuh

Neptune does not run a Wazuh agent. It runs OpenWrt, and it can talk syslog, so that is the road in.

The router forwards its system log to the manager over UDP port 514. These are the router-side settings from this implementation:

```sh
uci set system.@system[0].log_ip='192.168.8.238'
uci set system.@system[0].log_port='514'
uci set system.@system[0].log_proto='udp'
uci commit system
/etc/init.d/log restart
```

The corresponding receiver must be configured for the selected protocol and authorized source. The Wazuh version was not recorded in this write-up; consult the appropriate version-specific documentation when reproducing the receiver setup.

With the manager processing the incoming events, router authentication and system activity appeared as Wazuh alerts with rule IDs and applicable compliance metadata. Compliance mappings help categorize evidence; they do not certify compliance.

![OpenWrt syslog forwarding and Wazuh alerts](screenshots/soc-lab-owrt-ubuntu-server.png)

UDP syslog does not provide reliable delivery, encryption, or strong sender authentication. A protected transport and isolated management network would be preferable for production deployments.

---

## The Part Where the Clock Lied

Here is the kind of thing a SOC is actually for, and it is not always a hacker.

Netdata raised a `system_clock_sync_state` warning on Neptune. I checked it anyway, because "probably nothing" is exactly how you end up with logs timestamped in 1970 and a correlation engine that thinks Tuesday happened before Monday.

```sh
date
uci show system | grep -i ntp
logread | grep -i ntp
```

The displayed clock was correct, NTP servers were configured, and I found no relevant error in the available logs. I suspected a transient synchronization-state issue, potentially related to startup or clock adjustments. The precise root cause and RTC behavior were not independently established.

I treated the alert as a likely benign condition at the time of investigation, rather than proof that synchronization could never fail. A router with a genuinely bad clock can undermine the timestamps it forwards to Wazuh, and in a SOC a lie about *when* is as bad as a lie about *what*.

![Netdata clock synchronization warning](screenshots/soc-lab-netdata-time-error-main-page.png)

---

## Keeping the Lights On, the Hard Way

The entire SOC depends on a VM staying alive on a desktop. If that desktop sleeps, suspends, or hibernates, monitoring is interrupted. At one point my machine helpfully went to sleep on its own, took the VM with it, and left me dealing with VM state and locked files. I am told this is character building. It did not feel like it.

I addressed availability in three layers. First, I enabled the Wazuh services inside the Ubuntu guest and VMware services on the Parrot host. Then I configured a systemd unit on the host to start the VM in the background at boot and request a graceful shutdown on host shutdown.

```ini
[Unit]
Description=Start Wazuh Ubuntu Server VM
After=network.target vmware.service

[Service]
Type=oneshot
RemainAfterExit=yes
User=tom
ExecStart=/usr/bin/vmrun start "/home/tom/vmware/Ubuntu Server 64-bit/Ubuntu Server 64-bit.vmx" nogui
ExecStop=/usr/bin/vmrun stop "/home/tom/vmware/Ubuntu Server 64-bit/Ubuntu Server 64-bit.vmx" soft

[Install]
WantedBy=multi-user.target
```

![Wazuh VM systemd unit](screenshots/soc-lab-no-sleep-ever.png)

I also configured VMware not to suspend the guest automatically.

![VMware power options](screenshots/soc-lab-power-must-stay-on.png)

Finally, I masked the standard systemd sleep targets on the host:

```sh
sudo systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target
```

These settings reduce ordinary software-triggered sleep interruptions; they do not prevent power loss, hardware faults, every possible suspend mechanism, or VM failures. The unit automates startup and requests graceful shutdown but does not independently supervise VM health. Backups and recovery testing remain important.

---

## Making It Earn Its Keep: Detection Engineering

A SOC that has never fired an alert is a screensaver. Wazuh ships with a general-purpose ruleset, but the defaults are not tailored to every environment. So I wrote my own rules in `local_rules.xml`.

| Rule | Intended detection | Level |
|---|---|---:|
| 100100 | Nmap execution | 10 |
| 100101 | Password cracking tool execution | 12 |
| 100102 | Wireless security tool execution | 12 |
| 100103 | Metasploit execution | 12 |
| 100104 | MITM tool execution | 10 |
| 100105 | `/etc/passwd` modification | 12 |
| 100106 | `/etc/shadow` modification | 14 |
| 100107 | Access to `/root` | 10 |
| 100108 | Kernel module load/unload | 12 |
| 100109 | Exploitation tool execution | 10 |
| 100110 | Lynis security warning | 9 |
| 100111 | Lynis hardening suggestion | 3 |
| 100112 | Possible Kerberoasting activity | 12 |
| 100113 | ClamAV malware detection | 12 |

These are the original configured priorities, not measured incident probabilities. Tool execution and sensitive file activity may have legitimate explanations. The table documents intended coverage; it does not claim that every rule was independently tested or that it detects all variants of the corresponding behavior.

It is not a coincidence that this list reads like a table of contents for the other labs. This is the SOC learning to recognize the things I already know how to do. Building the detection for an attack you understand from the offensive side is the whole point of going purple.

---

## One Full Test, Start to Finish: Kerberoasting

### Controlled test

The test used an existing authorized lab domain account to generate service ticket activity associated with the Kerberoasting technique. The target service account was `sqlservice` on the Windows Server 2025 domain controller. SMB signing was enforced in this environment.

![Controlled Kerberoasting test against the lab domain controller](screenshots/soc-lab-kerberoast2.png)

The observed ticket used AES256 encryption (Kerberos encryption type 18, or `0x12` in Windows event logs). The test account had a weak password that was recovered in the controlled exercise. AES increases the cost of offline guessing relative to RC4 but does not eliminate the risk of weak service account passwords.

![Controlled password recovery result](screenshots/soc-lab-kerberoast.png)

### The detection

A Kerberos service ticket request is recorded on the domain controller as Windows Security Event 4769 when the relevant auditing is enabled. This event occurs during legitimate domain activity, so alerting on every 4769 would be pure noise. In the initial test, the event reached Wazuh but did not generate the custom alert I wanted.

I created rule 100112 to identify a subset of ticket requests based on service account naming and ticket encryption type, mapping the alert to **MITRE ATT&CK T1558.003 — Kerberoasting**, under Credential Access.

![Rule 100112 in local_rules.xml](screenshots/soc-lab-rules-kerberoas.png)

With the rule in place, I repeated the controlled test and observed a level 12 alert identifying `sqlservice`.

![Rule 100112 firing during the controlled test](screenshots/soc-lab-kerberoast-freakout.png)

The event included the reporting domain controller, the source address, the targeted service account, and the AES256 encryption type. This is the raw material a real triage starts from.

![Kerberoasting alert in Wazuh](screenshots/soc-lab-wazuh-kerberoast-output.png)

![Rule detail with ATT&CK mapping](screenshots/soc-lab-wazuh-mitre-output.png)

![ATT&CK technique view in Wazuh](screenshots/soc-lab-kerberoast-rule.png)

### Validation results and limitations

| Validation step | Reported outcome |
|---|---|
| Controlled service ticket activity | Executed |
| Domain controller telemetry | Event 4769 received |
| Custom rule 100200 | Level 12 alert observed |
| Target and source context | Available in the alert |
| MITRE ATT&CK classification | T1558.003 displayed |
| Benign baseline / false-positive rate | Not measured |
| Detection coverage across attack variants | Not established |

A request for a user-associated service account can be legitimate. A dollar-sign suffix is a useful naming heuristic, not definitive account classification (for example, managed service accounts can also use that suffix). AES ticket requests are common in normal environments. The rule is therefore a candidate indicator, not a definitive determination of malicious activity.

For future tuning, compare against normal service usage, request volumes, source hosts, account context, and supported ticket encryption types. Correlate with endpoint telemetry where available. The original test demonstrates detection of one observed scenario; it does not establish a production false-positive rate or prove that offline password recovery itself was visible to Wazuh.

That is the whole loop: controlled activity, telemetry collection, custom rule matching, and a dashboard alert mapped to ATT&CK. Not just "I installed Wazuh." A detection pipeline validated end to end for a specific test.

---

## Where This Leaves Things

What existed at the time of this lab was a working SOC built out of a router, a desktop, and a laptop, plus the VMs riding on top. Wazuh collected endpoint telemetry and router syslog. Netdata watched the router's health. Local security tool logs were integrated and tuned, a potentially benign configuration change was investigated, and a custom detection caught a controlled Kerberoasting test.

It is not enterprise. It was never trying to be. It is a real detection environment I built and instrumented well enough to watch myself attack it, which is the entire point of the project.

And it is done. The implementation objective was met. That does not mean every alert was perfect or every component had exhaustive testing.

### Someday, a Bigger Tier

These items are outside the completed project's scope:

- Dedicated lab VLAN and restricted monitoring flows.
- Credentialed vulnerability scanning and findings integration.
- Expanded monitoring of the Wazuh manager host.
- Secure syslog transport and monitoring of collection failures.
- Adversary emulation and repeatable detection validation, including benign controls.
- Backup, recovery, and availability testing.

There is a more ambitious version of this somewhere down the road. The detections are written; the next phase is grading them, and grading takes a different kind of patience than building.

So that is not a cliffhanger. It is a someday. For now the defense stands on its own, and the only thing it is waiting on is me having a free weekend that does not get eaten by a font config.

There is no place like 127.0.0.1 — and now there is something living there worth coming home to.

---

## References

- [Wazuh — Local log collection configuration](https://documentation.wazuh.com/current/user-manual/reference/ossec-conf/localfile.html)
- [Wazuh — Syslog collection](https://documentation.wazuh.com/current/user-manual/capabilities/log-data-collection/syslog.html)
- [Wazuh — Alert management](https://documentation.wazuh.com/current/user-manual/manager/alert-management.html)
- [Wazuh — Event logging and archives](https://documentation.wazuh.com/current/user-manual/manager/event-logging.html)
- [Microsoft — Windows Security Event 4769](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4769)
- [Microsoft — Sysmon configuration](https://learn.microsoft.com/en-us/windows/security/operating-system-security/sysmon/how-to-enable-sysmon)
- [MITRE ATT&CK — Kerberoasting (T1558.003)](https://attack.mitre.org/techniques/T1558/003/)
- [MITRE ATT&CK — Kerberoasting detection strategy](https://attack.mitre.org/detectionstrategies/DET0157/)
- [Olaf Hartong — Sysmon Modular](https://github.com/olafhartong/sysmon-modular)
