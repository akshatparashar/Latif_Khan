<p align="center">
  <img src="docs/banner.svg" alt="Latif Khan: dholak, khartal and folk voice of Hamira" width="100%">
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-f2a900?style=flat-square&labelColor=0e0a08">
  <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-f2a900?style=flat-square&labelColor=0e0a08">
  <img alt="GSAP" src="https://img.shields.io/badge/GSAP-Lenis-f2a900?style=flat-square&labelColor=0e0a08">
  <img alt="Vercel" src="https://img.shields.io/badge/Deploy-Vercel-f2a900?style=flat-square&labelColor=0e0a08&logo=vercel&logoColor=f3ede4">
  <img alt="Mobile first" src="https://img.shields.io/badge/Mobile-first-f2a900?style=flat-square&labelColor=0e0a08">
</p>

<p align="center"><b>A one-page site for Latif Khan, Manganiyar dholak player and singer from Hamira, Jaisalmer,<br>with a private manager panel for his performances. One repo, one Vercel deployment.</b></p>

---

## 🥁 The idea

The page is one continuous evening. There are no section blocks: the colour slowly turns as you move
through his story (night stage → wine → ember → Hamira sand → safa saffron → khejri green) and a warm
light drifts after the pointer.

- **Preloader.** Two real photographs taken a moment apart, the hand above the drum head and then on it,
  rendered as a pixel field. The strike sends a shockwave that clears the screen and opens the site.
- **Photographs** sit in jharokha arches and soft frames, never tinted, layered at different depths.
- **Sound lives in one place only:** the Music chapter.
- **Phone first.** Every chapter is designed for a phone screen, then widened.
- **No "Book now" buttons.** Enquiries go through his manager, Yakub Khan, in the footer.

## 🗺️ How it is deployed

<p align="center"><img src="docs/flow.svg" alt="Static site and /admin served from dist, /api as Vercel Functions, events in Upstash Redis" width="100%"></p>

The website **and** the manager panel ship together in a single Vercel project:

| Path | What serves it |
| --- | --- |
| `/` and every page route | Static build from `dist/` (React SPA, rewritten to `index.html`) |
| `/admin` | Same SPA, lazy-loaded manager panel (`noindex`) |
| `/api/events` | Vercel Function: public list (GET), manager save (PUT) |
| `/api/auth` | Vercel Function: sign in / session check / sign out |
| `/media/*`, `/assets/*` | Static files with long cache headers |

## ⚡ Run locally

```bash
npm install
cp .env.example .env.local      # optional; password defaults to test@123
npm run dev                     # http://localhost:3000   ·   /admin
```

`npm run dev` serves the site **and** the `/api` functions through Vite, so there is nothing else to start.
Without Redis credentials the events are stored in `.data/db.json`.

| Tip | |
| --- | --- |
| Skip the preloader | `http://localhost:3000/?nointro` |
| Production build | `npm run build && npm run preview` |

## 🚀 Deploy on Vercel

**Now (preview / review):** import the repo at [vercel.com/new](https://vercel.com/new) and deploy. No
environment variables are needed. Vite is detected and `vercel.json` sets the rest.

- The website works fully.
- `/admin` signs in with the temporary password **`test@123`**.
- Saving events needs Redis, so until it is connected the panel shows
  *"Storage is not configured"* and the events chapter stays empty.

**At handover (on the client's Vercel account):**

1. **Storage → Marketplace → Upstash Redis**, create a database and connect it to the project.
   This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.
2. **Settings → Environment Variables:**

   | Name | Notes |
   | --- | --- |
   | `ADMIN_PASSWORD` | The manager's real password. Replaces `test@123` |
   | `SESSION_SECRET` | Long random string that signs the login cookie |
   | `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Added by the Upstash integration |

3. **Redeploy**, then send the manager `https://<your-domain>/admin`.

## 🎛️ Manager panel

`/admin` (also linked as **Manager sign-in** in the footer). Yakub ji signs in with `ADMIN_PASSWORD` and
adds performances as **Upcoming**, **Ongoing** or **Done**. They appear at once in the
*Where he plays next* chapter. Hidden entries stay in the panel but not on the site.
The session is an HttpOnly, signed cookie that lasts a week.

## 📁 Project map

```
src/components/      Preloader, Nav, Logo, Hero, Story, Music, Instruments, Roots, Hamira,
                     Stage, Journey, Events, Contact (+ footer)
src/lib/pixels.ts    preloader pixel field: photo → cells, ripples, the clearing shockwave
src/lib/motion.ts    scroll, reveals, parallax and the page-colour themes
src/lib/audio.ts     live recording + synthesised dholak strokes (Music chapter only)
src/data/content.ts  every word about Latif. Edit text here
src/pages/Admin.tsx  manager panel  →  /admin
api/                 Vercel Functions: events, auth  (api/_lib = shared, not routes)
public/media/        photographs (WebP), the stage film and the live dholak recording
docs/                README artwork (not deployed)
latif/               client's raw material (not committed, not deployed)
```

## ✍️ Swap before launch

- **Logo:** `src/components/Logo.tsx` and `public/favicon.svg` hold a proposed mark (his dholak side-on,
  the rope lacing as one zigzag). Replace both if Latif has his own logo.
- `public/media/dholak-live.mp4` is a phone recording from the client's videos (used as audio only).
  A studio dholak recording at the same path will make the Music chapter sing.
- The kamaicha photograph in Roots is from Wikimedia Commons ("Kamaicha, Arna Jharna Museum" by
  Neek-Theri, CC BY-SA 4.0), credited in the footer. A photo of Sakar Khan's own kamaicha would be better.

<p align="center"><sub>Made for Latif Khan · Hamira, Jaisalmer</sub></p>
