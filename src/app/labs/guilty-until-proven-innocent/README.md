# Guilty Until Proven Innocent

## Binary Triage and Untrusted Software Analysis

**Author:** Tom Graham  
**Platform:** Parrot Security OS (bare metal)  
**Date:** May 2026  
**Series:** Security Research Portfolio — tgraham.dev  
**Status:** Complete — three case studies

**Disclaimer:** This research is educational. The scenarios involving "my friend" are fictional. No analyzed executable samples, cracked software, or license tokens are distributed in this repository. This project does not endorse software piracy or unauthorized use of offensive security tooling.

---

## Table of Contents

- [Overview](#overview)
- [Case 01 — The Cure Was the Impending Disease](#case-01--the-cure-was-the-impending-disease)
- [Case 02 — SUP3R SECURITY TOOLZ](#case-02--sup3r-security-toolz)
- [Case 03 — What Is Federal Prison, Alec?](#case-03--what-is-federal-prison-alec)
- [Comparative Findings](#comparative-findings)
- [Defensive Recommendations](#defensive-recommendations)
- [Conclusion](#conclusion)
- [References](#references)

---

## Overview

In cybersecurity, getting the right tools and learning to use them effectively matters. So does knowing whether you can trust the tools in the first place.

A file from a friend deserves the same initial skepticism as a file from an unknown source. And if you are downloading anything advertised as a "great free tool to hack Facebook," please reconsider your learning experience.

The objective of this lab was to assess three untrusted software distributions, distinguish legitimate vendor components from unauthorized modifications, interpret antivirus findings in context, and evaluate the risk of executing unknown software with elevated privileges.

The three cases illustrate different trust boundaries: a modified security utility, an unauthorized patch for a commercial exploitation framework, and a redistributed adversary-emulation toolkit. The individual case write-ups contain the supporting analysis and evidence; this README is the comparative summary.

### Triage approach

The documented cases consider archive structure, file provenance, signatures where available, antivirus detection results, and static inspection of suspicious components. Dynamic testing, when needed, belongs in a dedicated isolated analysis environment rather than a trusted host.

Detection counts are historical observations, not risk scores. Neither a digital signature on one component nor a zero-detection result establishes that an entire archive is safe. The conclusions below are limited to the behavior described in the case summaries; they do not establish the absence of additional malicious functionality.

---

## Case 01 — The Cure Was the Impending Disease

**Scenario:** My friend downloaded a popular security application that he claims is a "forever" version. The goal is to figure out what he means by forever — and whether trusting the bundle was a good idea.

### Archive structure

```text
ZIP (1 reported detection)
└── RAR (2 reported detections; via-tor and INNO metadata)
    ├── mbam-setup-2.2.0.1024.exe
    └── Crack/
        └── MBAMToolBox2.exe
```

### Findings

- The archive contained an installer identified as Malwarebytes and a separate unauthorized modification utility.
- The documented utility modified the Windows hosts file to interfere with license validation.
- The utility requested administrative privileges and exhibited behaviors identified in the original analysis as evasion-related.

### Risk assessment

**High — untrusted privileged software and unauthorized system modification.**

The identified behavior was consistent with license circumvention. That does not establish that the utility was harmless to the person running it. Modification of a protected system file and execution with administrative privileges are meaningful security risks regardless of the intended licensing effect.

A malicious actor could have bundled additional code alongside the utility, and you might have run it without hesitation because your friend said it was fine. That is the impending disease.

Pay the devs. Coding is hard.

**[Full Case 01 write-up and evidence](./case01/case01-Malwarebytes.md)**

---

## Case 02 — SUP3R SECURITY TOOLZ

**Scenario:** My friend listened to my explanation of the previous case and now thinks he is a h4x0r. He downloaded a commercial security framework from an unofficial source and claims it is acting bizarrely. Time to inspect the distribution instead of trusting the packaging.

### Archive structure

```text
hidd3nw4rez.tar.gz
├── Linux/
│   ├── metasploit-linux-x64-installer.run
│   ├── patch.sh
│   └── license.rb
└── Windows/
    ├── metasploit-windows-x64-installer.exe
    └── Patch.bat
```

### Findings

- The archive contained Linux and Windows installers alongside unauthorized patch components.
- The original analysis identified a Rapid7 signature on the Windows installer. Signature trust and integrity apply to the signed component, not automatically to other files in the archive.
- Inspection of the patch components identified unauthorized licensing changes and execution with elevated privileges.

### Risk assessment

**High — untrusted code executing with elevated privileges inside a security-sensitive application.**

The documented modification targeted licensing, but the provenance of the patch remained untrusted. A legitimate vendor installer does not make a third-party patch legitimate or safe.

Unknown code running as root inside a professional exploitation framework is the security equivalent of handing someone your keys and asking them to only open the front door.

**[Full Case 02 write-up and evidence](./case02/case02-MetasploitPro.md)**

---

## Case 03 — What Is Federal Prison, Alec?

**Scenario:** My fictional friend, whose very secret hacker handle is Alec, has decided Metasploit is too much work and wants a point-and-click solution. The goal is to finish this lab, inspect the software, and perhaps find a new imaginary friend.

### Archive structure

```text
Cobalt Strike.zip
├── Server/
│   ├── TeamServerImage
│   └── cobaltstrike.auth
└── Client/
    └── cobaltstrike-client.jar
```

### Findings

- The server component received zero reported antivirus detections at the time of analysis.
- The client JAR received 45 reported detections, including Cobalt Strike family labels and detections associated with offensive capabilities.
- The original static analysis identified components consistent with documented Cobalt Strike functionality, including embedded exploit-related and privilege-related features.

### Risk assessment

**High — untrusted redistribution of a powerful dual-use security framework.**

The detection labels and static findings were consistent with known offensive functionality. That observation helps explain why security products may flag this software, but it cannot establish that every detection was benign or that the distribution had not been modified.

Similarly, zero detections on the server component are not proof of authenticity or safety. The risk includes both the capabilities of the software itself and the unknown provenance of this particular distribution.

Use properly licensed security tooling only in authorized environments. My fictional friend has exhausted his fictional privileges.

**[Full Case 03 write-up and evidence](./case03/case03-CobaltStrike.md)**

---

## Comparative Findings

| Case | Primary finding | Trust boundary | Disposition |
| --- | --- | --- | --- |
| 01 — Malwarebytes | Unauthorized licensing modification and protected-file changes | Untrusted privileged utility | Do not execute on trusted systems |
| 02 — Metasploit Pro | Vendor installers bundled with unauthorized patches | Signed installer versus unsigned or unverified companion code | Reject unofficial distribution |
| 03 — Cobalt Strike | Detection labels consistent with offensive functionality; provenance unresolved | Dual-use capabilities versus distribution integrity | Reject unofficial distribution |

These are qualitative risk assessments based on the documented findings, not measured malware probabilities or exhaustive behavioral verdicts.

The shared lesson is that file identity, intended behavior, provenance, and execution privileges are different dimensions of risk. A tool may be recognizable, and some of its components may be authentic, while the distribution as a whole remains unsafe to trust.

## Defensive Recommendations

- Obtain software directly from authorized vendors or verified distribution channels.
- Verify signatures and published hashes where available; do not extend trust from a signed component to unrelated companion files.
- Treat antivirus results as evidence to investigate rather than a binary safe/unsafe verdict.
- Use dedicated, isolated analysis environments with controlled networking, no personal credentials, and appropriate separation from production systems.
- Monitor unexpected privileged execution, unauthorized system-file changes, and execution of untrusted scripts.
- Document evidence, analytical limitations, and the reasoning behind each disposition.
- Respect licensing requirements and obtain authorization before using offensive security tools.

## Conclusion

Three untrusted distributions, three different mechanisms, and the same underlying problem: trusting the packaging instead of investigating what is inside it.

The purpose of this lab was not to make pirated software work. It was to examine suspicious distributions, interpret evidence, distinguish known functionality from additional risk, and make a defensible decision about whether software should be trusted.

The case studies are complete. That does not mean the samples were proven safe; the analysis supports rejecting the unofficial distributions rather than trusting them on a production system.

Guilty until proven innocent — and a green antivirus report is not an acquittal.

## References

- [VirusTotal — How it works](https://docs.virustotal.com/docs/how-it-works)
- [VirusTotal — Contributors and detection sources](https://docs.virustotal.com/docs/contributors)
- [NIST SP 800-83 Rev. 1 — Guide to Malware Incident Prevention and Handling](https://csrc.nist.gov/pubs/sp/800/83/r1/final)
