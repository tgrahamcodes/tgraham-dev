# You Had Me at alert()

**Application Security Research | Stored Cross-Site Scripting (XSS)**

A web application security lab examining how stored XSS can affect browser integrity, session security, and user trust. The research documents observed results, limitations, detection opportunities, and recommended remediation using DVWA, a deliberately vulnerable application.

## Table of Contents

1. [Overview](#1-overview)
2. [Lab Environment](#2-lab-environment)
3. [Attack Techniques and Findings](#3-attack-techniques-and-findings)
4. [Attack Chain](#4-attack-chain)
5. [Detection Opportunities](#5-detection-opportunities)
6. [Mitigation Strategies](#6-mitigation-strategies)
7. [Conclusion](#7-conclusion)
8. [References](#8-references)

## 1. Overview

XSS is more than an `alert(1)`. This lab explores the consequences of a stored XSS vulnerability in a DVWA guestbook, including browser hooking, access to application state, browser-based reconnaissance, and subsequent social engineering.

The objective was to document the impact of the initial vulnerability, distinguish observed results from inferred findings, and identify defensive controls that could interrupt the attack chain. Subsequent system compromise required user interaction and executable payload execution; XSS alone did not provide operating-system privileges.

## 2. Lab Environment

| Component | Role |
|---|---|
| Parrot Security OS | Security testing workstation |
| DVWA | Deliberately vulnerable target web application |
| BeEF | Browser security testing framework |
| Metasploit | System compromise demonstration |
| MariaDB | Application database |
| Podman | Container runtime |

The original lab notes place the testing workstation and DVWA on the same host IP. This limits conclusions about reachability across network boundaries.

![DVWA container setup](./screenshots/podman-run-dvwa.png)

## 3. Attack Techniques and Findings

### 3.1 Stored XSS Injection

**Objective:** Demonstrate persistent execution of untrusted JavaScript in the DVWA guestbook.

**Finding:** At the Low security level, the application stored the submitted input and rendered it without adequate output encoding. The injected script executed when the affected page was loaded.

Stored XSS can expose subsequent visitors without requiring each visitor to follow a specially crafted URL. Its severity depends on the affected origin, users, and available application functionality.

**Evidence**

![Stored XSS in the DVWA guestbook](./screenshots/guestbook-xss.png)

### 3.2 Browser Hooking via BeEF

**Objective:** Assess the impact of unauthorized script execution inside the browser.

**Finding:** The browser established communication with the BeEF testing server and exposed browser and operating-system information. The connection depended on the injected script remaining active; persistence across browser restarts or unrelated navigation was not established.

**Evidence**

![Hooked lab browser in BeEF](./screenshots/beef-hooked.png)

### 3.3 Cookie Access and Session Hijacking Attempt

**Objective:** Evaluate whether script execution exposes cookie values or permits session compromise.

**Finding:** The application-state cookie was readable. Session hijacking was attempted, but successful session takeover was not established. The original notes disagree on whether the session identifier was readable and whether it had the `HttpOnly` attribute; its protection status therefore remains unverified.

`HttpOnly` prevents JavaScript from reading a protected cookie, but malicious scripts may still initiate authenticated requests within the affected origin.

**Evidence**

![Lab cookie access results](./screenshots/get-cookie.png)

### 3.4 Social Network Session Detection

**Objective:** Evaluate whether browser behavior could reveal information about external authentication state.

**Finding:** The testing module reported a possible authenticated Twitter/X session and negative results for Gmail and Facebook. The original notes relied on response behavior rather than independent authentication verification. These results are therefore treated as indicative, not conclusive.

No independently identified screenshot is available for this finding in the provided directory inventory.

### 3.5 Internal Port Scanning via Hooked Browser

**Objective:** Evaluate browser-mediated network visibility.

**Finding:** The testing module reported ports 80 and 3306 as open and returned a list of 112 hostnames. These observations were not independently validated in the supplied notes. They do not establish database compromise or a bypass of network segmentation.

Browser-mediated requests remain subject to network reachability and applicable browser security controls.

**Evidence**

![Browser-based port scan results](./screenshots/portscan-80-3306.png)

### 3.6 Credential Harvesting Demonstration

**Objective:** Illustrate the risk of deceptive interface content injected into an application.

**Finding:** A simulated authentication prompt demonstrated how injected content can impersonate a login interface. Credential disclosure requires user interaction; XSS does not automatically reveal a user's passwords. This finding should be supported using only sanitized lab evidence and test credentials.

**Evidence**

![Simulated authentication prompt](./screenshots/beef-fb.png)

![Authentication prompt demonstration result](./screenshots/fb-answer-beef.png)

### 3.7 Payload Delivery and System Compromise

**Objective:** Demonstrate the potential consequences of combining browser compromise with user-assisted execution.

**Finding:** The original lab notes record a successful Meterpreter session running as root following manual execution of a delivered binary. This demonstrates the additional risk of user-assisted execution under elevated privileges, not an XSS-based browser sandbox escape or privilege escalation vulnerability.

**Evidence**

![Simulated update prompt](./screenshots/fakeupdate.png)

![Recorded lab system compromise](./screenshots/owned.png)

## 4. Attack Chain

The demonstrated stages included stored XSS, browser hooking, reconnaissance and session-security testing, followed by simulated social engineering and user-assisted executable execution.

These stages represent related demonstrations of potential impact; they do not establish that every intermediate technique succeeded or was necessary for the final recorded result.

The key distinction is that browser compromise and operating-system compromise are separate security boundaries. The recorded system compromise depended on an additional user action.

## 5. Detection Opportunities

- Unexpected script loads or recurring browser connections to unfamiliar destinations.
- Content Security Policy violation reports involving unexpected scripts or connections.
- Unexpected browser-originated requests to internal services.
- Unusual executable downloads followed by process execution and outbound network connections.
- Suspicious session activity or authentication events.

These are proposed detection opportunities, not validated detection rules.

## 6. Mitigation Strategies

- Apply context-aware output encoding and safe DOM APIs to untrusted input.
- Sanitize user-supplied HTML when the application intentionally permits HTML content.
- Deploy a restrictive Content Security Policy as defense in depth, not as a replacement for correct output handling.
- Protect session cookies with `HttpOnly`, `Secure`, and an appropriate `SameSite` policy.
- Implement CSRF protection for relevant state-changing operations.
- Restrict database access to authorized application components using appropriate binding, firewall, and segmentation controls.
- Enforce least privilege for browser, application, and operating-system accounts.
- Use application control and egress filtering to reduce the impact of unauthorized execution.
- Implement phishing-resistant MFA where appropriate, while recognizing that it does not eliminate XSS or active-session abuse.

## 7. Conclusion

This lab demonstrates why XSS should be evaluated in the context of the affected application rather than dismissed as a simple JavaScript alert. The stored injection enabled unauthorized script execution and browser-level security testing. Additional social engineering and manual execution produced a recorded system compromise under the privileges of the executing user.

The findings highlight the importance of context-aware output handling, session protection, browser security controls, network restrictions, and least privilege. Unverified results and unsuccessful attempts are retained as limitations rather than presented as confirmed vulnerabilities.

## 8. References

- [OWASP Cross-Site Scripting Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP Content Security Policy Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html)
- [MDN Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)
- [MDN Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- [DVWA](https://github.com/digininja/DVWA)
- [BeEF](https://github.com/beefproject/beef)
- [Metasploit Documentation](https://docs.metasploit.com/)

---

[Security Research Labs](https://github.com/tgrahamcodes/security-labs) | [tgraham.dev](https://tgraham.dev)
