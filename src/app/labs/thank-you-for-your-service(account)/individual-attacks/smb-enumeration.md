# SMB Share Enumeration

---

SMB share enumeration identifies network shares the current account can reach. Shares are where misconfigurations tend to be readable rather than exploitable: open ADMIN$, readable SYSVOL, backup folders, and department shares full of credentials and configuration files. It is a low-noise step that often supplies the next foothold.

---

### Connect with smbclient

With `j.smith` credentials already validated in the LLMNR stage, connect to the Domain Controller over SMB:

```bash
impacket-smbclient corp.local/j.smith:Welcome1@192.168.91.129
```

<img src="../screenshots/enum-shares.png" width=600 style="display:block; margin-bottom:10px;">

`shares` lists the shares visible to `j.smith` — the standard administrative shares (`ADMIN$`, `C$`, `IPC$`), `SYSVOL`, `NETLOGON`, and any custom shares created for the lab.

---

### SYSVOL

<img src="../screenshots/enum-shares-2.png" width=600 style="display:block; margin-bottom:10px;">

`SYSVOL` is readable by all authenticated domain users by design. It holds Group Policy data, login scripts, and occasionally credentials left behind in scripts or Preferences files (the classic `cpassword` issue, MS14-025). Even with nothing sensitive inside, it is a reliable source of internal detail — policy names, deployed software, and password policy.

---

### Exploring the shares

<img src="../screenshots/smb-list-shares.png" width=600 style="display:block; margin-bottom:10px;">

Listing the contents of each share looks for the usual suspects: backup archives, `web.config`/`.env` files, `.bat`/`.ps1` scripts containing passwords, and user home directories with permissive ACLs.

### Why this works

SMB shares inherit a default-permissive model: `SYSVOL` and `NETLOGON` are readable by every domain user by design, and custom shares are frequently created with `Domain Users` access because narrowing them breaks something. Enumeration needs only an authenticated account — here, the cracked `j.smith` password — so the barrier is a login, not a privilege.

---

## Results

- Enumerated the shares exposed to a standard domain user and browsed each one for readable content.
- `SYSVOL` was accessible, exposing Group Policy data.
- No plaintext credentials were recovered from shares in this lab; the value here was confirming what a low-privilege account can see.

---

## Detection

**MITRE ATT&CK:** T1135 (Network Share Discovery), T1039 (Data from Network Shared Drive)

- **Event 5140 / 5145** — file share accessed; 5145 is the fuller record and logs the target share, subject account, and source IP. This is the primary SMB enumeration indicator.
- **Baseline:** shares are read legitimately constantly, so alerts need triage — flag when one account touches several shares in quick succession, when the host is a workstation rather than a file server, or when a non-admin account enumerates `ADMIN$`/`C$`.
- **SMB signing** and **445** from unusual hosts. If share access comes from a host that normally does not speak SMB, that is the signal.
- **Caveat:** if audit policy for detailed file share access is not enabled, 5145 will not exist — the same SACL dependency as the DCSync and BloodHound caveats. Enable "Audit detailed file share" to get it.

---

## Mitigation

- **Least privilege on share ACLs** — shares are commonly readable by `Domain Users` by default. Audit them and strip access nobody needs.
- **Remove `cpassword` from GPP** — the classic MS14-025 issue; rotate any passwords ever stored that way.
- **Disable administrative shares** where they are not required, and restrict `C$`/`ADMIN$` access to admins.
- **Access-based enumeration** — stops users seeing shares and folders they cannot access, which is most of what enumeration collects.
- **Audit policy** on file shares, so 5145 exists when you need it.
- **Privileged access hygiene** — enumeration is only useful because of what it finds. A share full of plaintext credentials is the real vulnerability; the enumeration is a symptom.
