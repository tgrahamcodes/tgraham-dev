# Thank you, for your service, account

## A full Active Directory attack chain, from broadcast poisoning to golden ticket

## Table of Contents

1. Overview
2. Lab Environment
3. Reconnaissance and Enumeration
4. Attack Techniques (index)
5. Detection Opportunities
6. Mitigation Strategies
7. Conclusion
8. References

---

## 1. Overview

This lab documents a simulated Active Directory penetration test against a small enterprise domain (**corp.local**), executing a full attack chain from credential capture through domain dominance.

The chain demonstrates credential attacks, Active Directory enumeration, privilege escalation, and lateral movement — ending with extraction of the `krbtgt` hash and a forged Golden Ticket granting persistent domain access.

Each technique has its own writeup with full methodology, evidence, detection, and mitigation — linked in the index below.

---

## 2. Lab Environment

```
        +----------------------+
        |   Parrot Security OS |
        |   Attacker Machine   |
        |   192.168.91.128     |
        +----------+-----------+
                   |
                   |  VMware Virtual Network
                   |
+------------------+-------------------+
|                                      |
|       Active Directory Network       |
|                                      |
|   +---------------------------+      |
|   | Windows Server 2025       |      |
|   | Domain Controller         |      |
|   | Domain: corp.local        |      |
|   | DNS / AD DS               |      |
|   | 192.168.91.129            |      |
|   +-------------+-------------+      |
|                 |                    |
|   +-------------+-------------+      |
|   | Windows 11 Client         |      |
|   | Domain Joined Workstation |      |
|   | CORP\jsmith               |      |
|   +---------------------------+      |
|                                      |
+--------------------------------------+
```

| System            | Operating System    | Role                        | IP Address     |
|-------------------|---------------------|-----------------------------|----------------|
| Domain Controller | Windows Server 2025 | Active Directory / DNS      | 192.168.91.129 |
| Workstation       | Windows 11 Pro      | Domain User Host            | 192.168.91.130 |
| Attacker          | Parrot Security OS  | Penetration Testing Machine | 192.168.91.128 |

- **Domain:** corp.local
- **Network:** 192.168.91.0/24
- **Virtualization:** VMware Workstation Pro
- **DNS:** Domain Controller

### Tools Used

| Tool | Purpose |
|------|---------|
| Responder | LLMNR/NBT-NS poisoning and credential capture |
| Hashcat | Offline password cracking |
| CrackMapExec | Active Directory enumeration and credential validation |
| BloodHound / SharpHound | Privilege escalation path analysis |
| Impacket | Kerberos attacks, credential dumping, pass-the-hash |

---

## 3. Reconnaissance and Enumeration

Initial reconnaissance identified accessible systems, users, and network resources before active exploitation.

| Activity | Purpose |
|----------|---------|
| Network host identification | Map live systems in 192.168.91.0/24 |
| SMB share discovery | Find accessible network resources |
| Domain user enumeration | Build a target list of accounts |
| AD relationship discovery (BloodHound) | Chart privilege escalation paths |

---

## 4. Attack Techniques

| # | Attack | MITRE ATT&CK | Writeup |
|---|--------|--------------|---------|
| 4.1 | LLMNR / NBT-NS Poisoning | T1557.001 | [View](individual-attacks/llmnr-poisoning.md) |
| 4.2 | Kerberoasting | T1558.003 | [View](individual-attacks/kerberoasting.md) |
| 4.3 | BloodHound Privilege Escalation | T1087 / T1069 | [View](individual-attacks/bloodhound.md) |
| 4.4 | Pass-the-Hash | T1550.002 | [View](individual-attacks/pass-the-hash.md) |
| 5.1 | AS-REP Roasting | T1558.004 | [View](individual-attacks/as-rep-roasting.md) |
| 5.2 | SMB Share Enumeration | T1135 | [View](individual-attacks/smb-enumeration.md) |
| 5.3 | DCSync | T1003.006 | [View](individual-attacks/dcsync.md) |
| 5.4 | Golden Ticket | T1558.001 | [View](individual-attacks/golden-ticket.md) |

The full chain: **LLMNR poisoning → cracked NTLMv2 hash → Kerberoasting for service accounts → BloodHound path discovery → pass-the-hash domain takeover → AS-REP roasting, share enumeration, DCSync → Golden Ticket persistence.**

---

## 5. Detection Opportunities

Each technique writeup includes technique-specific detection guidance. Summary of primary indicators:

- **Kerberoasting (T1558.003):** abnormal volume of TGS requests (Event ID 4769) originating from a single workstation; note ticket encryption type — RC4 (0x17) vs AES (0x12) changes both cracking cost and baseline frequency
- **AS-REP Roasting (T1558.004):** Event ID 4768 with pre-auth type 0 for accounts where pre-authentication was disabled
- **DCSync (T1003.006):** Event 4662 with replication permissions (DS-Replication-Get-Changes) from a non-DC host
- **Pass-the-Hash (T1550.002):** Event 4624 logon type 9 (NewCredentials), or 4624/4625 anomalies between internal hosts
- **LLMNR/NBT-NS (T1557.001):** broadcast name-resolution traffic on UDP 5355/5353; any Responder-style response is anomalous in a hardened environment

These indicators are observable in Windows Event Logs, SIEM platforms, and network monitoring tools.

---

## 6. Mitigation Strategies

- disable LLMNR and NBT-NS across the environment via Group Policy
- enforce SMB signing to prevent relay attacks
- strong password policies and account lockout policies — particularly for service accounts (25+ character random passwords, or gMSA)
- deploy multi-factor authentication for privileged accounts
- least privilege for user and service accounts; tiered administrative model
- **rotate the krbtgt account password twice** after any suspected DCSync/Golden Ticket activity to invalidate forged tickets
- regularly audit Active Directory permissions and group memberships (BloodHound from the defensive side)
- monitor authentication logs for unusual patterns

---

## 7. Conclusion

The chain succeeded through stacked, mundane misconfigurations — not exotic vulnerabilities: LLMNR enabled by default, a Kerberoastable service account with a weak password, and over-permissive directory relationships.

The highest-leverage fix is the cheapest one: disabling LLMNR/NBT-NS breaks the first link of the chain, and without initial credential capture, every later stage requires a different — and harder — foothold.

In practice, the over-permissive directory relationships gave the greatest access: they turned a foothold into domain takeover, including the replication rights needed to obtain the `krbtgt` hash. The earliest single control that would have broken this documented chain was disabling LLMNR/NBT-NS, which prevents the initial credential capture and removes the foothold used by every later step.

---

## 8. References

- MITRE ATT&CK Framework
- Microsoft Active Directory Security Best Practices
- Kerberos Authentication Documentation (Microsoft)
- Impacket Tool Documentation
- BloodHound Project Documentation
- Responder Tool Documentation

---

*Disclaimer: This lab was conducted in an isolated virtual environment for educational and defensive security research purposes only.*
