# Four Frames and a Funeral

## Wireless Penetration Testing — WPA2 4-Way Handshake Analysis

**Author:** Tom Graham  
**Platform:** Linux  
**Target:** Dedicated NETGEAR lab router configured for WPA2-Personal  
**Series:** Security Research Portfolio — tgraham.dev  
**Status:** In progress — capture evidence available; password-audit outcome pending verification

## Overview

A wireless network can advertise perfectly respectable encryption and still depend on a password that would not survive a particularly determined afternoon. This lab examines the relationship between WPA2-Personal authentication, the four-way handshake, and passphrase strength.

The objective was to capture and analyze wireless authentication traffic from a spare router that I own, then assess the feasibility of offline password guessing. Capturing authentication traffic is not, by itself, proof that the network password has been recovered or that WPA2 encryption has been broken.

**Scope:** Testing was intended for the dedicated lab router and authorized clients only. Nearby third-party networks are outside the scope of this research.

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
| Aircrack-ng suite | Wireless reconnaissance and capture |
| Wireshark | Protocol and packet analysis |
| Wifite | Wireless auditing interface |
| Hashcat | Intended offline password-strength assessment |

Monitor mode allows a compatible adapter to observe wireless frames without being associated with the access point. Packet injection is a separate hardware and driver capability.

![Wireless adapter monitor-mode setup](./screenshots/start-monitor-interface.png)

---

## Wireless Reconnaissance

The initial phase focused on identifying the authorized access point and distinguishing it from other wireless networks in range. Relevant observations include the network name (SSID), access point identifier (BSSID), operating channel, and advertised security configuration.

![Wireless reconnaissance output](./screenshots/airodump-scan.png)

---

## Handshake Capture and Analysis

The WPA2 four-way handshake establishes session keys between a wireless client and an access point. Its EAPOL-Key exchanges demonstrate possession of the underlying key material without transmitting the plaintext Wi-Fi passphrase.

The lab was designed to observe authentication traffic during client reconnection. The repository contains a packet capture and a screenshot labeled as a handshake in Wireshark. These provide a starting point for validating the exchange, but the complete frame sequence and capture quality still need to be confirmed against the original evidence.

![Wireless handshake evidence in Wireshark](./screenshots/handshake-a-wireshark.png)

A wireless auditing interface was also documented:

![Wifite lab screenshot](./screenshots/wifite.png)

The presence of authentication frames does not establish successful password recovery. Likewise, the presence of four EAPOL frames does not necessarily establish that they form one valid, complete exchange.

---

## Password Strength Assessment

The intended final phase was an offline assessment of the lab network's passphrase strength using captured WPA2-Personal authentication material. This evaluates the consequences of predictable passwords rather than demonstrating a cryptographic break of WPA2.

An HC22000-format artifact exists in the working repository, but the supplied documentation does not establish whether a password candidate matched, how long the assessment ran, or whether the recovered value was independently verified.

**Result:** Password recovery remains unverified. No recovery time or successful authentication claim is made here.

---

## Results

| Activity | Status |
|---|---|
| Lab router setup | Documented |
| Monitor-mode setup | Screenshot available; review pending |
| Wireless reconnaissance | Screenshot available; review pending |
| Handshake capture | Capture and screenshot available; validation pending |
| Offline password assessment | Artifact available; outcome unverified |
| Password recovery | Not established by the supplied documentation |

Raw captures, password-auditing artifacts, and network identifiers should not be published unless reviewed and sanitized. Public evidence should be limited to the authorized lab network and exclude unrelated devices, credentials, and authentication material.

---

## Detection Opportunities

- Monitor unusual bursts of deauthentication or disassociation events where wireless infrastructure exposes that telemetry.
- Investigate unexpected client reconnects and repeated authentication activity in context; these can also result from ordinary connectivity problems.
- Use wireless intrusion detection or prevention capabilities where available.
- Recognize the visibility gap: passive capture and subsequent offline password guessing may not produce observable events on the access point.

These are proposed detection opportunities, not detections validated by this lab.

## Mitigation

- Prefer WPA3-Personal where clients support it.
- Use a long, unique, randomly generated passphrase for WPA2-Personal networks.
- Enable Protected Management Frames (PMF), requiring them where compatible with clients.
- Keep access point firmware current and disable unnecessary legacy security modes and WPS.
- Separate guest and untrusted devices from sensitive systems.

PMF can reduce exposure to certain forged management-frame attacks, but it does not prevent passive observation of all wireless traffic. Strong passphrases remain essential on WPA2-Personal networks.

## Conclusion

This project examines wireless authentication at the protocol level and the implications of weak WPA2-Personal passphrases. The existing evidence supports further review of monitor-mode operation, wireless reconnaissance, and authentication traffic capture. The password-audit outcome remains to be verified before the original end-to-end objective can be marked complete.

Four frames are interesting. A verified finding is better.

## References

- [Wireshark — IEEE 802.11 decryption and authentication background](https://wiki.wireshark.org/HowToDecrypt802.11/)
- [Cisco — Fundamentals of 802.11 wireless sniffing](https://www.cisco.com/c/en/us/support/docs/wireless-mobility/80211/200527-Fundamentals-of-802-11-Wireless-Sniffing.html)
- [NSA — Best practices for securing your home network](https://media.defense.gov/2023/Feb/22/2003165170/0/0/0/CSI_BEST_PRACTICES_FOR_SECURING_YOUR_HOME_NETWORK.PDF)
