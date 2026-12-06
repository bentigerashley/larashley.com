# Lara Ashley Ceramics

A static Next.js portfolio with a Cloudflare Pages Function for contact emails through Resend. Content and gallery images live in this GitHub repository; changes go live when Cloudflare Pages rebuilds the site. There is no admin page, login, database, or upload service.

## Local setup

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`.

`npm run dev` previews the pages, but does not run the email function. To test the complete contact form, copy `.dev.vars.example` to `.dev.vars`, fill in your Resend settings, then run `npm run dev:cloudflare` and open `http://localhost:3000/contact`. Stop any existing development server first. This builds the site and serves it with Cloudflare's local runtime; rebuild after editing. Submissions with real credentials send real emails.

## Cloudflare Pages

Connect this GitHub repository to your Cloudflare Pages project with these settings:

| Setting | Value |
| --- | --- |
| Framework preset | Next.js (Static HTML Export) |
| Production branch | Your repository's main branch |
| Build command | `npm run build` |
| Build output directory | `out` |
| Root directory | Repository root |

Attach `larashley.com` under the Pages project's **Custom domains**. Push changes to the production branch to trigger a rebuild and deployment.

Deploy through Git integration so Cloudflare includes the root `functions` directory as well as the static `out` files. A dashboard upload of `out` alone does not include the email function. Alternatively, deploy from this repository with `npx wrangler pages deploy out --project-name YOUR_PAGES_PROJECT` after building. The former `admin.larashley.com` hostname is no longer needed.

See [Cloudflare's static Next.js deployment guide](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/).

## Contact form and Resend

1. In Resend, add and verify a sending domain such as `larashley.com` using the DNS records Resend supplies. Create an API key with permission to send email.
2. In your Cloudflare Pages project's **Settings → Variables and Secrets**, add these runtime values for production (and separately for preview deployments if needed):

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` | Your Resend API key, stored as a secret |
   | `CONTACT_FROM_EMAIL` | `Lara Ashley Ceramics <contact@larashley.com>`, using your verified domain |
   | `CONTACT_TO_EMAIL` | `lara.ashley@gmail.com`, or the inbox that should receive enquiries |

3. Redeploy, then test the contact form on your Pages URL or custom domain.

The visitor's address is used as Reply-To, so replying to an enquiry goes to them. The sender and recipient come only from the server settings. Never prefix the API key with `NEXT_PUBLIC_`, commit `.dev.vars`, or put credentials in the form. No Resend SDK is needed; `functions/api/contact.ts` calls the API directly.

The endpoint validates fields, limits request size, checks the request origin, and includes a hidden honeypot to filter basic bots. It has no rate limiter or CAPTCHA; add Cloudflare Turnstile if automated spam becomes a problem.

See [Resend's email API](https://resend.com/docs/api-reference/emails/send-email) and [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/get-started/).

## Updating content through GitHub

- Edit page copy in `app/page.tsx`, `app/about/page.tsx`, or `app/contact/page.tsx`.
- Edit gallery entries in `lib/starter-gallery.ts`. Entries in `functional` appear in Functional Ware and `/ceramics`; entries in `art` appear in Art Pieces. Array order determines display order.
- To add a photo, add the image file to the repository, import it in `lib/starter-gallery.ts`, and add an entry using this pattern (with a unique `id` and descriptive `alt` text):

```ts
import newVase from "../new-vase.jpg";

// Add inside the appropriate gallery array:
{
  id: "new-vase",
  url: newVase.src,
  width: newVase.width,
  height: newVase.height,
  alt: "Handmade ceramic vase with a blue glaze",
},
```

Next.js reads imported image dimensions at build time. Images are served as static files, so resize large photographs before committing them. Remove an entry from its array to remove it from the gallery.

Commit the changes to GitHub. With Git integration enabled, Cloudflare Pages builds and publishes them automatically.

## Checks

```sh
npm test
npm run build
npm run typecheck
```

The `ws` dependency override patches Wrangler's local preview dependency; remove it when Wrangler includes `ws` 8.23.0 or newer itself.

The build exports every page and its assets to `out`, including `404.html`. To preview only the built pages locally (without email sending):

```sh
python3 -m http.server 3000 --directory out
```
