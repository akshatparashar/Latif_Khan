# Latif Khan · Dholak and voice of Hamira

One-page site for Latif Khan, Manganiyar dholak player and singer from Hamira, Jaisalmer, plus a
private manager panel for his performances. React + TypeScript (Vite), GSAP + Lenis, Vercel functions.

**Idea:** one continuous evening. The page has no section blocks: its colour slowly turns as you move
through his story (night stage, wine, ember, Hamira sand, safa saffron, khejri green) and a warm light
drifts after the pointer. Photographs sit in jharokha arches and soft frames, never tinted, layered at
different depths. The pixel lives only in the preloader: two real photographs taken a moment apart,
the hand above the drum head and then on it; the strike sends a shockwave that clears the screen.
Sound lives in one place only: the Music chapter.

```
src/components/   Preloader, Nav, Logo, Hero, Story, Music, Instruments, Roots, Hamira,
                  Stage, Journey, Events, Contact (+ Footer)
src/lib/pixels.ts the preloader's pixel field: photo → cells, ripples, the clearing shockwave
src/lib/motion.ts scroll, reveals, parallax and the page-colour themes
src/lib/audio.ts  live recording + synthesised dholak strokes (Music chapter only)
src/data/content.ts   every word about Latif. Edit text here
src/pages/Admin.tsx   manager panel  →  /admin
api/                  Vercel functions: events, auth
public/media/         photographs (WebP), the stage film and the live dholak recording
latif/                client's raw material (not deployed)
```

## Run locally
```bash
npm install
# PowerShell:  $env:ADMIN_PASSWORD="test123"; npm run dev
ADMIN_PASSWORD=test123 npm run dev        # http://localhost:3000  ·  /admin
```
`?nointro` skips the preloader. Local data lives in `.data/db.json`.

## Manager panel
`/admin` (also linked as "Manager sign-in" in the footer). Yakub ji signs in with `ADMIN_PASSWORD` and
adds performances as **Upcoming**, **Ongoing** or **Done**. They appear at once in the
"Where he plays next" chapter. Hidden entries stay in the panel but not on the site.

## Deploy on Vercel
1. Import the project (Vite is detected).
2. Storage → add **Upstash Redis** and connect it.
3. Environment variables: `ADMIN_PASSWORD` (and optionally `SESSION_SECRET`).
4. Deploy and give the manager `https://<domain>/admin`.

## Swap before launch
- **Logo:** `src/components/Logo.tsx` and `public/favicon.svg` hold a proposed mark (his dholak side-on,
  the rope lacing as one zigzag). Replace both if Latif has his own logo.
- `public/media/dholak-live.mp4` is a phone recording from the client's videos (used as audio only).
  A studio dholak recording at the same path will make the Music chapter sing.
- The kamaicha photograph in Roots is from Wikimedia Commons ("Kamaicha, Arna Jharna Museum" by
  Neek-Theri, CC BY-SA 4.0), credited in the footer. A photo of Sakar Khan's own kamaicha would be better.
