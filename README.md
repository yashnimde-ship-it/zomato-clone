# Zomato Landing Page Clone

A responsive recreation of the Zomato landing page, built with **plain HTML, CSS and JavaScript** and Supabase authentication. It's a front-end practice project: semantic layout, a modular CSS architecture, scroll animations, carousels and real sign-in.

> Built for learning only. Not affiliated with or endorsed by Zomato. All trademarks belong to their owners.

---

## Features

- **Hero section** with a background video and an animated title
- **Content sections:** "Better food for more people", the waiting/stats section, Zomato Gold, a brands carousel, a mobile app banner and an app download section
- **Scroll animations** and a sticky app bar
- **Fully responsive:** a separate responsive stylesheet for every section
- **Authentication** (`auth/login.html`) with Supabase:
  - Email and password sign-up and log-in
  - Google OAuth sign-in
  - Password reset email (the `auth/reset-password.html` page it links to is not built yet)
  - A `profiles` table protected by Row Level Security
- The navbar updates when you log in or out

## Tech stack

| Layer | Technology |
|---|---|
| Markup / styling | HTML5, CSS3 (custom properties, Flexbox, Grid, media queries) |
| Scripting | Vanilla JavaScript (ES6), no framework or build step |
| Auth / database | [Supabase](https://supabase.com) Auth + Postgres (`@supabase/supabase-js` v2 from a CDN) |
| Legacy backend | `backend/login.py`: a small Python `http.server` auth API kept for reference; the site itself uses Supabase |

---

## Getting started

No build step is needed. Serve the folder over HTTP: OAuth redirects don't work from `file://`.

```bash
git clone https://github.com/yashnimde-ship-it/zomato-clone.git
cd zomato-clone

# any static server works, for example:
python -m http.server 8080
```

Open http://localhost:8080. In VS Code you can use the **Live Server** extension instead.

### Set up authentication (optional)

The landing page works without this. Log-in needs your own Supabase project:

1. Create a project at [supabase.com](https://supabase.com).
2. In the **SQL Editor**, run [`auth/schema.sql`](auth/schema.sql) to create the `profiles` table and its RLS policies.
3. Copy your project URL and **publishable (anon)** key from *Project Settings → API* into [`auth/js/supabase.js`](auth/js/supabase.js).
4. To enable Google sign-in, open *Authentication → Providers → Google*, then add `http://localhost:8080/index.html` to the redirect URLs.

The publishable key is safe to ship to the browser because Row Level Security protects the data. Never put the `service_role` key in front-end code.

## Project structure

```
zomato-clone/
├── index.html                 Landing page
├── assets/
│   ├── css/                   One stylesheet per section + variables, utils, animations
│   │   └── responsive/        Breakpoint styles for each section
│   ├── js/                    One script per section (hero, brands carousel, gold, footer…)
│   ├── images/                Logos, food and app imagery
│   └── videos/hero.mp4        Hero background video
├── auth/
│   ├── login.html             Log-in / sign-up page
│   ├── css/login.css
│   ├── js/supabase.js         Supabase client config
│   ├── js/login.js            Email, Google OAuth and password-reset flows
│   └── schema.sql             profiles table + RLS policies
└── backend/login.py           Legacy local auth server (not used by the site)
```

CSS design tokens such as colours, spacing and fonts live in `assets/css/variables.css`. Change them there to restyle the whole site.

## Contributing

Pull requests are welcome. Keep the one-file-per-section pattern for both CSS and JS, and check your change at mobile, tablet and desktop widths.
