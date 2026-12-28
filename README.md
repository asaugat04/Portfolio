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
| `lib/` | Logic: content queries, dashboard rules, sign in, uploads, blog feed, SEO |
| `components/` | `site`, `admin`, `device` (the 3D object), `ui` |
| `app/` | Routes only |
| `prisma/` | Schema, migrations, seed |

**Colours** are the variables at the top of `app/globals.css`.

**To add a field to the dashboard**, add the column in `prisma/schema.prisma`, run `npm run db:migrate -- --name what_changed` and `npm run db:generate`, then add one line to `lib/admin/resources.ts`. The form, its validation and the save follow from that line.

**To add a dashboard action**, wrap it in `adminAction`. It checks the session. The security tests find new actions by themselves and fail if one is not guarded.

## Checks

```bash
npm run lint
npm run typecheck
npm test                # blog cleaning, form rules, beat machine
npm run verify          # contact form limit, every reachable state
npm run test:security   # builds, starts and attacks the real app on port 54850
```

`test:security` uses the database in `.env.local` and removes the rows it adds. While it runs, a test project is public for a few seconds. Once the site is live, point `DATABASE_URL` at a separate Neon branch first. It never sends email. It leaves a build made for port 54850, so run `npm run build` again before `npm start`.

## Before going live

1. Change the dashboard password under Account.
2. Make new Neon, Cloudinary and Resend keys and put them in the host's settings.
3. Make a new `BETTER_AUTH_SECRET` with `openssl rand -base64 32`.
4. Set `NEXT_PUBLIC_SITE_URL` to the real address. Share images, the sitemap and sign in depend on it.
5. Host it on Vercel, or behind a proxy that overwrites `x-real-ip` and `x-forwarded-for`. The sign in and contact limits count by visitor address. On your own server, run `npm run build` before a restart, or pages can show content from the last build until they refresh.
6. Check every project's live address. `onlinenotesnepal.com` does not exist in public DNS, so its button leads nowhere.
7. Upload an up to date resume in the dashboard under Resume file.
8. Submit `/sitemap.xml` in Google Search Console.

## Blog

Create a blog on Hashnode, then enter its address (like `name.hashnode.dev`) under Contact details. Posts come from the blog's RSS feed and refresh every hour, or at once with "Check for new posts". Their canonical address stays on Hashnode, so search engines do not see a copy.
