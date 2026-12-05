# Technical and acceptance requirements

**Status:** Draft for gallery review

## 1. Functional requirements

### Navigation and pages

- Main navigation works on desktop and mobile and names the visitor’s destination clearly.
- All core pages link to at least one relevant next action and provide a route back to the home page.
- The website supports French content at launch; any second language has complete navigation, page metadata, and equivalent action paths.

### Free guided-tour reservations and paid programs

- Visitors can browse only admin-published free guided-tour dates and time slots with language, duration, group capacity, location, and access details.
- Free visits are by confirmed appointment only; the site does not invite walk-ins. A visitor can request places without payment or donation, but the request remains pending until an administrator confirms guide and visitor-monitoring coverage.
- After staff confirmation, the system creates a booking reference and sends the visitor the tour date/time, meeting point, island access guidance, and arrival instructions.
- Administrators can open or close dates and time slots, assign guide coverage, set capacity, and review, confirm, decline, or cancel appointment requests. Closed slots cannot accept new requests.
- Tour capacity is linked to guide availability; visitors cannot request more places than the guide can accommodate. Staff can close a slot if monitoring coverage changes and notify affected confirmed visitors.
- Visitors can browse separately identified paid events with dates, capacity, terms, ticket types, XOF/FCFA prices, and an order total before payment.
- The paid-event checkout supports only gallery-approved payment methods.
- Payment completion is verified server-to-server with the payment provider; browser redirects alone do not mark an order paid. Repeated provider notifications must not create duplicate orders or tickets.
- Inventory/capacity is reserved or decremented safely so concurrent purchases cannot oversell an event.
- The system creates a unique booking reference for a free visit and a payment/order reference for a paid event; confirmations explain the difference.
- Failed, pending, cancelled, duplicate, refunded, or timed-out payment states are explained clearly; visitors are not shown a success state until payment is verified.
- The checkout supports guest checkout unless the gallery has a clear reason to require accounts.
- Free guided-tour reservations are not represented as paid tickets. An inquiry-only fallback is labeled as a request and not as a confirmed booking.
- Proposed premium experiences (after-hours guided visits and private dinners) are separate from standard free appointments and remain unavailable until approved and configured by the gallery.
- For a premium experience requiring staff review, collect the requested date and group size, allow staff to confirm operational feasibility before payment, and confirm the paid booking only after payment verification.
- Premium-experience details include approved inclusions, capacity, fee, staffing/food arrangements as applicable, and cancellation/refund terms before checkout.

### Admin usability and operations

- The admin area provides a clear home view of pending appointment requests, upcoming confirmed visits, availability, upcoming events, and payments requiring follow-up.
- Common tasks use plain language and short flows: open/close availability, assign a guide, set group capacity, confirm/decline an appointment, publish an event, update public visitor details, and look up a transaction.
- Routine content and schedule changes do not require code editing or developer assistance.
- Staff can preview edits before publishing, see a clear success/error state, and correct or revert routine content changes.
- The web admin experience is usable on common phones and desktop screens. Access is limited by role; only administrators can manage users, roles, payment configuration, and sensitive settings.

### Collaboration inquiries

- Collaboration inquiries can identify a work or artist media item that prompted interest and route the message to a monitored gallery contact.
- Event/partnership inquiries prompt for useful planning details without implying that a date or venue is already available.
- External links open safely and are labeled so the visitor knows when they are leaving the website.

### Donations, orders, and payments

- The donation page accepts one-time gifts and may support recurring gifts if approved; each path identifies the recipient, currency, and use of funds.
- Donations are described as voluntary and separate from admission and tour registration.
- Wave/Orange Money paths show the gallery-approved account or payment destination and the upkeep purpose before payment.
- The donation flow supports custom amounts, validates minimums, confirms successful payment, and sends an acknowledgement/receipt where supported.
- If payment happens on another service, the visitor is told before leaving the site.
- If a shop is enabled, checkout supports approved books, publications, and merchandise with product availability, order confirmation, delivery/collection choices, and order support.
- The gallery must define refund, reconciliation, receipt, dispute, and support procedures before launch.

## 2. Accessibility and mobile usability

- Pages work at common phone, tablet, and desktop widths without horizontal scrolling.
- All interactive elements work by keyboard and have a visible focus indicator.
- Images have useful alternative text; decorative images have empty alternative text.
- Form fields have persistent labels, clear validation messages, and understandable error recovery.
- Text and controls have sufficient contrast, and color is not the only way information is conveyed.
- Dialogs and image viewers can be opened, navigated, and closed by keyboard and assistive technology.
- Use semantic headings, landmarks, buttons, and links. Target WCAG 2.2 AA as the accessibility baseline.

## 3. Performance, reliability, and search

- Optimize image dimensions and formats for the displayed size; lazy-load below-the-fold images.
- Avoid making the core page or contact path depend on nonessential third-party scripts or fonts.
- Set page titles, descriptions, canonical URLs, social preview metadata, and language metadata.
- Include structured organization/location data where accurate and useful.
- Provide a sitemap and allow search engines to index intended public pages.
- Keep the website usable if a nonessential image host, analytics service, or external font is unavailable.
- Use a stable, gallery-owned domain and HTTPS.

## 4. Privacy and security

- Publish a privacy notice that explains inquiry data collected, purpose, access, retention, and contact for questions.
- Collect only data needed to answer a request; do not expose inquiry details publicly.
- Use a secure form service or backend if data is collected directly; protect against spam and unauthorized access.
- Use a consent mechanism before any nonessential analytics or marketing cookies where required.
- Do not store payment card information on the gallery website.
- Keep contact endpoints, site administrator accounts, and hosting credentials under gallery-controlled ownership.

## 5. Analytics

Record, in aggregate where possible:

- Visits to the visit, works, support, and collaboration pages.
- Clicks on WhatsApp/phone/email/map links.
- Completed inquiry submissions, distinguished by inquiry type.
- Free-visit appointment requests, confirmations and attendance, donations, approved book/publication/merchandise orders, paid-program income, space use, and gallery/collector collaboration outcomes through a lightweight reporting process.

Analytics must respect the privacy requirements above. Avoid collecting personal information in analytics event names or URLs.

## 6. Launch acceptance criteria

The site is ready for public launch when:

1. Gallery leadership has approved the public description, biography, location/access details, current services, and contact methods.
2. Standard admission is clearly stated as free, guided, and by confirmed appointment only; the public calendar shows only staff-approved availability and guide capacity.
3. Appointment requests remain unconfirmed until staff approves them; confirmation, check-in, slot closure, and visitor notices have been reviewed end to end. Walk-ins are not represented as an option.
4. Any paid-program checkout has been completed end to end, including failure, refund, and ticket delivery/lookup paths.
5. Donation checkout has been completed end to end, is separate from appointment requests, identifies the correct recipient, and sends the promised acknowledgement/receipt.
6. Artwork images, credits, and public details have documented approval or rights clearance.
7. Every form and contact action reaches a monitored channel, and the team knows who responds.
8. Gallery staff have reviewed the core admin tasks and can complete routine scheduling, publishing, and reconciliation without developer help; staff see only actions permitted by their role.
9. French content has been proofread; any other published language has been reviewed by a fluent editor.
10. Mobile, keyboard, screen-reader basics, links, form validation, and page metadata have been reviewed.
11. Privacy notice, HTTPS, domain ownership, backups, and admin access are in place for the chosen platform.
12. The team has an owner and a simple process for updating time-sensitive information.
13. A monthly review owner and baseline are set for confirmed free visits, income by source (including any approved premium experiences), contribution handling, space use, and collaboration outcomes.

## 7. Future mobile application requirements

The roadmap includes a visitor app and a staff app built with Flutter for both iOS and Android. These are future releases and are not required for the website launch.

### Visitor app

- Show gallery information, current and upcoming events, visit guidance, and a visitor’s ticket or booking reference.
- Offer optional push notifications for event announcements, ticket reminders, and material changes to a visitor’s booking.
- Ask permission in context and provide notification preferences; marketing or event alerts must not be required to access a purchased ticket.

### Staff app

- Allow authorized staff to scan or look up tickets and show validity, cancellation, and prior check-in status.
- Allow authorized staff to review free appointment requests, confirm/decline bookings, open/close dates and time slots, manage guide capacity, and manage approved premium-experience bookings.
- Allow authorized staff to create and update event listings and online store items.
- Provide operational notifications relevant to the staff member’s role.
- Allow authorized staff to draft or send visitor notifications for approved event announcements and important changes; enforce audience consent/preferences and log who sent each notification.
- Support distinct administrator and staff roles, with more granular permissions for publishing events, scanning tickets, managing store items, managing staff access, refunds, and financial reports.
- Enforce permissions on the server as well as in the app interface, and keep a timestamped audit record for role changes and material edits.
- Use secure authentication, encrypted connections, and a process for revoking access when staff leave or change roles.

### Shared platform

- Both apps should use the same authoritative event, ticket, store, and account data as the website to avoid duplicate records.
- The backend should provide authenticated APIs, permission checks, and stable interfaces for the apps.
- Ticket scanning should return a clear state and prevent the same ticket from being checked in twice. Offline scanning, if needed on Île de Ngor, requires a separate design for synchronization and duplicate prevention.
