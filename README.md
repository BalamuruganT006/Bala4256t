# bala4256t · Balamurugan T.

An original developer portfolio with an interactive, procedurally modelled retro workstation and a conventional accessible page. Built with strict TypeScript, Vite and plain Three.js. Both interfaces share local JSON content and project/section selection.

The owner-approved Naruto-inspired anime avatar appears on the CRT and in About. `src/theme.css` applies the [Naruto Uzumaki palette](https://www.schemecolor.com/naruto-uzumaki-naruto.php): charcoal `#363641`, orange `#F66C2D`, yellow `#E7E419`, off-white `#F0EBDF`, blue `#4691CC`, and deep blue `#082C8C`. The selected arrangement uses a charcoal hero and loader, an off-white workstation and content sections, orange buttons, and yellow highlights. The 3D model, terminal and social preview use the same palette.

## Run

Requires Node.js 22 and npm. Vercel uses the Node.js version declared in `package.json`.

```powershell
npm install --registry=https://registry.npmjs.org
npm run dev
```

Open the local address Vite prints (normally http://127.0.0.1:5173).

```powershell
npm run build
npm run preview
npm run test
npm run lint
npm run format
```

## Deploy to Vercel

The root folder is the deployment root. `vercel.json` selects Vite, runs `npm ci` and `npm run build`, and serves `dist`. There is no backend or required secret. Content maintenance scripts and local project folders are not needed during a deployment.

```powershell
npm run lint
npm test
npm run build
vercel login
vercel --prod
```

Alternatively, import the repository in Vercel with the project root set to this folder. The checked-in configuration supplies the build settings. `.vercelignore` excludes temporary captures, dependencies, local scripts and scan inventory from CLI uploads. `.vercel/` and environment files are ignored by Git.

Production builds use `VERCEL_PROJECT_PRODUCTION_URL` for the canonical URL, Open Graph URL and sitemap. Set `SITE_URL` in Vercel to the full HTTPS URL when using a custom primary domain. The social preview is `public/og.png`. Preview builds include `noindex` metadata and disallow crawling; local builds omit the canonical URL until a production domain is supplied. Only hashed `/assets/` files receive immutable year-long caching.

## Content

This workspace uses `D:/code` as the user-approved equivalent of `/project`, with the portfolio built in `D:/code/portfolio` itself. Existing projects are read-only and untouched. No git commands or GitHub API/network calls are part of the scanner. GitHub URLs are ordinary visitor-activated links; no assets are fetched from GitHub.

Read [PLAN.md](PLAN.md) for the inventory, selection rationale, milestones and missing information. Space Shooter is the top project at the owner's request. TVK follows in second place. Its repository link was provided by the owner; its live URL comes from local documentation.

To refresh content, install Python 3.10+ and `pdfplumber`:

```powershell
python -m pip install pdfplumber
npm run sync:content
```

Defaults: source folder is the portfolio's parent; resume is `C:/Users/Hinata/Downloads/bala_resume.pdf`. Override them when needed:

```powershell
$env:PORTFOLIO_SOURCE = 'D:/code'
$env:PORTFOLIO_RESUME = 'C:/Users/Hinata/Downloads/bala_resume.pdf'
npm run sync:content
```

The scanner reads README files, manifests and folder structure up to three nested directory levels. It skips dependencies, dot-directories, caches, datasets and generated artifacts. It records provenance, dependencies, local screenshot paths and URLs mentioned in `src/data/inventory.json`. It never treats every mentioned URL as a demo. Reviewed facts and featuring decisions live in `scripts/content-curation.json`; editing this file survives the next scan. Missing information is explicitly marked TODO. Existing source screenshots are not automatically published. Actual live-site captures are stored as optimized local WebP images in `public/images/projects`; `scripts/project-images.json` records each URL, capture date and dimensions. Cards and expanded details share these images. Projects without a verified capture retain an illustration labelled TODO. GitHub requests are blocked during capture, and content sync itself makes no network calls.

To import newly reviewed browser captures, place viewport PNGs named by project ID and a `captures.json` list (`id`, `sourceUrl`, `capturedAt`, `kind`) in `tmp/site-captures`, then run `python scripts/import_screenshots.py` followed by `npm run sync:content`. Set `kind` to `live` for public deployments or `local` for isolated local previews. This merges captures into the persistent image manifest and optimizes them with Pillow. Screenshots must show the actual project. Local previews are labelled in cards, image alternatives and expanded details, and never become public demo links. Original source folders remain read-only; local preview copies and their dependencies stay under `tmp/local-previews`.

The owner confirmed that `https://blockter-game-m8uv.vercel.app/` is Space Shooter's deployment; the current live page identifies itself as Space Shooter. Frame in Goa uses the owner-supplied `https://frame-in-goa-nine.vercel.app/`. The supplied Hostel Mess URL (`https://hostel-mess-attendance.vercel.app/`) returned HTTP 404 during capture; the portfolio uses a local screenshot and does not advertise that broken link. Forge in Fire and FECTRA are local previews because they are not deployed.

The PDF parser extracts contact hyperlinks, skills, experience and education into `resume.json`, renders a review image in `tmp/pdfs`, and copies the original PDF to `public/resume`. CGPA, phone and HSC details are omitted from the public profile data and both browsing modes. Raw PDF section text is not bundled. The original downloadable PDF is unchanged. `scripts/profile-settings.json` records the seven owner-selected websites used for the “Built 7 websites” summary count, plus hidden qualifications. Space Shooter is first and TVK second. Resume-only project descriptions use reviewed mappings. The structured parsers follow this resume's heading/line format; review `scripts/sync_content.py` if the format changes. Unsupported formats produce TODOs. No private environment files or keys are scanned.

## Interaction

- Click the computer screen or the focus button to type. The DOM input supports mobile keyboards and assistive technology; the CRT mirrors the same session.
- `help`, `ls`, `cd`, `cat`, `pwd`, `clear`, `open <project>`, `about`, `projects`, `skills`, `experience`, `education`, `contact`, `resume`, `theme green|amber|white`, `gui`, `sudo`.
- Up/down recalls command history. Tab completes commands, paths, project IDs and themes. If there is no completion, Tab retains normal focus navigation. Escape releases the input; PageUp/PageDown or the page buttons navigate output.
- `open space-shooter` shows the same details as the first project card. Commands select the matching conventional section; page navigation and project cards update the terminal. The `gui` command switches modes and takes you to the selected section.
- Boot text types when the workstation starts. Reduced motion skips it, camera animation, parallax and flicker.
- A charcoal retro **Booting…** screen tracks actual startup milestones: engine download, portrait loading, model construction, asynchronous shader compilation, CRT texture upload and the first rendered 3D frame. It finishes the progress-bar transition after rendering is ready, rather than exiting after a fixed timer. Naruto runs above the original dashed bar throughout loading; Enter and skip controls remain available. The restored 2.6-second startup orbit/dolly settles on the CRT before handing control to scrolling. Section URL refreshes also show the loader; reduced motion uses a static version. Artwork decoding has bounded timeouts, and WebGL failures switch to the 2D interface.
- The large welcome portrait returns when scrolling back to the hero. During commands and section output, a smaller portrait remains in the CRT header without covering the text.
- The loader has an owner-requested minimum display time of five seconds. It stays longer if 3D rendering is still preparing; the explicit Skip intro action remains available. Naruto-inspired motivational lines rotate while it is visible.
- The workstation stays pinned while scrolling on desktop and mobile. Scrolling pulls the camera back from the glass, arcs around the complete machine and reveals the introduction. Scrolling upward reverses the sequence. The scroll cue also advances to the full workstation view.
- Desktop wheel scrolling uses a small, refresh-rate-independent easing loop; keyboard, touch, zoom gestures and scrolling inside the terminal retain native handling. Reduced motion uses a static workstation beside the introduction without the pinned sequence.
- Narrow screens use a centered camera, a stacked introduction, a pixel ratio capped at 1.5 and smaller shadow maps. Native touch scrolling drives the 3D sequence. Reduced motion shows a static workstation; WebGL failure retains the 2D interface. The intro skip action and the terminal gui command offer normal browsing.

## Implementation

- `src/core`: in-memory read-only VFS, command parser/history/completion, safe Markdown parser/DOM renderer, Unicode-aware monospace wrapping and pagination.
- `src/terminal.ts`: accessible command form and paginated DOM output, synchronized CanvasTexture source.
- `src/scene.ts`: lazy-loaded Three.js scene, procedural bevelled cabinet, curved CRT geometry, scanline/glow/vignette/flicker shader, camera easing, parallax, raycast focus and keyboard depression. DPR is capped at 2. Switching to normal mode tears down geometry, materials, textures, animation, observer and renderer resources.
- `src/main.ts`: shared state, semantic sections, category filters, project details, JSON-LD Person data and mobile fallback.
- `src/motion.ts`: startup readiness, accessible skip/start handling, scroll easing, section reveals and motion-preference cleanup. `vitest.config.ts` limits tests to the portfolio's own source, excluding temporary project preview copies.
- Unit tests cover the VFS, shell, Markdown safety and text layout.

## Remaining content TODOs

- Add education, internship, contribution and certification dates; confirm current education status.
- Add verified screenshots, demo URLs and source links where marked; confirm ownership/contributions for projects not listed on the resume.
- Locate the local source folders for Space Shooter, π-tracer, FellowSync and Blocksmiths.
- Confirm which Crisesfication variant should represent that project.
- Set `SITE_URL` in Vercel if a custom domain replaces the default production domain; canonical, Open Graph and sitemap URLs are generated during the build.

No code, text, branding or assets from edh.dev are included. The bala4256t model and interface were authored for this project.
