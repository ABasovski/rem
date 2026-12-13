# REM
Use Node.js 22.12+ or 24. From the folder containing package.json run

    npm ci
    npm run dev

Open the local URL printed by Vite. Use #/contact and #/about for the two pages.
Run npm run build to generate dist, then npm run preview to test that build.

Header.jsx and Footer.jsx are shared. The two pages use About.jsx and Contact.jsx.
Images are in public. Replace the submit handler in Contact.jsx when the server is ready.
Service links lead to the contact form until dedicated pages are available.
