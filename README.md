# Stillwater: A Day

The portfolio of Fazle Rabbi Fahad. Scrolling the page moves through a single day, from morning mist to dusk, over a slow WebGL water field.

React 18, Vite, TypeScript, three.js (react-three-fiber), GSAP, Lenis and Tailwind v4.

```bash
npm install
npm run dev        # http://localhost:3001
npm run build      # type-check, then production build into dist/
npm run preview    # serve dist/ on http://localhost:3001
```

## Editing content

All of the words on the site live in **`src/content.ts`**: name, roles, links, section copy, experience, projects, skills and the "Now" list. You never need to touch a component to change text.

- **`site`**: the title, description and `url` used for SEO, the sitemap and social cards. Set `url` to the real domain before you deploy.
- **`person` and `links`**: name, email and social profiles. The GitHub and LinkedIn URLs are placeholders, so replace them.
- **`sections`**: the headings and small labels for each section.
- **`experience`, `education`, `skills`, `now`**: these show up in the order you list them.

The page title, meta tags, Open Graph tags, Person JSON-LD, `sitemap.xml` and `robots.txt` are all generated from `content.ts` at build time (see `seoFromContent` in `vite.config.ts`).

> Projects 2–5 are marked `// CONFIRM: edit or remove before publishing`. Read them over, and correct or delete them before going live.

## Adding a project

1. Add an object to the `projects` array in `src/content.ts`. The `Project` type at the top of the file lists every field. `slug` becomes the URL (`/work/<slug>`), and the order of the array is the order on the page and in the "Next project" links.
2. Add its images to `public/images/projects/<slug>/` (see below).
3. Fill in `caseStudy` with the four short lists of paragraphs: `problem`, `approach`, `role` and `outcome`.

The sitemap picks up the new page on its own.

## Replacing images

Each project uses three images, referenced by path in `content.ts`:

| File | Used for | Suggested size |
| --- | --- | --- |
| `cover.webp` | Work panel and case-study header | 1600×1000 |
| `detail-1.webp`, `detail-2.webp` | Case-study figures (`gallery`) | 1600×1000 |

To use your own screenshots, drop files with the same names into the project's folder, or point `src` at new files. Then update the `alt` text and, if you like, the `caption`. WebP or AVIF keeps the page fast. Keep a 16:10 ratio, since the panels and figures crop to that shape.

The current images are generated abstract placeholders. To recreate them, run:

```bash
npm run assets
```

This rebuilds the project images (`scripts/generate-images.mjs`, which has one palette and motif per slug, so add one there for a new project), along with `public/og.jpg`, `apple-touch-icon.png` and `resume.pdf` from `content.ts`. That last part needs Edge or Chrome installed.

## Motion modes

Motion follows one policy, defined in **`src/motion.ts`**:

```ts
export const MOTION_MODE: MotionMode = 'soften';
```

| Mode | Behaviour |
| --- | --- |
| `full` | Everything moves for everyone, even if their OS asks for reduced motion. |
| `soften` (default) | Visitors who ask for reduced motion keep the fades and a slower colour shift, but lose travel: smooth scrolling, parallax, the horizontal work rail, image-expand transitions, drifting skills and ripples. Everyone else gets everything. |
| `strict` | No animation for anyone. Content appears in place and the background is drawn once. |

To try a mode without editing code, add `?motion=full`, `?motion=soften` or `?motion=strict` to any URL.

Components read the policy through the `useMotionMode()` hook, never through `matchMedia` directly.

## Deploying to Vercel

1. Push the project to a GitHub repository.
2. On [vercel.com](https://vercel.com), choose **Add New → Project** and import the repository. Vercel detects Vite, so the defaults are right (build command `npm run build`, output folder `dist`).
3. Deploy. `vercel.json` already handles the SPA routes (so `/work/<slug>` loads on refresh) and sets long cache headers for fonts and images.

### Custom domain

1. In the Vercel project, open **Settings → Domains** and add your domain, for example `fahad.dev`.
2. At your domain registrar, add the DNS records Vercel shows you. That's usually an `A` record for the bare domain, pointing at `76.76.21.21`, and a `CNAME` for `www`, pointing at `cname.vercel-dns.com`.
3. Set `site.url` in `src/content.ts` to the new domain and redeploy, so the canonical URL, sitemap and social cards point to it.
4. Optionally, run `npm run assets` again so the résumé and OG image show the new address.

## Where things live

```
src/content.ts      all copy and data
src/motion.ts       motion policy and useMotionMode()
src/styles.css      colour tokens (Morning / Dusk), type, CSS fallback field
src/sections/       the home page sections
src/pages/          Home, CaseStudy, NotFound
src/gl/             WebGL background and project-image shaders
src/lib/            scroll (Lenis + ScrollTrigger), reveals, route transitions, theme
scripts/            placeholder image, OG and résumé generators
```
