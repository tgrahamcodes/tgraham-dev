# TRUN to the Dark Side

## Stack-Based Buffer Overflow Analysis — Vulnserver (TRUN)

**Status:** Complete  
**Vulnerability:** Stack-based buffer overflow ([CWE-121](https://cwe.mitre.org/data/definitions/121.html))  
**Target:** Vulnserver v1.00 on a Windows 11 VM  
**Testing platform:** Parrot Security OS  
**Tools:** Immunity Debugger, Mona.py, Metasploit Framework, Python 3, Netcat

## Table of Contents

- [Overview](#overview)
- [Environment Setup](#environment-setup)
- [1. Reconnaissance](#1-reconnaissance)
- [2. Fuzzing](#2-fuzzing)
- [3. Finding the Offset](#3-finding-the-offset)
- [4. Controlling EIP](#4-controlling-eip)
- [5. Identifying Bad Characters](#5-identifying-bad-characters)
- [6. Control-Flow Analysis](#6-control-flow-analysis)
- [7. Payload Analysis](#7-payload-analysis)
- [8. Validating Impact](#8-validating-impact)
- [Summary](#summary)
- [Detection Opportunities](#detection-opportunities)
- [Mitigation](#mitigation)
- [Conclusion](#conclusion)
- [References](#references)

## Overview

This lab investigates a classic stack-based buffer overflow in Vulnserver, a deliberately vulnerable Windows TCP server. The objective was to examine how an out-of-bounds write can corrupt a saved return address, demonstrate control of the 32-bit instruction pointer (EIP), and validate the security impact in a controlled virtual-machine environment.

The research covers fuzzing, debugger-assisted crash analysis, memory corruption, control-flow manipulation, and the role of exploit mitigations. The scope is limited to the deliberately vulnerable application and the documented lab systems; results are specific to the tested configuration.

## Environment Setup

| Role | Operating System | IP Address |
|---|---|---|
| Testing platform | Parrot Security OS | 192.168.86.43 |
| Vulnerable target | Windows 11 | 192.168.86.69 |

**Target software:** Vulnserver v1.00 (TCP port 9999), Immunity Debugger, Mona.py.

**Testing tools:** Python 3, Metasploit Framework, Netcat.

The use of EIP and 32-bit addresses reflects the architecture of the application under test, not necessarily the architecture of the Windows operating system.

## 1. Reconnaissance

The server's command interface was inspected using Netcat. The `HELP` response listed the available commands, and `TRUN` was selected for investigation because it is a known vulnerable command in this training application.

![Vulnserver accepting a connection](screenshots/vulnserver-received-connection.png)

## 2. Fuzzing

A Python fuzzer was used to submit progressively larger inputs to the vulnerable command while observing the process in Immunity Debugger.

**Observed result:** The server crashed at approximately 2,000 bytes. The debugger showed EIP containing `0x41414141` (four ASCII A characters), demonstrating that attacker-controlled input reached the instruction pointer.

The approximate crash threshold is distinct from the exact overwrite offset established in the next stage.

## 3. Finding the Offset

A cyclic pattern was used to distinguish individual input positions and calculate where the saved return address was overwritten.

![EIP containing a cyclic pattern value](screenshots/eip.png)

![Exact overwrite offset reported by the pattern utility](screenshots/msf-exact-offset.png)

**Observed result:** The exact EIP overwrite offset was 2,003 bytes in the tested configuration.

## 4. Controlling EIP

A controlled marker was used to verify the calculated offset independently of the initial crash.

![Debugger showing the controlled EIP marker](screenshots/BBBB.png)

**Observed result:** EIP contained `0x42424242` (four ASCII B characters), confirming control of the saved return address. This established control-flow corruption, but by itself did not yet prove arbitrary code execution.

## 5. Identifying Bad Characters

The input-handling behavior was examined with Mona.py by comparing a test byte sequence against the bytes present in memory. The null byte was excluded from the test because it is a common string terminator.

![Mona byte-array analysis](screenshots/mona-bytearray.png)

![Debugger evidence of byte-sequence comparison](screenshots/mona-shellcode.png)

**Observed result:** Mona reported the tested sequence as unmodified. No additional problematic bytes were observed. This finding applies to the tested input path; null bytes are not universally prohibited in every buffer overflow.

## 6. Control-Flow Analysis

Mona was used to inspect loaded modules for suitable control-flow instructions. The analysis identified a candidate in `essfunc.dll`, a library supplied with the vulnerable application.

![Mona module and pointer analysis](screenshots/mona-found-ptrs.png)

**Observed result:** Nine candidate pointers were reported. A candidate in `essfunc.dll` was selected for the lab demonstration.

The successful result is specific to the loaded modules and runtime protection settings of this process. A module's ASLR characteristics alone do not establish whether DEP is enabled for the entire process.

## 7. Payload Analysis

The Metasploit Framework was used to prepare the demonstration payload for the tested 32-bit Windows process.

![Payload generation output from the lab](screenshots/msfvenom.png)

**Observed result:** The original lab notes record a 351-byte encoded payload. The encoding was used for input compatibility, not as proof of endpoint detection evasion.

## 8. Validating Impact

The final controlled test resulted in a reverse shell from the vulnerable Windows application to the Parrot OS testing system.

![Reverse shell received from the vulnerable lab application](screenshots/shell.png)

**Observed result:** Remote code execution was demonstrated in the tested process context. The available documentation does not establish administrator or SYSTEM privileges, so no privilege escalation is claimed.

## Summary

| Finding | Observed Result |
|---|---|
| Vulnerability class | Stack-based buffer overflow (CWE-121) |
| Affected command | `TRUN` |
| Approximate crash size | 2,000 bytes |
| Exact EIP overwrite offset | 2,003 bytes |
| Instruction pointer control | Confirmed with a controlled marker |
| Byte-sequence comparison | No additional bad characters observed |
| Control-flow candidate | `essfunc.dll` |
| Final impact | Reverse shell in the tested lab process context |

The results demonstrate a progression from an availability failure to controlled memory corruption and ultimately code execution in a deliberately vulnerable application.

## Detection Opportunities

The following are proposed detection opportunities, not detections validated during this lab:

- Unexpected application crashes or repeated access violations in network-facing processes.
- Unusually large or malformed requests to the affected service.
- Windows Error Reporting and application crash telemetry indicating memory corruption.
- Unexpected process creation or outbound connections associated with a network-facing application.
- Endpoint exploit-protection alerts where the relevant mitigations and monitoring are enabled.

Correlating network activity, application crashes, process telemetry, and outbound connections provides greater context than any individual signal alone.

## Mitigation

### Correct the underlying vulnerability

- Enforce destination-buffer capacity before copying untrusted input, accounting for terminators where required.
- Reject malformed or oversized requests before processing them.
- Prefer memory-safe languages or bounded, carefully reviewed memory operations where practical.
- Add regression tests, fuzz testing, and memory-safety instrumentation during development.

### Reduce exploitability and impact

- Enable compiler stack protection, such as Microsoft's `/GS` option.
- Enable address space layout randomization (ASLR) and data execution prevention (DEP/NX) where compatible.
- Apply appropriate Windows exploit-protection settings and validate application compatibility.
- Run network-facing services with least privilege, restrict unnecessary network exposure, and monitor unexpected outbound connections.

These protections reduce exploitability and potential impact, but do not repair the underlying out-of-bounds write.

## Conclusion

This lab demonstrated the security impact of unsafe memory handling in a deliberately vulnerable network service. Debugger evidence established the difference between a process crash, control of the instruction pointer, and actual code execution.

The exercise strengthened practical understanding of stack memory, 32-bit control flow, fuzz testing, debugger-assisted analysis, and the defensive importance of memory-safe implementation and runtime exploit mitigations.

The results are specific to the lab configuration and do not establish that the same behavior would occur in a hardened application or a differently configured Windows environment.

## References

- [MITRE CWE-121: Stack-based Buffer Overflow](https://cwe.mitre.org/data/definitions/121.html)
- [Microsoft: Exploit protection reference](https://learn.microsoft.com/defender-endpoint/exploit-protection-reference)
- [Microsoft: Apply mitigations to help prevent attacks through vulnerabilities](https://learn.microsoft.com/defender-endpoint/exploit-protection)

