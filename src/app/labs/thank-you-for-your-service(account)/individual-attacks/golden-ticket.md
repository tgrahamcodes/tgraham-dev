# Golden Ticket Attack

---

The golden ticket attack uses the krbtgt hash obtained via DCSync. Values are deliberately truncated/redacted in this writeup (e.g. 46e32…).

&nbsp;

---

## Get the domain SID

```bash
impacket-getPac -targetUser administrator corp.local/j.smith:Welcome1
```

&nbsp;

![DomainSID](../screenshots/golden-ticket-domain-sid.png)

&nbsp;

Now we have the domain SID: S-1-5-21-••••••• 

---

## 2. Forge the Ticket

```bash
impacket-ticketer -nthash 46e32 -domain-sid S-1-5-21-5 -domain corp.local administrator
```

![Forged-ticket](../screenshots/golden-ticket-forged.png)

&nbsp;

## Results

The ticket was forged successfully — `administrator.ccache` was written and a valid ticket structure was signed with the krbtgt material. However, when executed against the domain, Kerberos protections in **Windows Server 2025 prevented the ticket from being used**.

This is a meaningful defensive shift: older lab guides (and most tutorials online) assume forged tickets will validate. Modern Windows Server builds enforce stricter PAC validation and ticket checks, so Golden Tickets forged from a compromised krbtgt
hash no longer execute against current domain controllers as reliably as they once did.

The practical takeaway for defenders: the *forgery* still succeeds, so the upstream detection (DCSync, T1003.006) and mitigation (krbtgt twice-rotation below) remain the controls that matter — don't rely on the ticket being rejected.

---

## Detection

**MITRE ATT&CK:** T1558.001 (Golden Ticket)

- Forged tickets exhibit anomalies that are difficult to fake: absurdly long lifetimes (the default 10-year duration is a strong tell), encryption types inconsistent with domain policy, and no corresponding TGT issuance on the DC — a valid session should have a matching 4768 somewhere in its history.

- Honest caveat: a Golden Ticket mostly **bypasses the domain controller** — the forged ticket is presented directly to services. Traditional 4769-hunting sees less than you'd expect, so detection leans on service-side anomalies and, more reliably, on catching the upstream DCSync (T1003.006) that harvested the krbtgt hash — that event IS loud:
Event 4662 with DS-Replication-Get-Changes from a non-DC host.

## Mitigation

- **Rotate the krbtgt password twice** after any suspected DCSync/Golden Ticket activity a single rotation leaves a second historical hash that still validates forged tickets (within the max ticket lifetime, ~20 minutes in default configurations).

- Prevent the hash from leaving in the first place: restrict DS-Replication-Get-Changes/DS-Replication-Get-Changes-All to actual domain controllers, and monitor 4662 requests from non-DC hosts. Golden Ticket is downstream of DCSync — kill the upstream event and there's nothing to forge with. 

- Tiered administrative model so Domain Admin credentials never authenticate on
workstations where secretsdump can reach them.