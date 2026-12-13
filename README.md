# REM — combined public website

The homepage and shared glass header are integrated with the colleagues’ pages
from `main` and `sara/contact-about`. The investor portal and its Supabase database
are separate and unchanged by this website integration.

## Run

```sh
npm install
npm run dev
# Production
npm run build
npm run preview
```

Open http://localhost:4173. The production build is in `rem/dist`; deploy its
**entire contents** to one static hosting origin. This is a multi-page build;
it does not require an SPA fallback for these routes:

| Page | URL |
| --- | --- |
| Homepage | `/index.html` (or `/`) |
| Properties | `/properties.html` |
| Property detail | `/property.html?apartment=family-suite-limak` |
| Contact | `/contact.html` |
| Offer a property | `/contact.html?intent=offer#form-title` |
| About | `/about.html` |
| Management | `/management/index.html` |

`Започни` opens Contact. `Понуди имот` opens the same Contact page with an offer
message prepared. `Најди имот` opens Properties. Property cards open their own
product detail, and product enquiries carry the property's name to Contact.
Management menu links open the original service sections. Footer links connect
the same pages, and the EN/MK preference is shared across the header controls.
The original Contact form still reports that it has no submission backend;
no message is falsely reported as sent.

## Shared design

The homepage is the visual reference. Each page keeps its existing grid, section
order, content and catalogue. Shared polish lives in
`rem/public/shared/design.css`: Manrope, the cream/navy/pink palette, rounded
cards, form controls, buttons, shadows and hover transitions.

`scripts/build-header.mjs` derives the shared glass header from the homepage
markup and stylesheet. Shadow DOM isolates it from page styles, and the header
blurs the content beneath a constant clear surface. Properties uses a dark
header with fixed white labels; other inner pages use fixed black labels. About
is a direct navigation link, and dropdowns have their own readable surfaces. Management uses a compact content scale, and the contact
form uses frosted glass with translucent fields. Shared compact footer styling
is in `rem/public/shared/footer.css`.

All six pages load `rem/public/shared/motion.js`, using the homepage's wheel
distance and easing. Touch, keyboard, zoom, form controls and nested scroll areas
remain native. The same module supplies subtle entrances on the inner pages;
Management keeps its image panning. Reduced-motion preferences are respected.

Homepage assets and its section animations remain under `rem/public/homepage/`.
The six featured properties retain their records in
`rem/src/featured-apartments.js`; the original 21-item catalogue is preserved.

## Check

With the production preview running:

```sh
npm test
```

Tests compare original base styles/data and page bodies to their original Git
branches, exercise navigation, and verify header geometry, shared fonts and
overflow at 320, 390, 768 and 1440px. They also check equal wheel travel on all
six pages and unobscured Management deep links. They do
not submit forms or send messages. To test another deployment, set `REM_TEST_URL`.

## Website admin and database

Open `/admin.html` and sign in with the provisioned website administrator account.
The admin panel has a private enquiries inbox with statuses and internal notes,
and apartment editing with drafts, publishing/unpublishing and image uploads.
Published catalogue entries appear without rebuilding the website. The original
catalogue and six homepage examples are seeded into the database.

Supabase configuration is in `rem/shared/supabase.js`; it contains a **publishable**
key, never a service-role key or an admin password. Website data is isolated in
`website_admins`, `website_enquiries`, and `website_apartments`. Row policies limit
private data and apartment writes to the explicit website-admin allowlist. The
`website-apartments` storage bucket permits admin uploads up to 5 MB. Public reads
of apartment rows require `published = true`.

`website_submit_enquiry` is an intentionally public, insert-only RPC with field
validation, retry deduplication, and a five-per-email hourly limit. Visitors have
no direct read/insert/update access to the inbox. The form reports success only
after the database accepts the submission; it does not send an email.

The schema is recorded in `database/website.sql` and initial data in
`database/website-seed.sql`. These were applied to the existing REM Supabase
project; the investor portal's roles and tables were not changed. To approve an
additional existing Auth account, insert its user ID into `website_admins` using
an authorised database connection. No public account-registration UI is provided.

To run the separate database/admin end-to-end check, set `REM_ADMIN_EMAIL` and
`REM_ADMIN_PASSWORD` in the environment and run `node tests/admin-flow.cjs`.
It creates a labelled test enquiry and temporary apartment, verifies privacy,
uploading and publishing, and removes the temporary apartment/photo afterward.
The test enquiry can be archived or removed using its unique test email.
