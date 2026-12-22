# Four Frames and a Funeral

## Wireless Penetration Testing — WPA2 4-Way Handshake Analysis

**Author:** Tom Graham  
**Platform:** Linux  
**Target:** Dedicated NETGEAR lab router configured for WPA2-Personal  
**Series:** Security Research Portfolio — [tgraham.dev](https://tgraham.dev)  
**Status:** Complete

## Overview

A wireless network can advertise perfectly respectable encryption and still depend on a password that would not survive a particularly determined afternoon. This lab examines the relationship between WPA2-Personal authentication, the four-way handshake, and passphrase strength.

The objective was to capture and analyze wireless authentication traffic from a spare router that I own, then assess the feasibility of offline password guessing. The assessment successfully recovered the lab network's passphrase using a dictionary-based attack.

Capturing authentication traffic is not, by itself, proof that a password has been recovered or that WPA2 encryption has been broken. The distinction between capturing a handshake and successfully auditing its associated passphrase is central to this exercise.

**Scope:** Testing was limited to the dedicated lab router and authorized clients. Nearby third-party networks were outside the scope of this research.

## Table of Contents

- [Lab Environment](#lab-environment)
- [Wireless Reconnaissance](#wireless-reconnaissance)
- [Handshake Capture and Analysis](#handshake-capture-and-analysis)
- [Password Strength Assessment](#password-strength-assessment)
- [Results](#results)
- [Detection Opportunities](#detection-opportunities)
- [Mitigation](#mitigation)
- [Conclusion](#conclusion)
- [References](#references)

---

## Lab Environment

| Component | Purpose |
|---|---|
| Spare NETGEAR router | Dedicated WPA2-Personal target |
| Linux workstation | Wireless security testing platform |
| Compatible wireless adapter | Monitor-mode packet capture |
| Aircrack-ng suite | Wireless reconnaissance, capture, and password auditing |
| Wireshark | Protocol and packet analysis |
| Wifite | Automated wireless auditing comparison |

Monitor mode allows a compatible wireless adapter to observe frames without being associated with the access point. Packet injection is a separate hardware and driver capability.

![Wireless adapter monitor-mode setup](./screenshots/start-monitor-interface.png)

---

## Wireless Reconnaissance

The initial phase focused on identifying the authorized access point and distinguishing it from other wireless networks in range.

Using `airodump-ng`, the wireless environment was examined for relevant access point information, including:

- Network name (SSID)
- Access point identifier (BSSID)
- Operating channel
- Advertised security configuration
- Associated wireless clients

This information was used to identify the lab target and focus subsequent capture activity on the authorized network.

![Wireless reconnaissance output](./screenshots/airodump-scan.png)

---

## Handshake Capture and Analysis

The WPA2 four-way handshake establishes session keys between a wireless client and an access point. Its EAPOL-Key exchanges demonstrate possession of the underlying key material without transmitting the plaintext Wi-Fi passphrase.

The exchange uses nonces and message integrity checks to derive and confirm the Pairwise Transient Key (PTK). The four messages collectively establish that both sides possess the necessary key material.

The capture process used `airmon-ng` to enable monitor mode and `airodump-ng` to observe the target network's wireless traffic. Authentication activity was captured during an authorized client's reconnection.

EAPOL frames corresponding to the WPA2 four-way handshake were successfully captured. The packet capture was then examined in Wireshark to inspect the authentication exchange.

![Wireless handshake evidence in Wireshark](./screenshots/handshake-a-wireshark.png)

The important distinction is that capturing a handshake does not reveal the passphrase directly. It provides authentication material that can be used to validate candidate passphrases through an offline password audit.

---

## Password Strength Assessment

With the handshake captured, the next phase evaluated the strength of the network's WPA2-Personal passphrase.

The manual assessment used `aircrack-ng` to perform an offline dictionary attack against the captured authentication material.

The candidate wordlist was based on the [NETGEAR WPA Wordlist](https://github.com/nmatt0/netgear-wpa-wordlist), a project targeting predictable default passphrase patterns associated with certain NETGEAR routers.

The wordlist approach illustrates how manufacturer-associated password patterns can reduce the effective search space when credentials follow predictable formats.

**Result:** The lab network's passphrase was successfully recovered through offline dictionary-based password auditing.

This was a password-guessing result, not a cryptographic break of WPA2. Recovery depended on the candidate passphrase being represented by the tested wordlist.

The recovered passphrase is intentionally omitted from this report.

### Automated Comparison with Wifite

After completing the manual assessment with the Aircrack-ng suite, the process was repeated using Wifite.

Wifite provided an automated approach to wireless reconnaissance and auditing. Running both approaches offered a useful comparison between manually controlling the individual tools and using an automated wireless auditing interface.

![Wifite lab screenshot](./screenshots/wifite.png)

The exercise demonstrated that the same lab objective could be approached through both a manual workflow and an automated tool.

The comparison also highlighted the distinction between understanding and controlling individual testing steps versus relying on an automated interface to orchestrate them.

---

## Results

| Activity | Result |
|---|---|
| Lab router setup | Completed |
| Monitor-mode setup | Completed |
| Wireless reconnaissance | Completed |
| EAPOL frame capture | Successful |
| WPA2 four-way handshake capture | Successful |
| Wireshark packet analysis | Completed |
| Offline dictionary attack | Successful |
| Passphrase recovery | Successful |
| Wifite comparison | Completed |

The assessment demonstrated that a captured WPA2 four-way handshake can provide the material needed for offline password auditing. The successful recovery highlighted the risks associated with predictable passphrases.

The result is specific to the tested network and candidate wordlist. It does not establish that every NETGEAR default passphrase is predictable or that every WPA2-Personal network is susceptible to recovery using the same candidate list.

Raw captures, password-auditing artifacts, and network identifiers should not be published without review and sanitization. Public evidence should exclude unrelated devices, credentials, authentication material, and the recovered passphrase.

---

## Detection Opportunities

A captured WPA2 handshake does not necessarily indicate malicious activity. However, the activity surrounding unauthorized wireless reconnaissance and attempts to disrupt client connections can provide useful detection opportunities.

Potential indicators include:

- **Deauthentication and disassociation activity:** Unexpected bursts of management frames may indicate attempts to force clients to reconnect.
- **Repeated authentication activity:** Unusual authentication or association patterns may indicate wireless disruption or unauthorized access attempts.
- **Unexpected wireless clients:** Monitor for unknown devices associating with the access point.
- **Wireless intrusion detection:** Wireless IDS/IPS capabilities can help identify suspicious management-frame activity, rogue access points, and unusual client behavior.
- **Access point logging:** Review authentication failures, client connection events, and configuration changes.

An important limitation is that offline password auditing happens outside the access point. Once authentication material has been captured, subsequent password guessing may generate no additional wireless traffic. Network-side monitoring alone may therefore not reveal the offline attack.

These are proposed detection opportunities, not detections validated by this lab. The exercise focused on authentication capture and password auditing rather than implementing a wireless intrusion detection system.

---

## Mitigation

The following measures help reduce exposure to wireless password attacks:

- **Use a strong, unique passphrase:** Replace manufacturer-provided credentials with a randomly generated password that does not follow predictable patterns.
- **Prefer WPA3-Personal:** Use WPA3 where supported by the access point and client devices.
- **Enable Protected Management Frames (PMF):** Require PMF where compatible, or use the strongest supported setting, to help protect against forged deauthentication and disassociation frames.
- **Disable WPS:** Avoid exposing an additional authentication mechanism that may weaken the network's overall security.
- **Keep firmware updated:** Apply vendor security updates to address known wireless and management vulnerabilities.
- **Segment wireless clients:** Use guest networking or VLAN separation to limit access to trusted systems and sensitive resources.
- **Monitor wireless activity:** Review connected clients and authentication events, and consider wireless IDS/IPS for additional visibility.

PMF can reduce exposure to certain forged management-frame attacks, but it does not prevent passive observation of all wireless traffic. Strong passphrases remain essential on WPA2-Personal networks.

---

## Conclusion

This project examined WPA2-Personal authentication at the protocol level, from monitor-mode reconnaissance and handshake capture through offline password auditing.

The assessment successfully captured the four-way handshake, recovered the lab network's passphrase using a dictionary-based attack, and repeated the exercise with Wifite for comparison.

The central finding is that WPA2 security depends heavily on passphrase quality. A predictable default password can undermine an otherwise sound encryption configuration when an attacker obtains the authentication material needed for offline guessing.

The exercise also reinforced an important distinction in wireless security testing: obtaining authentication material and successfully recovering a passphrase are two separate outcomes. Both matter when evaluating the practical security of a WPA2-Personal deployment.

Four frames are interesting. A verified finding is better.

## References

- [Wireshark — IEEE 802.11 decryption and authentication background](https://wiki.wireshark.org/HowToDecrypt802.11/)
- [Cisco — Fundamentals of 802.11 wireless sniffing](https://www.cisco.com/c/en/us/support/docs/wireless-mobility/80211/200527-Fundamentals-of-802-11-Wireless-Sniffing.html)
- [NSA — Best practices for securing your home network](https://media.defense.gov/2023/Feb/22/2003165170/0/0/0/CSI_BEST_PRACTICES_FOR_SECURING_YOUR_HOME_NETWORK.PDF)
- [NETGEAR WPA Wordlist — Candidate wordlist research](https://github.com/nmatt0/netgear-wpa-wordlist)