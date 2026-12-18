# bala4256t portfolio plan

## Source and boundaries
The user approved D:/code as the Windows equivalent of /project. Build in the existing, otherwise empty D:/code/portfolio root. Source projects remain read-only. No git commands, GitHub API calls or GitHub requests are used. The profile URL is a contact link only. Live-site pictures are captured from owner project deployments when a verified URL is available; GitHub requests are blocked during capture. Projects without a working public deployment use clearly labelled screenshots from isolated copies under tmp/local-previews; source folders remain untouched. Optimized WebP images and capture provenance are stored locally.

## Content discovery
Resume: C:/Users/Hinata/Downloads/bala_resume.pdf, parsed with pdfplumber, including embedded contact hyperlinks. Extracted summary, experience, education, skills, certifications, achievements and contact information. A copy is available for download. CGPA, phone and HSC details are omitted from the displayed profile and public content JSON at the owner's request; raw resume sections are not bundled. The original downloadable PDF is unchanged. The owner selected seven named websites for the summary count; scripts/profile-settings.json records the exact project IDs, excluding games, portfolios, templates and duplicate folders. Space Shooter is ranked first and TVK second in both modes.

Project scanning is bounded to three nested directory levels, skipping dependencies, caches, datasets and generated artifacts. inventory.json records README/manifests, dependencies, folder structure, screenshot paths and URLs mentioned; URLs are unverified and are not automatically treated as demos. projects.json classifies every candidate. Unclear ownership remains a TODO; third-party/template repositories and an existing portfolio are excluded from featured work. No existing code or branding is reused.

## Featured selection
- **Space Shooter** (Game): Decentralized Web3 game deployed on the Shardeum Testnet.
- **Ward Complaint Portal** (Web App): A Tamil-first ward complaint portal for Ariyappampalayam, with public complaint tracking and staff dashboards.
- **AlgoFlow** (Web App): An algorithm learning workspace that turns code into interactive flowcharts.
- **Forge in Fire** (Game): A browser forging prototype: shape steel, quench it, grind an edge, and save a recipe.
- **Frame in Goa** (Web App): Photo-frame and builder ID-card generator for HH Goa 2026.
- **Hostel Mess Attendance** (Web App): Meal attendance and food preferences with a live admin meal-plan summary.
- **Skeduler** (Web App): Automated timetable generation with constraint-based scheduling.
- **FECTRA Symposium** (Web App): Technical symposium registration with payments and automated e-ticket delivery.

Space Shooter is the top project and Ward Complaint Portal is second, explicitly selected by the owner. The TVK repository URL was supplied by the user and stored as a link without contacting GitHub. Other selections balance a resume-backed photo tool, constraint solver, Web3 game, visual learning app, procedural game and practical web applications. Space Shooter has resume evidence but no identified local folder. The owner confirmed that blockter-game-m8uv.vercel.app is Space Shooter's deployment, and the live page identifies itself as Space Shooter. Frame in Goa's live URL was also supplied by the owner. The supplied Hostel Mess Attendance URL returned HTTP 404, so it uses a local preview rather than an error-page picture or a broken live link. Forge in Fire and FECTRA have no public deployment and use local previews. AlgoFlow, Forge in Fire, Hostel Mess Attendance and FECTRA have local implementation evidence; exact contribution remains a visible TODO. Screenshot references hosted on GitHub are never fetched. Existing TVK administrative screenshots are not published. Cards and expanded details show actual captures recorded in scripts/project-images.json, with Live Site / Local Preview labels. Skeduler's working public URL was discovered in the local existing portfolio metadata.

## Original design
A Naruto-inspired theme using the owner's approved anime portrait and the SchemeColor Naruto Uzumaki palette. Charcoal hero and loader, off-white workstation and content sections, orange buttons, yellow highlights, charcoal trim and keys, with blue reserved for small accents. The procedural computer, interactive CRT, project cards and social preview share this palette. The mobile touch-scroll sequence and reduced-motion/WebGL fallbacks remain available.

## Milestones
1. Data extraction: reviewed JSON, inventory, original resume download and this plan.
2. In-memory file system and shell: normalized paths, history, completion, all requested commands, shared section/project state.
3. Safe Markdown renderer and monospace wrapping/pagination; use rendered text for the CRT and semantic HTML for normal mode.
4. Procedural Three.js computer: bevelled housing, curved screen CanvasTexture, CRT shader and animated keyboard. Updated against the owner's 2026-12-18 video reference: charcoal retro boot progress, automatic entry, fullscreen CRT close-up and a pinned scroll sequence that pulls back and rotates the machine before revealing the introduction. The cue can advance the sequence; scrolling upward reverses it. Reduced motion uses a static split layout; mobile and WebGL fallback retain the conventional page. Desktop wheel easing and section reveals preserve native keyboard/touch/terminal scrolling.
5. Semantic normal mode: complete shared content, project filters/details, sections, resume and contacts. Mobile now includes the 3D workstation with native touch-driven scrolling, portrait camera framing and a stacked intro. The 2D terminal remains available on every screen and as a WebGL fallback.
6. Reduced motion, focus handling, WebGL fallback, SEO, disposal, lint, formatting, unit tests and production build.

## Missing information / TODO
- Dates for education, internship and certification; current study status.
- Verified demo/source URLs and screenshots for projects without them.
- Confirm ownership and exact contributions for local projects not named on the resume.
- Resolve Crisesfication1 / S2.O / Solution variants before featuring.
- Locate Space Shooter, π-tracer, FellowSync and Blocksmiths source folders.
- Vercel deployment configuration, build-time canonical/Open Graph URLs, robots/sitemap generation, PNG social preview and hashed-asset caching are prepared. Set SITE_URL when a custom domain replaces the default Vercel production domain.
- Content synchronization re-scans local files and parses current PDF sections, skills, experience and education. The parsers follow this resume's format; review them if its structure changes. Resume-only project descriptions use reviewed mappings.

## All scanned candidates

- TVK — Web App
- 3I-Services — Web App
- AlgoFlow — Web App
- amsa — Other
- Balamurugan_T — Web App (excluded from featured work)
- claude-code — Other (excluded from featured work)
- Crisesfication1 — Web App
- eth — Web App (excluded from featured work)
- F2 — Web App
- ff — Game
- Final — Web App
- final 333 — Other
- FInal year project — Other
- GOA — Web App
- GOA-2 — Web App
- Hostel-Mess-Attendance — Web App
- ICT_backend — Other
- jarvis — Other
- JAVACSR — Other
- MAX V 5.O — Other
- newproj — Other
- pf — Other
- Review benchmark system — Other
- S2.O — Web App
- sentinel — Web App
- Skeduler_ — Web App
- Solution — Web App
- SpringFest — Web App
- Sympo — Web App
