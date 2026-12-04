# Salus — Privacy Policy & Google Play Data Safety Draft (`PRIVACY.md`)

## Plain-Language Privacy Policy
- **On-device only:** Everything you enter in Salus (name, birthdate, daily check-ins, goals, character choices, and achievements) is stored locally on your phone using SQLite (`salus.db`).
- **No accounts, no cloud, no tracking:** Salus has no sign-in, no backend server, no analytics SDKs, and no advertising libraries.
- **Offline by design:** Salus works completely in airplane mode. External links (such as health guideline sources on the Sources screen) only open in your browser if you tap them.
- **You control your data:** You can export all your data as a JSON file or permanently erase all data at any time from **You → Privacy and your data**.
- **Milestone Card sharing:** Sharing a Milestone Card creates a PNG image on your device and opens your phone's share sheet only when you tap **Share**. Teen Mode keeps sharing OFF by default and never includes your name or date.

---

## DRAFT — Google Play Data Safety Form Answers (For Owner Review)

> **Status: DRAFT.** Review with legal counsel before submitting to Google Play Console, especially regarding India's Digital Personal Data Protection (DPDP) Act for users aged 13–17.

| Question | Draft Answer | Notes |
|---|---|---|
| Does your app collect or share any of the required user data types? | **No** | All data stays on-device in SQLite; none is transmitted off the device. |
| Is all of the user data collected by your app encrypted in transit? | **N/A (no data transmitted)** | App makes zero background network calls. |
| Do you provide a way for users to request that their data is deleted? | **Yes (in-app)** | **You → Privacy and your data → Delete all data** wipes SQLite immediately. |
| Independent security review? | **No** | Not yet conducted. |
| Families Policy / Teen users (13–17)? | **Requires legal review** | Prototype uses simulated parental consent; real release needs DPDP-compliant consent if targeting minors. |
