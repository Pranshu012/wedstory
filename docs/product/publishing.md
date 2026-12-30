# From private draft to a guest link

## What customers see

1. Add details once, compare the personalised covers and open full previews without prices. Listed designs use the same one-time offer. A saved invitation opens **Make it yours** from the preview toolbar or editor review. My Projects offers **Review & share**.
2. The final screen shows the standard ₹1,999 and introductory ₹999 by default. On the connected site the operator can change offers in [partner administration](partners.md). It explains what opens for guests. A new comparison draft can change designs until checkout. Changing an ordered design creates a separate project. The buyer can still return to editing or preview.
3. On a connected site, a hosted Razorpay Payment Link takes the payment. Returning customers can check the same pending order before paying again. Payment alone publishes nothing.
4. After confirmation, review the guest version. Confirm the right to share details, locations, photos, contact information and audio. Publishing makes the selected version available to anyone with the link. No guest accounts. The guest website opens directly in the invitation art. When RSVP is enabled, guests can send their attendance, party size and an optional note.
5. Edit the accompanying message. Copy the guest link, open WhatsApp, use native sharing where supported, or save the QR as a 1024 px PNG. QR generation runs in the browser. Text and link are sent to WhatsApp only when opening the WhatsApp action. Sending still requires the customer's choice of recipients and confirmation.
6. Return to **My Projects → Review & share** in the same browser. Edits stay local until Publish changes. The share message uses the published names and date, even when the draft has newer edits. Updating keeps the link and printed QR. Disable link removes the guest snapshot and invalidates that address. Republishing creates a fresh address. Already open pages, downloaded files and forwarded copies cannot be recalled.

## Private RSVP dashboard

- A verified payment creates a separate read-only link per wedding. Open **My Projects → Review & share → View RSVPs** in the purchasing browser. For partner orders use **Invitations → Manage**. Choose **Copy private RSVP link** to open the list on another device or share with a trusted host. Save it securely. The order reference cannot recover lost browser access.
- Keep this link separate from the guest invitation, WhatsApp message and printed QR. Anyone who receives it can read and export the full list. Choose **Replace private link** if it leaks. This revokes the old address while keeping replies and guest access intact. Open tabs check again every 30 seconds while visible. Downloaded copies cannot be recalled.
- The dashboard waits for publication. Enable RSVP under Style and publish changes for older invitations. The dashboard counts people, positive replies and declines separately. Search and filter affect the on-screen list. Export always includes every response, including notes and UTC update times.
- Guests can replace the last response from the same browser or start a separate reply for another household. The browser keeps an edit credential, without the name or note. Clearing storage or switching devices can produce additional replies. People with the invitation can self-report attendance. This does not verify identities or track nonresponders.
- Closing the deadline (end of that day in the wedding timezone) or publishing with RSVP off stops new submissions and preserves the list. Withdrawing a publication invalidates both old links and issues the buyer a fresh private link with the saved replies. A confirmed refund deletes the link and replies from the application database. Partner suspension pauses access.

### Operating the service

Back up the private SQLite database before upgrading. Startup creates response_links and guest_replies and supplies missing links for existing paid orders. Treat the database and backups as secrets because recoverable read tokens and guest details are stored there. Define deletion and backup expiry policies before real use. Withdrawal alone retains the responses.

Forward POST /reply and POST /responses to the publisher alongside /owner, /partner and GET /guest/*, retaining Origin and Authorization and disabling caching and body logging. Keep /responses/ on the frontend if using an /api proxy. The private page reads a [URL fragment](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment) and passes the credential in the Authorization header. Never log full browser locations or load third-party tracking on these pages. The read link cannot publish or change orders. Guest writes use a separate per-reply credential. Enforce network abuse limits in addition to the in-process limit of 120 writes per wedding per minute and 5,000 distinct replies. Treat [CSV fields](https://owasp.org/www-community/attacks/CSV_Injection) as untrusted text on import.

For a disposable sandbox run the commands below, then run the following in another terminal. Repeat with ENGINE=webkit for a second browser. The test submits fictional replies across the catalogue. The public static demo at /responses/?sample=1 shows a fixed fictional list only.

```sh
VOWRA_TEST_SITE=http://127.0.0.1:3296 NEXT_PUBLIC_VOWRA_API=http://127.0.0.1:3291 node_modules/.bin/tsx tests/rsvp-flow.ts
```

## One domain for the store and guest invitations

Host the storefront and guest reader together on the chosen HTTPS domain. Route `/i/<guest-id>` through the server rewrite to the invitation reader and retain `/invite?id=<guest-id>` for older links. Use an opaque publication ID per invitation. Never put the owner credential, local draft ID, names or contact information in the public path. Anyone with the link can view the publication. The QR, copy and share actions use the same guest URL. Keep that domain and route stable for printed cards. A customer with several weddings can manage separate addresses. Guests need no new account.

The static export uses query routes and sample sharing. Buying a domain alone does not activate publication. Before live sales configure DNS, TLS, a durable publisher with recovery and backups, payment verification, private media delivery and customer access recovery. Verify a real-device QR scan, publish an update and withdraw the test address before sending invitations.

## Modes and local verification

- With no public API setting the app is a static demonstration. Only fictional sample weddings have portable links. A private guest preview resolves an IndexedDB draft in the original browser. The share actions never issue an editor URL. The [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) exclude commercial hosting. Keep the public Pages workflow in demo mode.
- Local sandbox exercises the order transition, publication, retrieval and revocation using a simulated payment. Use fictional data. From the repository root with Node 24 and dependencies installed, use two terminals.

```sh
VOWRA_SANDBOX=1 VOWRA_SITE_ORIGIN=http://127.0.0.1:3296 npm run publisher
```

```sh
NEXT_PUBLIC_VOWRA_API=http://127.0.0.1:3291 npm run dev -- --hostname 127.0.0.1 --port 3296
```

Open http://127.0.0.1:3296/start?design=the-window-seat and complete the three steps. Choose Make it yours, Start test checkout and Simulate payment. Check the guest view, approve and publish. Open the link in another browser. Test an edit before and after publishing changes, then withdraw and reload the original link. Loopback URLs work only on the same computer. By default sandbox data is in memory. For persistence, set VOWRA_DB to a private SQLite path outside the repository.

## Service boundaries

- The front end is built with NEXT_PUBLIC_VOWRA_API set to the publisher origin or same-origin proxy prefix. Configure NEXT_PUBLIC_SITE_URL for the dedicated web origin. Use a root deployment for payment returns. Never put payment credentials in public variables, the web build or GitHub Pages.
- The separate Node service starts with npm run publisher and requires tsx from the locked dependencies. It binds to loopback on VOWRA_PORT (3291 by default). Proxy HTTPS to it, forwarding only the intended paths and the original Origin header. Match VOWRA_SITE_ORIGIN exactly. Use one service process and a private persistent VOWRA_DB outside the document root. Supply RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to that process through the host's secret manager. Use test credentials first, with VOWRA_SANDBOX unset. Live keys additionally require explicit VOWRA_ENABLE_LIVE=yes. No merchant credentials are installed by this change.
- POST /owner accepts a project capability in the Authorization header, never a draft ID as authority. The browser generates 32 random bytes per project and the database retains only a digest. The private credential remains in local storage. Clearing browser data loses management access. Reference IDs are for order lookup and support only. They grant no access. A purchase blocks accidental draft deletion in the dashboard.
- The server sets INR and 99,900 paise from lib/brand.ts and lib/delivery.ts. Reference and provider IDs bind the payment to one project. Pending checkout resumes the same link. The server checks [Razorpay Payment Links](https://razorpay.com/docs/payments/payment-links/apis/) and the associated payment for a matching, captured, unrefunded amount. Redirect query parameters never assert payment. A background pass rechecks pending and paid orders on startup and every 30 minutes. Detected refunds remove the snapshot. Test, sandbox and live orders stay separate. A provider outage or ambiguous create response needs reconciliation using the same reference before a replacement can be issued.
- Payment creation sends no draft or photos. Publish sends an explicitly approved, validated snapshot. A revision check rejects stale updates. GET /guest/{opaque UUID} returns only that snapshot, with caching disabled. The guest page carries noindex and no-referrer metadata. Link access is transferable. Unknown or withdrawn links show an unavailable state. No customer content goes in Git, page metadata or a guest URL.
- Existing local drafts keep version 1 and their original IDs. The SQLite service stores the latest approved version, including enabled media, in a single snapshot. Use a small controlled pilot with fictional content. Only connected publications include live RSVP settings. Static guest copies omit RSVP and editor demonstrations never submit.

## Before accepting real customers

- Provide commercial web and API hosting, approved merchant onboarding, a verified support route, recovery and authenticated owner accounts. Bind orders to those accounts and exercise sign-in on a second device. A device capability alone has no lost-device recovery.
- Use a dedicated storage volume, backups, restore tests, retention/deletion policies, restricted logs and per-account and IP limits. The current prototype uses JSON with inline media and a 31 MiB request ceiling. Before handling personal uploads implement the private processing and derivative storage described in [media.md](media.md), including metadata removal, audio rights, size and content verification. Keep authorisation headers, bodies, guest IDs and provider responses out of logs.
- Verify real test-mode payment, abandonment, expired checkout, duplicate callbacks, refund and dispute flows against the merchant account. Add signed webhook processing and durable retries before scale. The current poller can lag refunds. Test any change of amount as an order migration. Publish customer terms and support policies before enabling live keys.
- Run npm test and npm run test:e2e on the default build. tests/delivery.test.ts covers the order lifecycle and provider fixtures. tests/browser/delivery.spec.ts covers the public mode and five guest openings. A sandbox simulation and API fixtures do not verify a live merchant integration.

## BeyondFolio manual UPI orders

The static preview shows a plain-text sample QR. For the connected publisher, use the HTTPS and database setup above, both admin credentials, and the public API base on the storefront. Set the server variables in .env.example for manual mode, the merchant UPI address, registered payee name and WhatsApp number including country code without a plus sign. Enable live mode only after replacing the examples. Keep the same payment mode for existing orders.

The customer or partner starts checkout to reserve a quote. The QR uses the order reference and amount. On WhatsApp the buyer appends the 12-digit UPI reference. Sign into /admin, search for the order, verify the actual credit, amount and reference in the merchant account and approve once. A screenshot alone cannot verify settlement. The buyer checks status and approves the guest version to publish. Manual refunds require separate reconciliation.
