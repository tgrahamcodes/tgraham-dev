# Pass-the-Hash

---

Pass-the-Hash uses the NTLM hash dumped from the Domain Controller instead of a plaintext password. NTLM authentication proves possession of the hash, not the password, so a recovered hash authenticates as the account directly — no cracking required.

---

### Secrets dump

We already hold valid credentials for `j.smith` from the LLMNR stage. Running `secretsdump` against the DC over SMB dumps the local account hashes remotely, using only those credentials:

```bash
impacket-secretsdump corp.local/j.smith:Welcome1@192.168.91.129
```

### Pass-the-Hash Attack

#### Administrator hash

The dump gives us the local Administrator's NTLM hash (truncated here — values are deliberately shortened in this writeup, as in `golden-ticket.md`):

`1879a8e6…`

#### The Pass-the-Hash command

```bash
impacket-wmiexec administrator@192.168.91.129 -hashes aad3b[redacted…]:1879a[redacted…]
```

The `-hashes` flag takes the `LM:NT` pair. The first half, `aad3b[redacted…]`, is the well-known blank LM hash; the second is the account's NT hash.

![WMIExec](../screenshots/pth-wmiexec.png)

---

## Why this works

- `j.smith` held local Administrator rights on the Domain Controller. `secretsdump` needs admin on the target to read the SAM/LSA secrets, so the dump itself is the misconfiguration made visible: a standard user account should never be able to authenticate to a DC with administrative privileges.

- With the Administrator hash in hand, WMI authentication over TCP 135 succeeds — WMI sees a valid administrator hash and grants a shell over `wmiexec`. Nothing about the authentication path is unusual; that is the problem.

---

## Results

WMIEXEC worked. We now have a shell as `administrator` on the Domain Controller.

This is the jump from workstation-level access to domain-controller access — and it is the step that makes the rest of the chain possible: with a DC shell, `secretsdump` can be reused with `-just-dc` for DCSync (next writeup).

---

## Detection

**MITRE ATT&CK:** T1550.002 — Use Alternate Authentication Material: Pass-the-Hash

- The honest problem first: a PtH logon looks like a normal NTLM logon at the event level. What gives it away is the context around it.

- 4624, Logon Type 3 + NTLM (`Logon Process: NtLmSsp`, `Authentication Package: NTLM`) — this is the shape of a PtH wash. Worth hunting when the account is privileged, the source host isn't a PAW/jump host, or the account is one that normally uses Kerberos. Baseline matters; type-3 NTLM is normal on most networks.

- 4624 followed immediately by 4672 (special privileges assigned) — a network logon that instantly lands admin rights is a strong signal when the user isn't supposed to have them.

- 4776 (credential validation) on the DC from an unexpected source host.

- WMI exec specifically: 4688 showing `WmiPrvSE.exe` spawning `cmd.exe` or `powershell.exe`, plus DCOM/RPC traffic to 135 and the dynamic range. WMI remote executions aren't rare, but they are from a workstation to a DC.

- The `secretsdump` step: 4624 from the attacker host to the DC, and 4656/4663 handle access to SAM/SECURITY keys — same family as the BloodHound collection caveat.

- Caveat: the authenticator is the hash, not the password. Revoking access doesn't invalidate an attacker's hash; only a password change does. Detection should hunt for the logon, mitigation has to rotate.

---

## Mitigation

- Credential Guard and LSA Protection (RunAsPPL) — stops the hash being readable from LSASS in the first place.

- LAPS for local admin passwords, so one dumped hash doesn't open every host.

- Tiered admin / PAWs — Domain Admin credentials should never land on a workstation where `secretsdump` can reach them.

- Restrict NTLM — audit first, then disable incoming/outgoing where Kerberos covers it. Authentication policy silos and "deny NTLM" on privileged accounts close the PtH path entirely.

- Least privilege at the source: `j.smith` shouldn't have had local admin or replication rights. Fix the over-grant and the chain never reaches the hash.

- If PtH is suspected: rotate the compromised account's password, and if DCSync followed, rotate `krbtgt` twice as in the Golden Ticket writeup.
