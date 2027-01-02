# Partner programme and operator guide

## Existing application and decision

The shop uses the Next App Router and can export to static files. Its customer intake writes to session storage and IndexedDB, the guided editor uses WeddingContent, and the viewer draws every invitation from the catalogue. The optional Node service used a per-project browser secret, one SQLite purchase and a fixed ₹999 Razorpay amount. That secret grants access to one customer project. It cannot represent a business with many clients. A static site cannot privately check roles, calculate a trustworthy wholesale charge or keep a cross-device client list.

Keep the direct route unchanged. Add account ownership to the existing publisher and a separate partner workspace that passes server saves into the same forms. Use one purchase engine for authorisation, payment verification, guest projection, publishing, refunds and revocation. There is no additional app server, third-party identity service, catalogue fork or new runtime dependency. The static edition shows only a private access notice at /partners. The public storefront omits partner links. It accepts no registrations, payments or private partner data.

## Journeys

- Customers continue through /start, comparison or a specific design, the editor and /finish. Public retail prices appear during exploration. The initial rates are ₹699 Essential, ₹999 Signature and ₹1,499 Cinematic. On a connected site it reads current pricing or the existing order amount from the server. Their browser credentials never confer partner rights.
- On the connected site, sign in at /admin, select Partners, enter the recipient’s email and choose Create invitation code. Use Copy partner invitation and send the message directly to the recipient. The code is bound to that email, usable once within 72 hours, and only its digest is stored. Generating a replacement invalidates the previous code. At /partners the seller chooses Use an invitation, enters the code and matching email, sets a business name and password, then requests approval. Refresh Partners after the seller registers and approve their account. Only approved sellers and administrators receive wholesale rates. Existing approved accounts retain access. Suspend an account to revoke access. There is no subscription. Before approval the operator should verify control of the supplied address and the business independently. Registration alone does not verify email ownership.
- The approved seller adds a customer, picks a template, completes the usual intake and opens a private server draft. **Edit invitation** uses the shared six-step editor with explicit **Save & return**. Unsaved changes are lost on reload. Customer session storage and local drafts are bypassed. Each project is bound to one design. Start another invitation for a different design.
- The seller sets a retail price and total received, both in whole rupees. They collect from their customer separately. Changes in the amount received produce dated private collection records. Corrections can be negative. These figures never enter platform revenue.
- The seller can leave the guest credit blank or add a short studio name. Guest preview uses the same sanitised snapshot as publication. The shared domain remains visible. There is no custom DNS, uploaded logo or merchant-of-record service for the seller.
- Partner checkout buys one project at the quoted wholesale amount. Payment alone keeps the guest copy private. After permission and review, publish, copy the link, share on WhatsApp or download its QR. Subsequent edits require **Publish changes** and retain the URL. Disabling the link invalidates its QR. The new publication gets a fresh address. After payment use **Invitations → Manage → View RSVPs**. Copy the private link for the couple separately. Only published, RSVP-enabled invitations accept replies. Suspension blocks the dashboard and submissions. See [RSVP access](publishing.md#private-rsvp-dashboard).
- /admin uses a server-provisioned operator identity. Review applicants, approve, suspend or reinstate, inspect sales and transactions, and change pricing. Suspension revokes all partner sessions and prevents further workspace use. Existing guest links stay available for the couple. Refunds or explicit withdrawal revoke published access. Already opened copies cannot be recalled.

## Pricing and financial records

Default charge per invitation, including the threshold purchase:

| Purchase this month | Essential | Signature | Cinematic |
| --- | --- | --- | --- |
| 1–9 | ₹399 | ₹499 | ₹999 |
| 10–24 | ₹349 | ₹449 | ₹899 |
| 25–49 | ₹299 | ₹399 | ₹799 |
| 50 onward | ₹249 | ₹349 | ₹699 |

Admin → Pricing selects one collection. Its retail offer, discount, volume schedule and revision are independent. The original settings row remains Signature. Existing pending and paid amounts stay locked. See [launch reasoning](merchandising.md).

The server counts verified paid projects for the account in the active payment environment from the first of the month in India. The date is the first successful server confirmation, including a reconciliation run. Pending, expired and refunded orders do not qualify. The next price uses that count plus one. Fifty sequential confirmed purchases cost ₹21,550. Past orders are never repriced. Parallel pending orders can have the same tier. A pending checkout retains its quote over month boundaries, after new offers or as volume changes. If a quote expires a fresh checkout uses the then-current rate.

Prices in admin are whole INR. Provider requests, platform totals and order rows use integer paise. An optional percentage discount applies to each wholesale rate, rounded to the nearest rupee with a ₹1 minimum. A blank introductory price disables the direct offer. Promotion end dates include the selected day in India. Blank end dates have no expiry. Edits check the pricing revision. Passing a client-supplied price never sets the charge.

The dashboard reports all-time confirmed receipts by channel for the active environment, excluding refunded orders. It is an operational view, before taxes and fees. Each transition generates one history event, so summing history rows would double count payments. The existing refund policy revokes the whole order for any refund, including a partial one. Confirm the refund and accounting policy before accepting money. No automated partner payout occurs.

## Data, permissions and deployment

- POST /partner accepts JSON from the configured storefront Origin. It uses a random eight-hour HttpOnly, SameSite=Strict session. On HTTPS the cookie is Secure and host scoped. Cookies and passwords never go into guest links or IndexedDB. Store session digests and salted scrypt partner password hashes. Operator credentials come from server-only environment settings. Operator sessions survive restarts within their eight-hour lifetime. Changing the admin email or password invalidates existing cookies. The public form cannot register the operator address or assign roles.
- Every private read and mutation resolves the active account on the server. A composite foreign key keeps a customer and project in one organisation. Draft writes compare the current version, and publishing separately checks the guest revision and saved server copy. A separate purchase key namespace keeps partner projects unreachable through /owner. The API rechecks access when payment verification yields. Admin sees business names, emails, counts and order history without the partner client directory, customer balances or draft media.
- SQLite adds partner, session, customer, project, pricing, collection and transaction tables. Existing purchases acquire amount, project and paid_at columns in place. Existing rows remain direct sales at 99900 paise. Totals include their paid rows. The event history starts with the upgrade and does not invent earlier timestamps. Local customer records need no migration.
- Back up the database before upgrading. Deploy the publisher and web bundle together during a write pause. Test a restored copy and a paid guest link. Use a separate persistent database per environment outside the public tree. To roll back before reopening sales, restore the pre-upgrade backup and matching app. Once payments resume, reconcile and preserve new purchases before any rollback. The old fixed-price service cannot safely operate the new order book.
- Use a dedicated HTTPS site with a same-origin /api proxy. Strip /api before forwarding to the loopback Node publisher. Forward Origin, cookies and authorization, preserve Set-Cookie and no-store, disable response caching and request-body logs. Allow /api/partner, /api/owner, /api/guest/*, /api/reply and /api/responses only. Forward /i/* to Next. Keep the application and publisher on the same site. Do not set the commercial API on GitHub Pages.
- Start with one publisher process and a durable private volume. The order guard and login throttles are process-local. The transaction list paginates by 40 changes. Customer and project summaries are loaded per studio, with full media only for the selected project. At larger scale, page summary queries, move files to private object storage, add shared throttles and transactional database locks, and move reconciliation to a durable queue before adding workers. Avoid sharing one SQLite file between hosts.

## Local verification

Use Node 24. In a private terminal set VOWRA_ADMIN_EMAIL and VOWRA_ADMIN_PASSWORD to disposable fictional values. The operator password requires 16–128 characters. Use a separate browser profile for the operator. The sandbox holds data in memory unless a private VOWRA_DB path is supplied.

```sh
VOWRA_SANDBOX=1 VOWRA_SITE_ORIGIN=http://127.0.0.1:3451 VOWRA_PORT=3452 npm run publisher
```

In another terminal at the repository root:

```sh
NEXT_PUBLIC_VOWRA_API=http://127.0.0.1:3452 npm run dev -- --hostname 127.0.0.1 --port 3451
```

Open [partners](http://127.0.0.1:3451/partners) and [administration](http://127.0.0.1:3451/admin). For the automated connected check, use a dedicated disposable sandbox with defaults and the same two operator variables. It creates fictional records and briefly changes discounts. Never point this test at a production database.

```sh
VOWRA_TEST_SITE=http://127.0.0.1:3451 npx tsx tests/partner-flow.ts
ENGINE=webkit VOWRA_TEST_SITE=http://127.0.0.1:3451 npx tsx tests/partner-flow.ts
```

Run npm test for tier, role, scope, optimistic update, price lock, refund, publication and channel tests. The default browser suite also checks the static partner programme and the original customer flow.

## Launch gates

For connected hosting build with NEXT_PUBLIC_SITE_URL set to the dedicated HTTPS site and NEXT_PUBLIC_VOWRA_API=/api. Configure VOWRA_SITE_ORIGIN, VOWRA_DB, VOWRA_ADMIN_EMAIL, VOWRA_ADMIN_PASSWORD and the Razorpay keys only in the publisher environment. Never pass server secrets into browser builds. Start with test keys. The existing live mode also requires VOWRA_ENABLE_LIVE=yes.

Before commercial use, verify provider test payments and recovery after network failures, add signed webhook reconciliation, edge throttling and upload limits, implement email verification and account recovery, require operator MFA, add a durable administrative audit trail, scan media, test encrypted backup restoration and define privacy, retention and refund procedures. Confirm music and artwork resale rights. These operational controls are outside this release. See [publishing](publishing.md) for additional prerequisites.

Reference guidance informed the [password parameters](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [session handling](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) and [payment link integration](https://razorpay.com/docs/api/payments/payment-links/create-standard/).

### UPI code checkout on Cloudflare

Deploy the Worker and Pages build together. The production Worker uses offline orders with the studio UPI address. PAYMENT_WHATSAPP can override the studio number with international digits. Sandbox and a static site without an API cannot collect payment. A missing administrator pauses checkout.

In Admin → Activations, match the exact order and amount with the bank credit, enter the 12-digit reference once, then copy the code reply to the buyer’s WhatsApp chat. The buyer returns to the same project, enters the code and publishes separately. A code can be recopied from the queue until redemption. Issued orders stay pending until redemption, which records revenue and partner volume.

The migration creates activation_codes on startup without changing existing drafts or orders. Old pending orders can receive codes. Before rolling back the Worker, complete issued activations or retain this version for their redemption. Existing operator sessions from the old version require one fresh login.
