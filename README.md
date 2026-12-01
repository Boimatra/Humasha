# HUMASHA GOODS WHOLESALERS LLC

A lightweight company profile website for Cloudflare Pages, with D1 for content and R2 for media.

## What is included

- Responsive public company profile website
- Sticky navigation, responsive mobile menu, scroll reveals, reduced-motion support, product cards, project section, client management area, gallery lightbox, and floating WhatsApp action
- `/admin` content workspace
- Cloudflare Pages Functions for public content, admin sign-in, first-time setup, content saving, logout, and R2 image uploads
- D1 schema and initial content
- Logo used from `public/Logo_final.png`

The supplied client names and additional PDF-only profile details were not present in the starter files, so the client area starts empty rather than using invented information. Add those entries from the admin workspace after deployment.

## Publish with Cloudflare

1. Create a new GitHub repository and upload this project. Do not upload `node_modules`.
2. In Cloudflare, open **Workers & Pages → Create application → Pages → Connect to Git** and choose the repository.
3. Use `npm run build` as the build command and `dist` as the output directory.
4. Leave the **Deploy command empty**. This is a Cloudflare Pages project; do not use `npx wrangler deploy` here. Cloudflare Pages automatically publishes the `dist` folder after the build. If you deploy manually from a terminal instead, use `npx wrangler pages deploy dist`.
5. Create a D1 database named `humasha-content`.
6. Create an R2 bucket named `humasha-media`.
7. In the Pages project settings, open **Functions → Bindings** and add the D1 database with the variable name `DB`. Add the R2 bucket with the variable name `MEDIA_BUCKET`.
8. Add a secret named `SESSION_SECRET` with a long random value. Add `MEDIA_PUBLIC_URL` only if the R2 bucket is exposed through your own media hostname.
9. Replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` in `wrangler.toml` with the database ID shown by Cloudflare.
10. Apply `schema.sql` to the D1 database using the D1 console's SQL editor. It creates the website tables and inserts the confirmed company details and initial product/project content.
11. Save the Pages settings and trigger a new deployment from the Cloudflare dashboard.
12. Open `/admin` on the deployed site and choose the first-time administrator setup link. Use a strong password of at least 12 characters.

## Managing the website

Open `/admin` and sign in. Use the left menu to manage company settings, product categories, projects, clients, and gallery entries. Press **Save changes** after editing. Public content is read from D1, and uploaded media is stored in R2 through the protected upload function.

The logo field accepts the path to the current logo. For production uploads, use the R2 upload function from the admin interface when that control is connected to your preferred Pages upload screen.

## Security notes

- Passwords are stored as PBKDF2-derived hashes, never as plain text.
- Admin sessions use an HttpOnly, Secure, SameSite cookie and server-side expiry.
- Every admin content and upload request is checked on the server.
- Uploads are limited to 5 MB and JPG, PNG, WebP, or SVG content types.
- API errors intentionally return short generic messages.
- The public website has no account registration or shopping functionality.

## Local preview

The public pages work immediately from the included initial content. The admin screen can be previewed at `/admin`; permanent saving and secure sign-in become active after the Cloudflare Pages Functions, D1 database, and R2 binding are configured.
