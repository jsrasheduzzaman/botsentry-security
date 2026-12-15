# BotSentry Security — Free UI Demo

**Version:** 0.2.0
**Plugin directory:** `webfydev-botsentry-security/`  
**Main file:** `botsentry-security.php`

## What this is

An installable WordPress admin UI prototype for the planned BotSentry Security Free edition. It includes the major Free feature screens and sample data so the navigation, information architecture, terminology, and interactions can be reviewed before security engines are implemented.

## Meaning of (Soon)

The UI displays **(Soon)** beside planned Free modules and controls. This is a development-status label, not an activation state or a promise of a specific release date. It means the interface has been designed or previewed, but the real WordPress/PHP security functionality still needs implementation, automated tests, compatibility checks and security review.

Developer rule: do not remove a **(Soon)** label until the corresponding feature is implemented, persisted where required, protected by capability and nonce checks, covered by tests, and verified on a supported WordPress installation. A UI interaction or sample-data change does not count as implementation.

## Demo safety boundary

This is **not a working security plugin yet** (except AI Crawler Rules and Search Engine Rules, below). The demo dashboard does not inspect or block requests, modify `robots.txt`, verify crawlers, apply rate limits, scan files, generate 2FA secrets or QR codes, change the login URL, revoke real sessions, change XML-RPC behaviour, apply security headers, disable the file editor, or persist settings. The interface displays a persistent Demo Mode notice and labels all metrics and activity as sample data.

**AI Crawler Rules (live since 0.1.6):** at its original demo position — `BotSentry > Crawler Management > AI Crawler Rules` tab, with the demo's exact card design — a server-rendered form (`includes/Admin/class-wbss-ai-crawler-admin.php`, delivered in a `<template>` and mounted into the tab) backed by a versioned local catalogue (`includes/Catalog/class-wbss-ai-crawler-catalog.php`) and Settings API storage (`includes/Policies/class-wbss-ai-crawler-policies.php`). Search, category, action and paused filters work together; saving is asynchronous and confirms success without reloading. Providers default to Monitor. Requests whose User-Agent matches a provider set to Block receive a minimal 403 (`includes/Request/class-wbss-ai-crawler-enforcement.php`), with administrator/wp-admin/REST/AJAX/cron/login exemptions. `robots.txt` directive generation is not implemented yet.

**Search Engine Rules (live since 0.2.0):** at its original demo position — `BotSentry > Crawler Management > Search Engine Rules` tab — the same vertical-slice pattern: a versioned local catalogue (`includes/Catalog/class-wbss-search-engine-catalog.php`, 16 providers in 5 groups), Settings API storage (`includes/Policies/class-wbss-search-engine-policies.php`), asynchronous saving (`includes/Admin/class-wbss-search-engine-admin.php`) and 403 enforcement (`includes/Request/class-wbss-search-engine-enforcement.php`). Googlebot, Bingbot and Yahoo Slurp are protected core crawlers that are forced to Allow in both storage and enforcement and can never be blocked.

## Screens included

- Overview dashboard with a restrained Pro upgrade promotion
- Dedicated sidebar navigation for Crawler Management, Firewall, Login Security, Traffic Control, Malware Scanner and WordPress Hardening
- Crawler Management sub-navigation (Settings-style vertical layout)
  - AI Crawler Rules
  - Search Engine Rules
  - Custom User-Agent Rules
  - robots.txt integration
- Login Security sub-navigation
  - TOTP 2FA
  - Custom Login URL
  - Brute Force Protection
  - Login Honeypot
  - Session Management
- Traffic Control sub-navigation
  - Rate Limiting
  - IP Management
- WordPress Hardening sub-navigation
  - XML-RPC & Pingbacks
  - Security Headers
  - Plugin & Theme File Editor
- Activity
- Settings with vertical sub-navigation
- Upgrade to Pro centre with feature benefits, Free vs Pro comparison and purchase CTA preview

## Interaction included

- Grouped main sidebar navigation with dedicated security sections
- Settings-style vertical sub-navigation for Crawler Management, Login Security, Traffic Control and WordPress Hardening
- Dedicated Upgrade to Pro page, feature-benefit cards and Free vs Pro comparison
- Purchase CTA preview with an explicit checkout-not-configured notice
- Search and category filters for crawler catalogues
- Provider action selectors (Allow / Monitor / Block)
- Select-all and bulk-action demonstrations
- Sample activity filters
- Demo toggles and buttons with explanatory notices
- 2FA setup and recovery-code previews
- Custom login URL preview and recovery guidance
- Session management preview
- XML-RPC, security-header and file-editor hardening previews
- Responsive admin layout

Interactions are client-side demonstrations only and are not saved.

## Install

1. Upload `botsentry-security-free-demo.zip` via **Plugins → Add New → Upload Plugin**, or copy this folder to `wp-content/plugins/`.
2. Activate **BotSentry Security**.
3. Open **BotSentry** in the WordPress admin sidebar.

## Feature implementation status

| Free module | UI preview | Live implementation status |
|---|---|---|
| AI Crawler Rules | Yes | Live since 0.1.6 — Allow/Monitor/Block + 403 enforcement (robots.txt generation pending) |
| Search Engine Rules | Yes | (Soon) |
| Custom User-Agent Rules | Yes | (Soon) |
| Trusted crawler verification | Yes | (Soon) |
| robots.txt integration | Yes | (Soon) |
| Basic application-layer firewall | Yes | (Soon) |
| Brute force protection | Yes | (Soon) |
| TOTP two-factor authentication (2FA) | Yes | (Soon) |
| Custom login URL | Yes | (Soon) |
| Login honeypot and generic login errors | Yes | (Soon) |
| WordPress session management | Yes | (Soon) |
| XML-RPC controls and pingback management | Yes | (Soon) |
| Basic security headers | Yes | (Soon) |
| Disable built-in plugin/theme file editor | Yes | (Soon) |
| Basic rate limiting | Yes | (Soon) |
| Manual IP allow/block | Yes | (Soon) |
| Manual malware scanner | Yes | (Soon) |
| Activity logging and retention | Yes | (Soon) |
| Settings persistence and tools | Yes | (Soon) |
| Pro upgrade centre and comparison UI | Yes | Demo only; checkout (Soon) |

## Next implementation sequence

1. Crawler catalogue data model, crawler policy settings, and safe `robots.txt` integration. (AI catalogue + policies done in 0.1.6; robots.txt integration pending.)
2. Trusted crawler verification and request-time crawler policy enforcement.
3. Activity event schema and privacy-aware logging.
4. Basic firewall rules and brute-force protection.
5. TOTP 2FA, custom login URL, login honeypot and session management.
6. XML-RPC controls, safe security headers and file-editor hardening.
7. Concurrency-safe rate limiting and manual IP allow/block rules.
8. Non-destructive manual malware scanning.
9. Settings persistence, import/export, compatibility tests, and release hardening.

Each step must be implemented and tested separately. Do not turn on enforcement until the relevant module has a tested recovery path and safe defaults.


## UI refinement in 0.1.5

- Refined crawler provider cards with consistent selection checkboxes and clearly labelled active/paused switches.
- Hardened form-control styling against WordPress admin/theme CSS overrides.
- Improved responsive provider-card layout for desktop, tablet and mobile.
- Refined Overview chart sizing and bandwidth-report table overflow behaviour.
- Overview charts and bandwidth values remain illustrative demo data; bandwidth is estimated using an explicitly disclosed assumed response size, not measured network egress.
- No live blocking, scanning, settings persistence or bandwidth measurement is enabled in this demo.


## Pro upgrade showcase (demo)

The Upgrade to Pro screen includes the **WHAT PRO ADDS — Advanced features for growing websites** section. It previews advanced threat intelligence, browser challenges, vulnerability intelligence, live traffic inspection, REST API and WooCommerce protection, audit trails, infrastructure monitoring, emergency response, multi-site management and professional integrations. These are planned Pro capabilities, not active security functions in this demo.
