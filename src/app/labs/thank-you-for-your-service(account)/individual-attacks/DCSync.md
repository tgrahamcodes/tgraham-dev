# DCSync

---

This attack uses the Pass-the-Hash shell we already have, the only difference here is that we use the flag -just-dc so that it performs DCSync by replicating the credentials just like the Domain Controller would.

---

### Running impacket 

We simply run the same command with the new flag:

```bash
impacket-secretsdump corp.local/j.smith:Welcome1@192.168.91.129 -just-dc
```

Below is the output of the command, if you notice, the hash that comes after the krbtgt is **significant** because it can be used in a **Golden Ticket** attack.

![DCSync](../screenshots/DCSync.png)

### Why this works

This works because `j.smith` holds replication rights (DS-Replication-Get-Changes /
DS-Replication-Get-Changes-All) against the domain — a privilege that should belong
only to Domain Controllers. This is the misconfiguration that enables the entire
endgame of this chain: no ACL trickery, just an over-granted permission.

---

## Results

Complete compromise. DCSync extracted the NTLM hashes and Kerberos keys for every
account in the domain — including the `krbtgt` account — without touching the domain
controller interactively. The `krbtgt` material feeds directly into the Golden Ticket
stage that follows; the extracted service-account hashes enable further lateral
movement. From a single cracked workstation password, the entire domain is now
readable.

---

## Detection

**MITRE ATT&CK:** T1003.006 (DCSync)

- Event 4662 with `DS-Replication-Get-Changes` / `DS-Replication-Get-Changes-All`
  accessed on a domain object — **the** definitive DCSync indicator, and the cleanest
  detection in this entire chain when baselined (replication access from a non-DC
  host is almost always hostile).

- Directory Service access should correlate with 4624 (Logon Type 3, network logon)
  from the requesting host — corroborating the source.

- Caveat: requires SACL auditing configured on the domain root object — without the
  audit policy in place, DCSync leaves almost nothing behind.

## Mitigation

- Restrict replication rights rigorously: only Domain Controllers (and dedicated
  replication service accounts, where justified) should hold DS-Replication-Get-Changes / DS-Replication-Get-Changes-All. Enumerate holders routinely with PowerShell or BloodHound from the defensive side.

- Tiered admin model — no user accounts hold domain-level replication rights, ever.

- If DCSync is suspected: rotate `krbtgt` twice (see Golden Ticket mitigation) to
  invalidate any material dumped from the domain.