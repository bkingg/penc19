# Atelier Penc 1.9 Website Product Requirements Document

**Status:** Draft for gallery review  
**Version:** 0.1  
**Date:** December 3, 2026  
**Product:** Public website and online visitor transactions for Atelier Penc 1.9, Dakar

## 1. Product summary

Atelier Penc 1.9 needs a museum-style website that positions the gallery as a cultural exchange hub. Every gallery visit should be guided, and standard admission should remain free. The site should help visitors reserve a free guided-tour time, discover exhibitions and artist media, contribute voluntarily to upkeep, register for programs, and explore cultural collaborations. Payments apply to optional contributions and specific paid programs or space-use arrangements, never to standard gallery admission.

The Baltimore Museum of Art is a reference for organizing exhibitions, events, collection discovery, visitor planning, donations, and commerce. Penc 1.9 should adapt those patterns to the gallery’s scale, identity, audience, and operations in Dakar.

## 2. Background and opportunity

The live site already has French and English routes, an events page, an admission page, a donation page, and a contact page. Its admission page asks for a name, email, and optional phone number, but does not visibly present ticket date/time, quantity, price, payment, or confirmation before submission. The donation page displays preset amounts of 2,000, 5,000, 10,000, and 25,000 FCFA plus a custom amount, but its completed payment and acknowledgement flow still needs verification. The events page showed no upcoming events when reviewed on December 2, 2026.

The redesign should build on these existing entry points and complete the visitor journey from discovery through payment and confirmation. The wider site should support current exhibitions and events, selected works as cultural content, practical visit information, the gallery’s story, and the artist’s media, biography, books, and articles. It should open a thoughtful path for galleries and collectors to collaborate with Penc 1.9.

## 3. Product goals

1. Make free guided visits easy to plan and operate with a reliable reservation and capacity process.
2. Accept voluntary contributions online and clearly explain how they support the space.
3. Build diversified income from donations, grants, sponsorships, paid cultural programs, and approved space use while protecting free admission.
4. Generate qualified collaboration proposals from galleries, collectors, cultural institutions, and event organizers.
5. Help local and international visitors understand the gallery, find it on Île de Ngor, and prepare for a visit.
6. Let authorized gallery staff update time-sensitive content and reconcile program payments and donations without routine developer support.

### Sustainability model

Keep the standard guided visit free and fund guide time and upkeep through a mix of contributed and earned income. Do not rely on visitor donations alone.

- **Free public access:** Visits are by confirmed appointment only. Admins publish dates and time slots only when a guide and visitor-monitoring staff are available, set group capacity, and close availability when coverage changes. Walk-ins are not accepted; visitors are not left to wander through the gallery without a guide.
- **Optional contributions:** Invite contributions separately from visit booking, preferably after the experience or on a dedicated Support page. Explain that Wave and Orange Money contributions help maintain the atelier, gallery, library, rooms, and gardens. A visitor can complete a reservation without donating.
- **Underwriting and partnerships:** Seek recurring support, grants, and sponsor or institutional underwriting for free tours, public programs, guide time, and upkeep. Funding partners do not control the gallery’s cultural content.
- **Paid cultural programs:** Charge only for clearly identified programs that have a separate fee. Proposed premium experiences include an after-hours guided visit and a private dinner at the gallery. These require gallery approval of dates, staffing, space, capacity, inclusions, food/service arrangements, price, and cancellation terms. A paid program does not change the free-admission policy.
- **Space use:** Activate the library and seating areas for reading, artist conversations, workshops, and community programs. Consider fees for private or institutional space use when the gallery approves the format, capacity, schedule, and terms, while protecting regular public access.
- **Other earned income:** A future shop may offer approved books, publications, or merchandise. These are supplemental and do not replace the cultural program.

Build a monthly and annual model from actual inputs: staff and guide hours, maintenance and utilities, program costs, payment fees, space capacity, attendance, donations, grants, sponsorship, paid program income, and approved space-use income. Track the full cost of free guided visits and the share covered by each source. Model conservative, expected, and high-demand cases before setting schedules or prices. Do not invent prices or assume donations will cover operating costs.

## 4. Success measures

The gallery should establish a baseline after launch and review these measures monthly:

| Outcome | Measure |
|---|---|
| Guided visits | Confirmed free bookings, attendance, no-show rate, group size, visitor feedback, guide hours, and availability coverage |
| Contributions | Completed voluntary gifts, total value, average gift, payment completion rate, and share directed to upkeep |
| Program demand | Event registrations, sell-through by event, premium-experience bookings, waitlist or sold-out demand |
| Financial sustainability | Monthly operating cost, income by source, cost per guided session, funding gap, and months of committed support |
| Space use | Library/room hours used for public reading, tour conversations, community programs, and approved partner use |
| Collaboration pipeline | Gallery, collector, and institutional proposals and the number progressing to a meeting, exhibition exchange, joint program, or other collaboration |
| Store performance | Completed sales of approved books, publications, and merchandise if the online store launches |
| Partnerships | Qualified proposals and the number progressing to a meeting, quote, or agreement |
| Visitor experience | Checkout abandonment, payment failures, support requests, and visitor feedback |
| Operations | Time to publish event updates, payment reconciliation accuracy, response time to inquiries |

Clicks and page views are diagnostic measures; free guided attendance, voluntary contributions, program participation, diversified income, and collaboration outcomes are the primary measures.

## 5. Users and needs

| User | Need | Primary action |
|---|---|---|
| Dakar residents and local art audiences | Enjoy the gallery and have a thoughtful, guided encounter with the works | Reserve or join a free guided visit |
| Tourists and international visitors | Understand the visit, island access, schedule, and language options before traveling | Reserve a free guided visit |
| Galleries and collectors | Learn about the artist and gallery’s program and find a discreet path to discuss an exhibition, exchange, loan, or other cultural collaboration | Start a collaboration conversation |
| Event organizers and cultural institutions | Understand possible formats, venue conditions, and costs | Propose an event or partnership |
| Supporters | Understand why support matters and contribute securely | Make a donation |
| Gallery staff | Keep public information and capacity accurate and respond to transactions | Update content and reconcile orders |
| Gallery administrators | Manage the platform, staff access, and high-impact settings | Assign roles and oversee activity |

## 6. Scope and release plan

### Release 1: guided visits, cultural content, and support

- Responsive French website; retain the English site path and complete English content if the gallery can maintain it.
- Home page with current exhibition/event highlights and direct calls to action.
- Gallery and artist story, selected works, and current/upcoming event pages.
- Artist media section for approved video, audio, photographs, biography, books, and articles written by the artist.
- Visit planner that states standard admission is free, guided, and by confirmed appointment only, and shows staff-approved dates, group capacity, access details, and visitor guidance. Walk-ins are not accepted.
- Free guided-tour appointment flow with admin-published dates/time slots, group size, pending request, staff confirmation, arrival instructions, and attendance tracking. No payment is collected for standard visits.
- Optional one-time contributions by approved methods, separately from RSVP, with a clear upkeep purpose, payment, confirmation, and acknowledgement/receipt where supported.
- Separate booking and payment for individually approved paid programs. The proposed after-hours guided visit and private dinner are labeled as premium experiences and never presented as the price of standard admission.
- A plan for using the library and seating area for tour conversations, reading, public programs, and approved partner use.
- Gallery/collector collaboration, event proposal, institutional partnership, and general contact paths.
- Admin controls for opening/closing visitor dates and time slots, assigning guide coverage, setting capacity, reviewing appointment requests, and managing separately approved premium-experience dates and terms.
- A simple, secure admin dashboard for nontechnical staff to manage appointments, availability, events, contributions, and approved premium experiences without editing page code.
- Basic reporting for guided-tour attendance, contributions, paid programs, space use, and collaboration inquiries.

### Later releases, subject to operating readiness

- A Flutter visitor app for iOS and Android with gallery discovery, upcoming events, ticket access, and optional visitor notifications.
- A separate Flutter staff app for iOS and Android to scan tickets, post events, manage store items, and create/send approved visitor notifications.
- Role-based access in the staff app, including distinct administrator and staff-member permissions.
- Recurring donations or supporter membership.
- Online shop for approved books, publications, and merchandise, after fulfillment and returns are defined.
- Newsletter automation, visitor accounts, advanced CRM, and personalized recommendations.

### Out of scope for Release 1

- Merchandise checkout until inventory, delivery/collection, and return processes are defined.
- Member accounts or required user registration for free-tour reservations or paid-program checkout.
- Confirming a tour booking when guide capacity is unavailable, or confirming a paid program before payment is verified.

## 7. Information architecture

Recommended main navigation:

1. **Accueil** — mission, current highlights, and primary actions.
2. **Expositions & événements** — current/upcoming programs, detail pages, registration, and tickets.
3. **Œuvres & médias** — selected works as cultural content, artist media, biography, books, and articles.
4. **Visiter** — free guided visits, schedule, access, map, visitor guidelines, and FAQs.
5. **La galerie** — story, mission, and Abdoulaye Diallo biography.
6. **Soutenir** — one-time donation and, if approved, recurring giving or membership.
7. **Collaborer** — a discreet invitation for galleries, collectors, and institutions to discuss exhibitions, exchanges, loans, research, and joint programs.
8. **Contact** — monitored contact channels and location.

The home page should make the free guided visit clear and easy to reserve. Contributions should be a quieter, separate invitation. A shop can be added for books, publications, and merchandise if the gallery approves those products.

## 8. Core user journeys

### Reserve a free guided visit

Visitor discovers the guided visit → sees only admin-published available dates and times → requests places at no cost → receives a pending notice → staff confirms after checking guide and visitor-monitoring coverage → visitor receives a booking reference and arrival instructions → joins the guide. Walk-ins are not accepted.

### Book a premium experience (proposed; subject to gallery approval)

Visitor reviews the after-hours guided visit or private dinner details, date-request process, inclusions, price, group limit, and terms → requests a date and group size → admin confirms staffing, space, and operational feasibility → visitor pays through an approved method → booking is confirmed after payment verification. Premium bookings do not alter free standard admission.

### Support the space

Visitor sees that admission is free → learns that contributions help maintain the atelier, gallery, library, rooms, and gardens → chooses whether to contribute through an approved Wave, Orange Money, or other method → receives confirmation. Donation is optional and separate from visit registration.

### Attend a paid cultural program

Visitor opens a specific event page → sees whether the event is free, sponsored, or paid and why → registers or buys a ticket for that event only → receives the corresponding confirmation. Event fees do not apply to standard gallery admission.

### Make a donation

Visitor learns how support helps Penc 1.9 → selects a suggested or custom one-time amount → reviews the recipient and currency → completes payment → receives confirmation and an acknowledgement or receipt if supported.

### Explore the artist’s work and collaborate

Visitor explores selected works and artist media → learns about the artist and Penc 1.9’s cultural program → follows a discreet invitation to discuss an exhibition, exchange, loan, research, or other collaboration → gallery follows up through a monitored channel.

### Propose an event or partnership

Visitor reviews the space and possible formats → submits organization, purpose, date, audience, and budget range → receives an acknowledgement → gallery reviews fit, availability, and terms before confirming.

## 9. Functional requirements

Priorities: **Must** = required for Release 1; **Should** = important if feasible; **Later** = future release.

### Content and navigation

- **Must:** Navigation works on mobile and desktop and gives visitors direct access to programs, visits, works, support, and contact.
- **Must:** Staff can publish or update events, visit guidance, prices, availability, donation options, and contact details through a gallery-controlled content workflow.
- **Must:** Each event page shows title, description, date/time, location, admission/registration status, price, capacity or availability, age/audience guidance where relevant, and a ticket or registration action.
- **Must:** The visit page states that standard admission is free, guided, and by confirmed appointment only. It explains location, island access, admin-published availability, tour duration, group limits, accessibility, visitor guidelines, and reservation terms.
- **Must:** The tour format includes a guide-led encounter with the works and a facilitated conversation in the library/seating area when the schedule permits. Library books are for consultation on site.
- **Must:** Visitors can request a free appointment only for dates and time slots that an administrator has opened. A request remains pending until staff confirms guide and visitor-monitoring coverage. The site does not invite walk-ins or present unconfirmed requests as bookings.
- **Must:** Administrators can open/close dates and time slots, assign guide coverage, set group capacity, review requests, confirm or decline requests, and notify visitors of changes. Closing a slot prevents new requests; affected confirmed visitors receive a change notice.
- **Must:** If the artist’s general hours are confirmed, show them as general operating information with an explicit appointment-required notice. The bookable calendar must show only dates/time slots opened by an administrator after confirming staff coverage; keep both hours and availability editable by staff.
- **Must:** Artwork pages present works as cultural and editorial content, with approved title, artist, date, medium, dimensions, description, context, and image credit.
- **Must:** Artist media pages can present an approved biography and media items such as video, audio, photographs, books, and articles written by the artist, with titles, dates, descriptions, credits, and rights status.
- **Should:** Add a secondary “Copyright and image licensing” link to Abdoulaye Diallo’s DACS profile on the artist page only after the artist and DACS confirm the profile and licensing scope are current. The gallery’s own biography remains primary; collaboration inquiries go to Penc 1.9.
- **Must:** The collaboration page offers a subtle contact route for galleries and collectors interested in exhibition exchange, loans, research, conversations, and joint cultural programs.
- **Should:** Provide English versions of priority visitor and transaction pages, reviewed by a fluent editor.
- **Should:** Archive past exhibitions and events while clearly separating them from upcoming programs.

### Ticketing and payment

- **Must:** Visitors can select a scheduled free guided tour, register the number of people, and receive a booking reference without entering payment details.
- **Must:** Show tour capacity and prevent reservations beyond the number a guide can accommodate.
- **Must:** Send appointment confirmation with date, time, group size, meeting point, island access guidance, and arrival instructions after staff approval.
- **Must:** Allow staff to check in visitors by booking reference or list; a future app may add scanning.
- **Must:** For a specific paid event, show the fee, currency, quantity, total, terms, and payment methods before checkout. Label free, sponsored, and paid programs clearly.
- **Should:** If approved by the gallery, offer an after-hours guided visit and a private dinner as distinct premium experiences, each with its own availability, inclusions, group limit, fee, and cancellation terms. Do not represent these as admission fees or ordinary visit options.
- **Must:** For premium experiences requiring staff review, collect a date request and group size, confirm operational availability before collecting payment, and confirm the paid booking only after payment is verified.
- **Must:** Keep paid-event payment separate from free visit registration and optional donations.
- **Must:** Verify successful paid-event payment with the payment provider before marking an order paid. Browser redirects alone are not proof of payment.
- **Must:** Handle provider callbacks idempotently so retries do not create duplicate orders, charges, or tickets.
- **Must:** Explain pending, failed, cancelled, timed-out, refunded, and sold-out states and offer a clear recovery or contact path.
- **Must:** Allow guest registration and guest checkout unless the gallery identifies a specific operational need for accounts.

### Donations

- **Must:** Offer a one-time donation with suggested and custom amounts, a clear recipient, purpose, and currency.
- **Must:** State that donations are voluntary and are not a condition of admission or appointment confirmation.
- **Must:** Explain that contributions support the upkeep of the atelier, gallery, library, rooms, and gardens.
- **Must:** Offer approved Wave and/or Orange Money payment paths after the gallery confirms account ownership and payment instructions.
- **Must:** Validate amounts and provide clear success, pending, and failure states.
- **Must:** Send a confirmation and any receipt/acknowledgement the gallery can provide.
- **Should:** Allow a visitor to cover processing costs only if the payment provider supports it and the choice is clear and optional.
- **Later:** Recurring giving, only after the gallery decides how to administer renewals, cancellations, and donor communication.

### Inquiries

- **Must:** Collaboration inquiries can reference selected works and reach a monitored channel.
- **Must:** Event and partnership requests collect organization, purpose, requested date, audience size, format, budget range, and practical needs as appropriate.
- **Must:** Visitors can see what happens next and an expected response time.
- **Must:** WhatsApp, phone, email, and contact forms identify the correct official destination.

### Administration and reporting

- **Must:** Provide one clear admin starting page that highlights pending appointment requests, today/upcoming confirmed visits, closed or low-capacity slots, upcoming events, and payments requiring review.
- **Must:** Use plain-language labels and short task flows for common jobs: open/close a date, set capacity, confirm/decline an appointment, publish an event, update visitor guidance, and look up a contribution or paid booking.
- **Must:** Routine website updates must not require code edits or developer assistance. Staff can preview content before publishing and correct an error without contacting a developer.
- **Must:** The web admin area works on common phone and desktop screens. Keep staff controls and visitor-facing pages clearly separated.
- **Must:** Administrators can manage open/closed visitor dates, time slots, guide assignment, capacity, free-visit requests, and approved premium-experience availability. Staff can perform assigned scheduling and check-in tasks within their permissions.
- **Must:** Staff can update editorial content, artist media, events, approved paid-program inventory, approved store items, and availability with role-appropriate access.
- **Must:** Authorized staff can look up orders and donation transactions by reference without viewing full card data.
- **Must:** Staff can record free-visit appointment/check-in status, paid-program orders/refunds, contributions, collaboration inquiry status, and follow-up outcome.
- **Should:** Provide a simple monthly report for confirmed free appointments, attendance and guide hours, premium-experience bookings and net income, other paid-program income, space use, donations, upkeep costs, and inquiry pipeline.

### Future mobile apps

- **Later:** Provide a Flutter app for gallery visitors on iOS and Android. It should surface the gallery, current/upcoming events, visitor guidance, tickets or booking references, and visitor-selected notifications.
- **Later:** Provide a separate Flutter staff app for iOS and Android, connected to the same event, ticket, and store data as the website.
- **Later:** Allow authorized staff to review free appointment requests, confirm or decline them, open/close visitor dates and time slots, manage guide capacity, and update approved premium-experience availability from the staff app.
- **Later:** Let authorized staff scan or look up tickets and show a clear valid, already-used, cancelled, or unknown state.
- **Later:** Let staff create and update event listings and create or update approved store items such as books, publications, and merchandise, including descriptions, images, prices, and availability.
- **Later:** Provide operational notifications to staff and optional event, ticket, or gallery updates to visitors. Visitors must control whether they receive push notifications.
- **Later:** Let authorized staff draft and send visitor notifications for event announcements or material event changes, using audience and consent preferences. Restrict who can send messages and keep a record of sent notifications.
- **Later:** Enforce role-based permissions. At minimum, administrators can manage users, roles, configuration, and sensitive records; staff members can perform only assigned operational tasks such as event updates, ticket scanning, or book/publication/merchandise updates.
- **Later:** Record who made important changes to events, ticket inventory, store items, and staff access, with timestamps and a way to review the change history.

## 10. Nonfunctional requirements

- **Mobile first:** Core content and checkout work on common phones and low-bandwidth connections; no horizontal scrolling at standard widths.
- **Accessibility:** Target WCAG 2.2 AA; support keyboard use, screen readers, visible focus, readable contrast, labeled fields, and actionable validation messages.
- **Performance:** Optimize images; load nonessential scripts and fonts without blocking content or checkout.
- **Security:** Use HTTPS, secure payment provider integration, least-privilege staff access, server-side payment verification, and spam protection for forms.
- **Payment data:** Do not store card numbers or security codes on the gallery site.
- **Privacy:** Publish a notice covering inquiry and transaction data, purpose, access, retention, and contact for privacy questions. Collect only required information.
- **Reliability:** Keep core content and contact details usable if analytics, external fonts, or a nonessential image host is unavailable.
- **Search:** Use accurate French/English page titles and descriptions, sitemap, social previews, and structured organization/location data where accurate.
- **Ownership:** The domain, payment account, site administrator accounts, and transaction exports must be controlled by the gallery.
- **Future mobile security:** Visitor and staff apps must use secure authentication and encrypted connections. Staff permissions must be checked by the backend, not only hidden in the app interface. Staff access changes and sensitive updates must be logged.
- **Future notifications:** Request push permission in context, explain the value, and let visitors change notification preferences without losing access to tickets or essential service messages.

## 11. Launch acceptance criteria

Release 1 is ready when:

1. The gallery approves public descriptions, biography, works, images, location/access guidance, and active services.
2. Standard admission is free and guided by confirmed appointment; administrator-published dates, tour schedule, languages, group capacity, guide coverage, and visitor guidelines are accurate.
3. Free-tour reservation and check-in work end to end, including capacity limits and arrival instructions.
4. Any paid-program checkout is completed end to end for successful, pending, failed, cancelled, refunded, and sold-out cases.
5. Optional contribution checkout is separate from appointment requests and sends the promised confirmation/acknowledgement.
6. The gallery has a documented operating budget and a financial model for guide costs, upkeep, programs, space use, and diversified funding.
7. Official contact channels and Wave/Orange Money destinations are confirmed; any sample or outdated details have been replaced.
8. Nontechnical staff can use the admin area to manage availability and appointment requests, publish events, update visitor information, and reconcile contributions/paid bookings without developer assistance; the core flows are reviewed with the gallery team.
9. French content is proofread; published English content is reviewed by a fluent editor.
10. Mobile, keyboard, screen-reader basics, links, form validation, and page metadata are reviewed.
11. Privacy notice, HTTPS, backups, domain ownership, and administrator access are in place.
12. The gallery assigns owners for content, guide scheduling, payments/reconciliation, visitor inquiries, and monthly financial review.

## 12. Assumptions and open decisions

The following require gallery confirmation before build completion:

- Guided visit duration, languages, group capacity, administrator roles, appointment request/confirmation process, and guide schedule. The artist’s text proposes every day except Friday, 11:30–18:00; publish only dates when guide and visitor-monitoring coverage is confirmed. The proposed policy is no walk-ins.
- Whether to offer the proposed after-hours guided visit and/or private dinner, and the staffing, capacity, food/service plan, price, cancellation terms, and cross-subsidy policy for each.
- Which other specific events, workshops, institutional sessions, or space-use arrangements may have a fee; keep these separate from free admission.
- Payment provider and account details for voluntary contributions and any approved paid programs, including fees and reconciliation workflow.
- Donation recipient/account, upkeep wording, receipt/acknowledgement process, and whether recurring gifts are wanted.
- Official contact details. The artist’s text gives `+221 77 550 57 25` and `@lebergerdeliledengor`; the live site shows `test@penc19.com` and `+221 78 345 89 09`; the local prototype uses `+221 78 710 60 60` for WhatsApp.
- Whether to link the DACS profile from the artist page. Verify with the artist and DACS that the profile is current, the licensing representation applies to the intended works/uses, and the artist approves the bio and external link. DACS’s profile is a rights resource, not a substitute for the gallery’s own biography or a claim that DACS controls every work.
- Admin usability: identify the staff members who will manage the site, the few tasks they perform most often, the administrator/staff permissions they need, and who will train or support them.
- Exact location pin and visitor instructions for the crossing to Île de Ngor.
- French/English language scope and staff capacity for maintaining both.
- Which books, publications, and merchandise belong in a later online shop and who will manage them.
- Actual monthly/annual staffing, guide, maintenance, utilities, programming, and payment costs, plus confirmed and expected income by source. These inputs are needed before numeric forecasts or prices can be set.
- Platform/CMS choice, content owner, payment administrator, and maintenance budget.
- Mobile-app launch timing, visitor-app feature set, staff-app feature set, notification policy, and app maintenance owner/budget.
- Staff roles and specific permissions for ticket scanning, event publishing, store updates, user management, refunds, and financial reporting.

## 13. Related materials

- [Current website review](current-site-review.md)
- [BMA experience benchmark](experience-benchmark.md)
- [Content and operations requirements](content-and-operations.md)
- [Technical and acceptance requirements](technical-and-acceptance.md)
- [Open decisions](open-decisions.md)
- [Financial sustainability framework](sustainability-model.md)

Reference routes: [Penc 1.9 home](https://www.penc19.com/fr), [events](https://www.penc19.com/fr/events), [admission](https://www.penc19.com/fr/general-admission), [donations](https://www.penc19.com/fr/donate), [contact](https://www.penc19.com/fr/contact), and [Baltimore Museum of Art visit planning](https://artbma.org/plan-your-visit/).
