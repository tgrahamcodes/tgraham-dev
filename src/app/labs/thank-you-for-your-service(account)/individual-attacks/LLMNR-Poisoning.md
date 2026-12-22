# LLMNR Poisoning

---

&nbsp;

Responder:

<img src="../screenshots/responder.png" width="400">
<img src="../screenshots/responder2.png" width="450">

---


## Conduct LLMNR Poisoning using Responder

![Responder Capture](../screenshots/responder-hash.png)

---

```bash
sudo responder -I eth0 > hash.txt
```

This command runs Responder and redirects stdout to a file so the captured hash can be easily copied for cracking.

---

&nbsp;

## Cracking the NTLMv2 Hash using Hashcat

```bash
hashcat -m 5600 hashes.txt /usr/share/wordlists/rockyou.txt
```

Hashcat is a GPU-accelerated password cracking tool. The `-m` argument specifies the hash type — in this case `5600` for NTLMv2, which is the format captured by Responder. This cracks the hash and reveals the plaintext password. You can see in the screenshot below at the very end of the hash it says 'Welcome1'.

![Hashcat](../screenshots/hashcat-rockyou.png)

---

&nbsp;

## Validating Credentials using CrackMapExec

```bash
crackmapexec smb 192.168.91.129 -u j.smith -p Welcome1
```

This validates the cracked credentials against the Domain Controller. This screenshot shows how the credentials that were entered are valid for the user JSmith.

CrackMapExec can also be used for password spraying across multiple accounts or hosts.

![CrackMapExec](../screenshots/crackmapexec.png)

---

## Detection

**MITRE ATT&CK:** T1557.001 — Adversary-in-the-Middle: LLMNR/NBT-NS Poisoning and SMB Relay

- LLMNR poisoning is almost invisible on the victim host — nothing crashes, nothing logs locally. Detect it from the network and from what happens after.

- Network: LLMNR (UDP 5355) and NBT-NS (UDP 137) responses coming from a host that isn't the DNS server or a DC. Any responder to those queries is either legitimate or Responder. A simple baseline: capture LLMNR traffic and alert on answers from unexpected hosts.

- 4624, Logon Type 3 + NTLM against a workstation or attacker host — the captured hash being used is often the loudest event in the chain.

- 4776 (NTLM credential validation) on a host that normally only sees Kerberos.

- No corresponding 4768 — a domain account authenticating with NTLM to a non-DC host, where Kerberos would be expected, is the anomaly.

- Caveat: if LLMNR is disabled, this attack fails at step one — which means the "detection" that matters most is a configuration check, not a log query. Audit whether LLMNR/NBT-NS is even enabled.

## Mitigation

- Disable LLMNR via GPO (Computer Configuration → Administrative Templates → Network → DNS Client → Turn off Multicast Name Resolution).

- Disable NBT-NS on the adapter (NetBIOS over TCP/IP → Disabled), or via DHCP option.
DNS is the answer: if name resolution falls back to DNS, there's nothing to poison. Prefer DNS and keep it healthy.

- SMB signing (required, not just enabled) — blocks the SMB relay half of the attack when the captured hash can't be cracked.

- LDAP signing + channel binding — blocks NTLM relay to LDAP.

- Strong, unique passwords — a captured NTLMv2 hash is crackable offline; a 25+ char random password makes that pointless. (The lab cracked Welcome1 off rockyou in seconds.)

- MFA everywhere it's supported, so a stolen password isn't a session.
