# Pro Agent VA — version 3

One-page site for Pro Agent VA. Separate from the live site and from `proagentva-site-design6`. It carries `noindex` until launch.

```bash
npm install
npm run dev
npm run build
```

- `src/content/site.js` — clients, quotes, team and the "off your plate" list. Only facts Saif has confirmed go here.
- `src/content/faq.js` — questions
- `src/sections/` — one file per section, in page order in `src/App.jsx`
- `src/ui/House.jsx` — the house shape from the logo, used for every bullet, chart and marker
- `src/lib/lead.jsx` — remembers what the visitor picked and sends it with the audit form
- `public/apps/` — real screens of Get ARV and CRM Pro, taken with sample data

Every push to `main` updates the preview: https://proagentva-site-v3.vercel.app

The earlier ringing-house opening is kept on the `ringing-house` branch.
