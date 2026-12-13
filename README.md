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

## Design boundaries

- The original Properties stylesheet and 21-item apartment catalogue are unchanged.
- The Contact/About stylesheets and page layouts are unchanged; only navigation
  URLs and a portable image path are adjusted in their body components.
- The Management main content, footer markup, assets, animations and stylesheet
  are unchanged. Only obsolete header handlers are replaced with the shared header.
- The shared header uses Shadow DOM to prevent either page's CSS from affecting
  the other. `scripts/build-header.mjs` derives its markup and scoped styles from
  the homepage header, preserving its glass, dropdowns, mobile menu and EN/MK control.
- The six featured homepage examples retain their own names, photos and facts on
  detail pages, using the existing product layout. They do not replace or rename
  the colleagues’ catalogue. Their records are in `rem/src/featured-apartments.js`.
- Homepage assets/scripts are isolated under `rem/public/homepage/`.

## Check

With the production preview running:

```sh
npm test
```

Tests compare colleague-owned styles/data and page bodies to their original Git
branches and exercise the full navigation flow at 320, 390 and 1440px. They do
not submit forms or send messages. To test another deployment, set `REM_TEST_URL`.
