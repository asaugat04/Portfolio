# Portfolio

Public site and private dashboard. Next.js 16, Prisma on Neon, Cloudinary, better-auth, three.js.

## Run it

```bash
npm run dev
```

Open http://localhost:3000. The dashboard is at `/admin`.

On a new machine, do this once first: copy `.env.example` to `.env.local` and fill it in, then

```bash
npm install && npm run db:deploy && npm run db:seed
```

The seed only fills an empty database. Running it again changes nothing.

## Where things are

| Folder | Holds |
|---|---|
| `config/` | Every constant: routes, limits, security headers, cache tags, environment |
| `lib/` | Logic: content queries, dashboard rules, sign in, uploads, blog, SEO |
| `components/` | `site`, `admin`, `journey` (the 3D mountain), `key` (the 3D key), `ui` |
| `app/` | Routes only |
| `prisma/` | Schema, migrations, seed |

**Colours** are the variables at the top of `app/globals.css`.

**To add a field to the dashboard**, add the column in `prisma/schema.prisma`, run `npm run db:migrate -- --name what_changed` and `npm run db:generate`, then add one line to `lib/admin/resources.ts`. The form, its validation and the save follow from that line.

**To add a dashboard action**, wrap it in `adminAction`. It checks the session.

## Checks

```bash
npm run lint
npm run typecheck
```

## Before going live

1. Change the dashboard password under Account.
2. Make new Neon, Cloudinary and Resend keys and put them in the host's settings.
3. Make a new `BETTER_AUTH_SECRET` with `openssl rand -base64 32`.
4. Set `NEXT_PUBLIC_SITE_URL` to the real address. Share images, the sitemap and sign in depend on it.
5. Host it on Vercel, or behind a proxy that overwrites `x-real-ip` and `x-forwarded-for`. The sign in and contact limits count by visitor address. On your own server, run `npm run build` before a restart, or pages can show content from the last build until they refresh.
6. Submit `/sitemap.xml` in Google Search Console.

## Blog

Posts are written under Blog in the dashboard and stored in the database as HTML. `lib/blog/html.ts` cleans that HTML every time it is shown. Saving a post updates the site at once.

The editor takes Markdown: type it, paste it, or import a `.md` file. A post keeps its old addresses after a rename, and each one redirects to the current page. Feed readers use `/rss.xml`.
