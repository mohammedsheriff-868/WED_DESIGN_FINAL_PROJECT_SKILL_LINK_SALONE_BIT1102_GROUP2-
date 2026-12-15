[README.md](https://github.com/user-attachments/files/36391100/README.md)
# SkillLink Salone

A static, mobile-first directory website for a final-year Web Design project.
It helps households, students and small businesses in Sierra Leone find
electricians, plumbers, carpenters and tailors, and lets artisans apply to be
listed. Everything runs in the browser: HTML5, CSS3 and plain JavaScript in
separate files, with no frameworks and no custom back end.

## Running it

Open `index.html` in any browser, or run a tiny local server so the forms and
query strings behave exactly as they do when deployed:

    python -m http.server 8000   # then visit http://localhost:8000

## Files

    index.html              Home: hero search, service cards, how-it-works preview,
                            featured artisans, safety preview, call to action
    about.html              Problem, solution, objectives, team placeholders
    services.html           Cards linking to the four service pages
    find-artisan.html       Live search with service + district filters, no-results state
    join.html               Artisan application form (Netlify form)
    contact.html            Contact form (Netlify form) and FAQ link
    profile.html            ONE artisan profile template, filled from ?id= in the URL
    service-electrical.html / service-plumbing.html /
    service-carpentry.html / service-tailoring.html
                            Description, common jobs, photos, related artisans, request button
    how-it-works.html       Separate step lists for customers and artisans
    safety-tips.html        Hiring, pricing and payment advice plus sample price table
    faq.html                Accordion of common questions
    saved.html              Favourites list with remove and empty-list message
    thank-you.html          Confirmation with next steps after any form submit
    404.html                Custom page-not-found page

    css/base.css            Shared stylesheet loaded by every page: tokens, reset,
                            buttons, header and menu, footer, cards, forms, reveal
    css/pages/home.css      Home-page-only rules, scoped to .page-home
    css/pages/about.css     About-page rules, scoped to .page-about
    css/pages/services.css  Services-page rules, scoped to .page-services
    css/pages/find.css      Find-an-Artisan rules, scoped to .page-find
    css/pages/join.css      Join-page rules, scoped to .page-join
    css/pages/contact.css   Contact-page rules, scoped to .page-contact
    css/pages/service-electrical.css / service-plumbing.css /
    service-carpentry.css / service-tailoring.css
                            One per service page: sets the page accent colour
                            and service-page tweaks
    css/pages/profile.css   Profile-page rules, scoped to .page-profile
    css/pages/how-it-works.css / safety-tips.css / faq.css / saved.css /
    thank-you.css / not-found.css
                            Inner-page rules, each scoped to its own body class

    js/data.js              All sample artisan data in one place
    js/main.js              All shared behaviour, commented in nine numbered sections

    images/                 Compressed photos, SVG icon images, plus credits.md

## How the CSS is organised (per-page styles)

Every page loads two stylesheets in this order:

1. `css/base.css`, holding only shared rules: colour and font tokens, the
   reset, buttons, the sticky header and mobile menu, footer, cards, forms,
   the back-to-top button and the scroll-reveal animation.
2. `css/pages/<page>.css`, holding only that page's own rules.

Each page also carries a unique body class, for example `<body class="page-home">`
on the home page and `<body class="svc-tailoring page-service page-tailoring">`
on the tailoring service page. Every rule inside a page stylesheet is prefixed
with that class (`.page-home .hero { ... }`), so a page's styles can never leak
into another page. The service pages also set their accent colour variable
(`--acc`) in their own stylesheet, which recolours the header overlay,
headings and buttons for that trade.

## How the pieces work (useful when explaining the project)

- Shared chrome. Every page repeats the same header and footer markup. The
  mobile burger menu, active menu highlighting, back-to-top button and scroll
  reveal animations all come from `js/main.js`, so they behave identically
  everywhere.
- Active page highlighting. Each `<body>` carries `data-page="home"`,
  `"about"` and so on. The script compares it with `data-nav` on each menu link
  and adds the `.active` class. Service pages reuse `data-page="services"`, and
  the profile and saved pages reuse `data-page="find"`, so sensible menu items
  stay highlighted on inner pages.
- Icons are images, not text glyphs. Each service has an SVG icon image in
  `images/` (bolt, wrench, hammer, needle-and-thread, tinted with the trade's
  accent colour). The home and services pages show them on the service cards
  as `.svc-icon` images, `js/data.js` stores each service's icon path next to
  its name, and the artisan card template plus the profile heading render the
  same icon as a small `.svc-badge` image. The back-to-top button on every page
  uses `images/icon-arrow-up.svg` instead of an arrow character.
- Sample data. `js/data.js` holds the four services, the district list
  (Western Area, Bo, Kenema, Makeni, Kono) and eleven sample artisans. Names,
  prices and phones are invented and marked as samples in the page copy; no
  testimonials or statistics are presented as real.
- Find an Artisan. `js/main.js` renders one artisan-card template for every
  matching row and re-runs the filter on every keystroke or select change.
  The two selects are built from the same data file, so filters and listings
  can never drift apart. An empty result set unhides the "no results" panel.
- Artisan profile. There is a single `profile.html`. It reads `?id=` from the
  address bar (defaulting to the first artisan), fills the name, district,
  skills, gallery, WhatsApp link and request form, and even updates the page
  title and breadcrumb. All eleven artisans therefore share one template.
- Saved artisans. Favourite ids are stored in `localStorage` under the key
  `skilllink-saved`. Save buttons anywhere on the site toggle the same list,
  and `saved.html` re-renders itself after every change, including its
  empty-list message.
- Forms. The Join, Contact and profile request forms use Netlify Forms:
  they POST to the site root with `name`, `data-netlify` and a hidden
  `form-name` field. `js/main.js` validates first, then POSTs the fields with
  `fetch` and finally redirects to `thank-you.html`. Validation covers
  required fields, email format, Sierra Leone phone numbers
  (`+232` followed by eight digits, spacing tolerated) and message length
  (20 to 500 characters). The request form's summary textarea is prefilled
  and freely editable, and is sent exactly as typed.
- 404. Host the folder on Netlify (drag and drop works) and `404.html` is
  served automatically for unknown addresses. Netlify also collects the forms.

## Performance and accessibility choices

- Mobile-first CSS with breakpoints at 640, 820 and 920px only.
- Photos are downloaded from Unsplash's CDN at reduced widths and quality
  (see `images/credits.md`); every non-hero image uses `loading="lazy"`.
- Icon images are original SVG files under 1 KB each, so they add almost
  nothing to the page weight.
- Two Google fonts, Poppins and Nunito, with system-font fallbacks.
- Keyboard support throughout: skip link, visible focus rings, labelled
  fields, `aria-expanded` on the burger and FAQ buttons, `aria-pressed` on
  save buttons, `aria-live` on the result count.
- `prefers-reduced-motion: reduce` disables all transitions and the reveal
  animation.
- Colour contrast: deep blue text on white backgrounds, white text only over
  the dark hero overlays.

## Honesty rules applied in this build

- Artisan listings, prices and phone numbers are labelled sample data.
- Phone placeholders use the reserved-style pattern +232 76 000 xxx.
- Team members are labelled placeholders with no invented names.
- Sample price ranges on the safety page are labelled as samples.
- Artisan cards show coloured initials badges rather than stock portraits, so
  no real person is misrepresented.
- Icon graphics are original SVGs drawn for this project, listed in
  `images/credits.md` next to the photo credits.
