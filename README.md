# Lekshmi Auto Electrical Works

A bilingual React site for the workshop in Kanjiracode. The public pages open in English or Tamil. Customers can check hours, filter services, call the workshop, get directions or open a WhatsApp enquiry. Vehicle details and messages stay in the browser until the visitor opens WhatsApp. They are never written to the settings database.

[Website](https://lakshmi-auto-works.pages.dev/) · [Workshop admin](https://lakshmi-auto-works.pages.dev/admin)

## Publish on Cloudflare Pages

Keep the Git project root at the repository root. Use Node 22.13 or later, the build command `npm run build` and the output directory `dist`. The build bundles the Pages Function from `server/worker.js` into `dist/_worker.js` alongside its route configuration. Deploy from the connected GitHub project.

### Enable admin publishing once

1. In the [Cloudflare dashboard](https://dash.cloudflare.com/), create a D1 database for the workshop, for example `lakshmi-auto-works`. No SQL import is needed.
2. Open **Workers & Pages → lakshmi-auto-works → Settings → Bindings**. In Production, add a **D1 database** binding named `WORKSHOP_DB` and select the new database.
3. In **Settings → Variables and Secrets**, add an encrypted secret named `ADMIN_PASSWORD`. Use a unique password-manager-generated password with at least 16 characters. Keep it out of GitHub and public build variables.
4. Redeploy the production branch to apply both settings. Keep preview deployments separate from production data and secrets.
5. Open [admin](https://lakshmi-auto-works.pages.dev/admin), sign in, edit a field and choose **Save changes**. Check the public page in another browser. The first successful save creates the database table. Sign out on shared devices.

To change the admin password, replace the secret and redeploy. The database retains the site settings. [Cloudflare binding and secret instructions](https://developers.cloudflare.com/pages/functions/bindings/)

## Edit the website

- **Contact** controls the WhatsApp recipient, optional separate call number and quick enquiry in both languages. Indian numbers accept ten digits or the +91 prefix. A blank call number uses the WhatsApp number. The **Test WhatsApp link** opens a draft without sending it.
- **Workshop** controls the business name, introductory text, address, PIN and optional Google Maps URL. Leaving the link blank generates directions from the name and address. Remove a Tamil translation to use the corresponding English value.
- **Hours** uses local Indian time. Each day can be open for a time range, closed or subject to confirmation. Sunday defaults to confirmation.
- **Services** controls which of the six repairs appear in search filters, service cards and the enquiry form.

Only public settings belong in this editor. All writes require authentication on the server. Competing saves use revision checks. Refresh the site to load changes. The saved database entry takes precedence over the build defaults.

Before publishing is connected, the site uses [the defaults](src/defaults.json). The admin screen can export a replacement JSON file but cannot change the live site. An owner with GitHub write access can replace that file and deploy it. If the API is unreachable or JavaScript is disabled, visitors can see the pre-rendered defaults. Keep those details current, especially when changing the workshop number.

## Local development

Install Node.js 22.13 or newer. Create a local, ignored `.dev.vars` file containing `ADMIN_PASSWORD=` followed by a local test password of at least 16 characters. Use a different password for production.

```sh
npm ci
npm test
npm run dev
```

Open [the local site](http://127.0.0.1:4173/) or [the local editor](http://127.0.0.1:4173/admin). The preview writes only to `.local/workshop.sqlite`. Run `npm run build` again after changing source files. Use `npm run preview` to serve an existing build.

To exercise the actual Pages Function with a local D1 instance, use `npx wrangler pages dev dist --d1 WORKSHOP_DB` after building. Never commit local environment files or SQLite files.

## How it loads

The build renders React to HTML for Home, Services, Workshop and Contact. React then handles navigation without downloading a new document. The admin panel has a separate entry point. The homepage uses a responsive WebP photo, defers off-screen imagery and only loads other slides on request. Local Latin WOFF2 fonts come from Fontsource with their licenses in the build. The vehicle component photos are AI-generated illustrations. After updating originals in `assets/images`, run `npm install --no-save --package-lock=false sharp@0.35.6` and `node scripts/photos.mjs` locally. Commit the responsive WebP files in `assets/optimized`. Publishing needs no image processing library.
