import './style.css';
import './theme.css';
import { featured, projects, projectMarkdown, resume, sectionMarkdown } from './content';
import { renderMarkdown } from './core/markdown';
import { Terminal } from './terminal';
import { ExperienceMotion } from './motion';
import { PortfolioInteractions } from './interactions';
import type { Effect } from './core/shell';

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
<a class="skip-link" href="#content">Skip to content</a>
<header class="site-header"><a href="#" class="wordmark" aria-label="Balamurugan T. home">bt<span class="wordmark-dot">.</span><span class="wordmark-label">BALAMURUGAN T.<small>SHINOBI WORKSTATION</small></span></a><nav aria-label="Main navigation"><a href="#projects" data-section="projects">Work <span>01</span></a><a href="#about" data-section="about">About <span>02</span></a><a href="#contact" data-section="contact">Contact <span>03</span></a></nav></header>
<main>
<section class="hero" aria-labelledby="hero-title"><div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span> TRAIN. BUILD. KEEP GOING.</p><h1 id="hero-title">Curiosity, <br>meet <span>code.</span></h1><p class="intro">I'm Balamurugan T. <br>A computer science undergraduate <br>building for the web and beyond.</p><div class="hero-actions"><a class="button primary" href="#projects" data-section="projects">Explore my work <span aria-hidden="true">↘</span></a><a class="text-link" href="${resume.downloadUrl}" download>Resume <span aria-hidden="true">↓</span></a></div><p class="hero-note"><span aria-hidden="true">↳</span> A little ninja spirit. A lot to build.</p></div>
<div class="workstation"><div class="machine-topline"><span>EXHIBIT 001 / bala4256t</span><span>INTERACTIVE · 3D</span></div><div id="scene" role="img" aria-label="Off-white and charcoal bala4256t workstation displaying an anime portrait and interactive terminal"><div class="scene-loading">INITIALIZING WORKSTATION<span>Local content. No floppy required.</span></div></div><div class="machine-caption"><button id="focus-terminal"><span class="status-dot"></span> Click the screen or press here to type</button><span class="caption-stamp">64K<br>OF CURIOSITY</span></div></div></section>
<div class="system-strip"><span><span class="status-dot"></span> SYSTEM READY</span><span>WEB APPS / GAMES / EXPERIMENTS</span><a href="#projects" data-section="projects">SCROLL TO EXPLORE ↓</a></div>
<section class="console-section" aria-labelledby="console-title"><div class="console-intro"><p class="eyebrow">TAKE THE SCENIC ROUTE</p><h2 id="console-title">Make yourself <br>at <span>~ /</span></h2><p>A tiny terminal for a personal corner of the internet. Type a command. Follow your curiosity.</p><div class="quick-commands"><button data-run="about">about ↵</button><button data-run="projects">projects ↵</button><button data-run="skills">skills ↵</button><button data-run="contact">contact ↵</button></div><label class="theme-label">PHOSPHOR <select id="theme-select" aria-label="Terminal phosphor theme"><option value="green">Green</option><option value="amber" selected>Amber</option><option value="white">White</option></select></label></div><div id="terminal" class="terminal"></div></section>
<div id="content" tabindex="-1">
<section id="projects" class="section projects-section" aria-labelledby="projects-title"><div class="section-top"><p class="eyebrow">01 / SELECTED MISSIONS</p><span class="section-side">A FEW THINGS I'VE BEEN BUILDING</span></div><div class="section-title-row"><h2 id="projects-title">From idea<br>to <span>something real.</span></h2><div class="filters" role="group" aria-label="Filter projects"><button data-filter="All" aria-pressed="true">All work <span>${featured.length.toString().padStart(2, '0')}</span></button><button data-filter="Web App" aria-pressed="false">Web apps</button><button data-filter="Game" aria-pressed="false">Games</button><button data-filter="Other" aria-pressed="false">Other</button></div></div><div id="project-grid" class="project-grid"></div><p id="filter-status" class="sr-only" aria-live="polite"></p><div id="project-detail" class="project-detail" hidden tabindex="-1"><button id="close-detail" aria-label="Close project details">Close ×</button><div id="detail-content"></div></div><p class="archive-note">SELECTED FROM LOCAL PROJECT FILES & RESUME <span>Each project has its own story. Open one to explore. ↗</span></p></section>
<section id="about" class="section about-section" aria-labelledby="about-title"><div class="section-top"><p class="eyebrow">02 / THE PERSON BEHIND THE PROMPT</p><span class="section-side">HELLO, WORLD.</span></div><div class="about-grid"><h2 id="about-title">Still learning.<br>Always <span>building.</span></h2><div class="about-body"><img class="about-avatar" src="/images/profile/bala-shinobi-avatar.png" alt="Balamurugan as a Naruto-inspired anime shinobi, wearing glasses and an orange jacket" width="144" height="144" loading="lazy"><div id="about-copy"></div><div class="achievement"><span class="small-label">A SMALL WIN</span><p>${resume.achievements[0]}</p></div></div></div></section>
<section id="experience" class="section" aria-labelledby="experience-title"><div class="section-top"><p class="eyebrow">03 / ALONG THE WAY</p></div><h2 id="experience-title">Experience &<br><span>open source.</span></h2><div id="experience-list" class="experience-list"></div></section>
<section id="skills" class="section skills-section" aria-labelledby="skills-title"><div class="section-top"><p class="eyebrow">04 / THE TOOLBOX</p></div><h2 id="skills-title">Tools for<br><span>the next idea.</span></h2><div id="skills-list" class="skills-grid"></div></section>
<section id="education" class="section" aria-labelledby="education-title"><div class="section-top"><p class="eyebrow">05 / FOUNDATIONS</p></div><h2 id="education-title">Learning, <span>ongoing.</span></h2><div id="education-list" class="education-grid"></div><div id="certifications" class="certifications"></div></section>
<section id="contact" class="section contact-section" aria-labelledby="contact-title"><p class="eyebrow">06 / KEEP THE CONVERSATION GOING</p><div class="contact-grid"><h2 id="contact-title">Got something<br>in <span>mind?</span><span class="contact-star" aria-hidden="true">✳</span></h2><div><p>Seeking a front-end / software engineering internship.</p><a class="email-link" href="mailto:${resume.contact.email}">${resume.contact.email} ↗</a><div class="contact-links"><a href="${resume.contact.linkedin}" rel="noopener noreferrer">LinkedIn ↗</a><a href="${resume.contact.github}" rel="noopener noreferrer">GitHub ↗</a></div><a class="button primary" href="${resume.downloadUrl}" download>Download resume PDF <span>↓</span></a></div></div></section>
</div></main><footer><a class="footer-mark" href="#">bala4256t<span>BUILT WITH CURIOSITY.</span></a><p>Balamurugan T. <span>© ${new Date().getFullYear()}</span></p><a href="#">BACK TO TOP ↑</a></footer>`;

// Keep the stage pinned while the camera pulls back from the CRT.
const hero = document.querySelector<HTMLElement>('.hero')!;
const stage = document.createElement('div');
stage.className = 'hero-stage';
stage.append(...hero.childNodes);
hero.append(stage);
const scrollCue = document.createElement('a');
scrollCue.className = 'scene-scroll-cue';
scrollCue.href = '#content';
scrollCue.innerHTML = '<span>SCROLL TO PULL BACK</span><span aria-hidden="true">↓</span>';
stage.append(scrollCue);
scrollCue.addEventListener('click', (event) => {
  event.preventDefault();
  startup.finish(true);
  window.scrollTo({
    top: hero.offsetTop + hero.offsetHeight - stage.offsetHeight,
    behavior: motionBehavior(),
  });
});

const detail = document.querySelector<HTMLElement>('#project-detail')!;
let selectedProject = '';
let activeSection = 'about';
let gui = false;
let teardown: (() => void) | undefined;
let loadToken = 0;
const terminal = new Terminal(document.querySelector<HTMLElement>('#terminal')!, applyEffect, true);
const startup = new ExperienceMotion(
  () => terminal.powerOn(),
  () => setMode(true),
);
const interactions = new PortfolioInteractions();

const jsonld = document.createElement('script');
jsonld.type = 'application/ld+json';
jsonld.textContent = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: resume.name,
  description: resume.summary,
  email: resume.contact.email,
  sameAs: [resume.contact.github, resume.contact.linkedin],
  alumniOf: { '@type': 'CollegeOrUniversity', name: resume.education[0].institution },
  knowsAbout: resume.skills.flatMap((s) => s.items),
});
document.head.append(jsonld);
document.querySelector('#about-copy')!.append(renderMarkdown(resume.summary));
for (const [index, e] of resume.experience.entries()) {
  const article = document.createElement('article');
  article.className = 'experience-row';
  const no = document.createElement('span');
  no.className = 'row-number';
  no.textContent = `0${index + 1}`;
  const body = document.createElement('div');
  body.append(
    renderMarkdown(
      `### ${e.role}\n\n${e.organization}${e.location ? ` · ${e.location}` : ''}\n\n${e.description}`,
    ),
  );
  const date = document.createElement('p');
  date.className = 'date';
  date.textContent = `${e.duration}\n${e.dates}`;
  article.append(no, body, date);
  document.querySelector('#experience-list')!.append(article);
}
for (const [index, s] of resume.skills.entries()) {
  const article = document.createElement('article');
  article.className = 'skill-group';
  article.append(
    renderMarkdown(`### 0${index + 1} / ${s.name}\n\n${s.items.map((i) => `- ${i}`).join('\n')}`),
  );
  document.querySelector('#skills-list')!.append(article);
}
for (const e of resume.education) {
  const article = document.createElement('article');
  article.className = 'education-card';
  article.append(
    renderMarkdown(`### ${e.qualification}\n\n${e.institution}\n\n${e.status}\n\n${e.dates}`),
  );
  document.querySelector('#education-list')!.append(article);
}
document
  .querySelector('#certifications')!
  .append(
    renderMarkdown(
      `### Certifications\n\n${resume.certifications
        .map((c) => [c.name, c.date].filter(Boolean).join('\n\n'))
        .join('\n')}`,
    ),
  );

const cardArt: Record<string, string> = {
  tvk: '⌂',
  goa: '◧',
  skeduler: '▦',
  'space-shooter': '✦',
  algoflow: '⌘',
  ff: '⚒',
  'hostel-mess-attendance': '☷',
  sympo: '⌁',
};
const ordering = [
  'space-shooter',
  'tvk',
  'goa',
  'skeduler',
  'algoflow',
  'ff',
  'hostel-mess-attendance',
  'sympo',
];
const ordered = [...featured].sort((a, b) => ordering.indexOf(a.id) - ordering.indexOf(b.id));
let filter = 'All';
function renderCards() {
  const grid = document.querySelector('#project-grid')!;
  grid.replaceChildren();
  const visible = ordered.filter((p) => filter === 'All' || p.category === filter);
  visible.forEach((p) => {
    const index = ordering.indexOf(p.id) + 1;
    const article = document.createElement('article');
    article.className = `project-card art-${p.id}`;
    article.dataset.project = p.id;
    const artwork = document.createElement('div');
    artwork.className = 'project-art';
    const number = document.createElement('span');
    number.className = 'art-number';
    number.textContent = `PROJECT / ${index.toString().padStart(2, '0')}`;
    const symbol = document.createElement('span');
    symbol.className = 'art-symbol';
    symbol.textContent = cardArt[p.id] || '⌘';
    const artLabel = document.createElement('span');
    artLabel.className = 'art-label';
    artLabel.textContent =
      p.id === 'goa'
        ? 'FRAME / EXPORT / SHARE'
        : p.id === 'skeduler'
          ? 'A PLACE FOR EVERY PERIOD'
          : p.id === 'space-shooter'
            ? 'PLAY ON THE CHAIN'
            : p.category.toUpperCase();
    artwork.append(number, symbol, artLabel);
    if (p.preview) {
      artwork.classList.add('has-preview');
      const previewButton = document.createElement('button');
      previewButton.className = 'project-image-button';
      previewButton.setAttribute('aria-label', `View ${p.name} screenshot and details`);
      previewButton.addEventListener('click', () => selectProject(p.id, true));
      const image = document.createElement('img');
      image.src = p.preview.src;
      image.alt = `${p.name} ${p.preview.kind === 'concept' ? 'landing page design preview' : p.preview.kind === 'local' ? 'local preview screenshot' : 'live website screenshot'}`;
      image.width = p.preview.width;
      image.height = p.preview.height;
      image.loading = 'lazy';
      image.decoding = 'async';
      previewButton.append(image);
      artwork.replaceChildren(previewButton);
      const badge = document.createElement('span');
      badge.className = 'project-preview-badge';
      badge.textContent =
        p.preview.kind === 'concept'
          ? 'LANDING PAGE PREVIEW'
          : p.preview.kind === 'local'
            ? 'LOCAL PREVIEW'
            : 'LIVE SITE';
      artwork.append(badge);
    } else {
      artwork.setAttribute('aria-hidden', 'true');
      artLabel.textContent = 'TODO: LIVE-SITE PICTURE';
    }
    const body = document.createElement('div');
    body.className = 'card-body';
    const category = document.createElement('p');
    category.className = 'small-label';
    category.textContent = p.topProject ? `TOP PROJECT / ${p.category.toUpperCase()}` : p.category;
    const h = document.createElement('h3');
    const button = document.createElement('button');
    button.textContent = `${p.name} ↗`;
    button.addEventListener('click', () => selectProject(p.id, true));
    h.append(button);
    const description = document.createElement('p');
    description.textContent = p.description;
    const tags = document.createElement('ul');
    tags.className = 'tags';
    tags.setAttribute('aria-label', 'Tech stack');
    p.tech.slice(0, 4).forEach((t) => {
      const li = document.createElement('li');
      li.textContent = t;
      tags.append(li);
    });
    body.append(category, h, description, tags);
    if (p.liveUrl) {
      const link = document.createElement('a');
      link.className = 'demo-link';
      link.href = p.liveUrl;
      link.textContent = 'Live demo ↗';
      link.rel = 'noopener noreferrer';
      body.append(link);
    }
    if (p.repoUrl) {
      const link = document.createElement('a');
      link.className = 'demo-link';
      link.href = p.repoUrl;
      link.textContent = 'Source repository ↗';
      link.rel = 'noopener noreferrer';
      body.append(link);
    }
    article.append(artwork, body);
    grid.append(article);
  });
  if (!visible.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-filter';
    empty.textContent =
      'No featured projects in this category. Other projects are available through ls /projects/other in the terminal.';
    grid.append(empty);
  }
  document.querySelector('#filter-status')!.textContent = `${visible.length} projects shown`;
  interactions.refreshCards();
}
renderCards();
function selectProject(id: string, focus = false) {
  const p = projects.find((p) => p.id === id);
  if (!p) return;
  selectedProject = id;
  activeSection = 'projects';
  const contents = document.querySelector('#detail-content')!;
  contents.replaceChildren(renderMarkdown(projectMarkdown(p)));
  if (p.preview) {
    const image = document.createElement('img');
    image.className = 'project-detail-image';
    image.src = p.preview.src;
    image.alt = `${p.name} ${p.preview.kind === 'concept' ? 'landing page design preview' : p.preview.kind === 'local' ? 'local preview screenshot' : 'live website screenshot'}`;
    image.width = p.preview.width;
    image.height = p.preview.height;
    image.decoding = 'async';
    contents.prepend(image);
    const caption = document.createElement('p');
    caption.className = 'screenshot-caption';
    caption.textContent =
      p.preview.kind === 'concept'
        ? 'Landing page design preview for this project.'
        : p.preview.kind === 'local'
          ? 'Screenshot from an isolated local preview of this project.'
          : 'Screenshot from the live project website.';
    image.after(caption);
  }
  detail.hidden = false;
  document
    .querySelectorAll<HTMLElement>('[data-project]')
    .forEach((c) => c.classList.toggle('selected', c.dataset.project === id));
  if (focus) {
    terminal.show(projectMarkdown(p), p.name);
    detail.focus();
    detail.scrollIntoView({ behavior: motionBehavior(), block: 'center' });
  }
  document
    .querySelector<HTMLButtonElement>(`[data-filter="${p.category}"]`)
    ?.setAttribute('data-selected-project', id);
}
function motionBehavior(): ScrollBehavior {
  return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
}
function navigate(section: string, scroll = true) {
  activeSection = section;
  terminal.show(sectionMarkdown[section] || sectionMarkdown.about, section.toUpperCase());
  document
    .querySelectorAll<HTMLAnchorElement>('[data-section]')
    .forEach((a) =>
      a.setAttribute('aria-current', a.dataset.section === section ? 'location' : 'false'),
    );
  if (scroll) document.getElementById(section)?.scrollIntoView({ behavior: motionBehavior() });
}
function applyEffect(effect: Effect) {
  if (effect.theme) {
    terminal.theme(effect.theme);
    document.querySelector<HTMLSelectElement>('#theme-select')!.value = effect.theme;
  }
  if (effect.project) selectProject(effect.project);
  if (effect.section) {
    activeSection = effect.section;
    document
      .querySelectorAll('[data-section]')
      .forEach((a) =>
        a.setAttribute(
          'aria-current',
          a.getAttribute('data-section') === effect.section ? 'location' : 'false',
        ),
      );
  }
  if (effect.download) {
    const a = document.createElement('a');
    a.href = effect.download;
    a.download = 'bala_resume.pdf';
    document.body.append(a);
    a.click();
    a.remove();
  }
  if (effect.gui) setMode(true);
}
document.querySelectorAll<HTMLAnchorElement>('[data-section]').forEach((a) =>
  a.addEventListener('click', (e) => {
    e.preventDefault();
    startup.finish(true);
    navigate(a.dataset.section!);
    history.replaceState(null, '', `#${a.dataset.section}`);
  }),
);
document.querySelectorAll<HTMLButtonElement>('[data-run]').forEach((b) =>
  b.addEventListener('click', () => {
    terminal.run(b.dataset.run!);
    terminal.focus();
  }),
);
document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((b) =>
  b.addEventListener('click', () => {
    filter = b.dataset.filter!;
    document
      .querySelectorAll('[data-filter]')
      .forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    renderCards();
  }),
);
document.querySelector('#close-detail')!.addEventListener('click', () => {
  detail.hidden = true;
  document
    .querySelector<HTMLButtonElement>(`[data-project="${selectedProject}"] h3 button`)
    ?.focus();
});
document
  .querySelector<HTMLSelectElement>('#theme-select')!
  .addEventListener('change', (e) =>
    terminal.run(`theme ${(e.target as HTMLSelectElement).value}`),
  );
document.querySelector('#focus-terminal')!.addEventListener('click', () => {
  const onComputer = terminal.host.classList.contains('computer-terminal');
  terminal.focus(onComputer);
  if (!onComputer) terminal.host.scrollIntoView({ behavior: motionBehavior(), block: 'center' });
});
async function loadScene() {
  if (gui) {
    void startup.ready('Lightweight terminal ready. Your next command awaits.');
    return;
  }
  const token = ++loadToken;
  try {
    startup.progress(52, 'Loading the 3D engine');
    const { createScene } = await import('./scene');
    if (token !== loadToken || gui) return;
    startup.progress(60, 'Loading the anime portrait');
    let portraitTimeout = 0;
    await Promise.race([
      terminal.portraitReady,
      new Promise<void>((resolve) => {
        portraitTimeout = window.setTimeout(resolve, 3000);
      }),
    ]);
    clearTimeout(portraitTimeout);
    if (token !== loadToken || gui) return;
    terminal.powerOn();
    startup.progress(70, 'Building the bala4256t workstation');
    const host = document.querySelector<HTMLElement>('#scene')!;
    host.querySelector('.scene-loading')?.remove();
    const scene = createScene(host, terminal, (value, label) => {
      if (token === loadToken) startup.progress(value, label);
    });
    teardown = scene.dispose;
    document.body.classList.add('scene-ready');
    await scene.ready;
    if (token !== loadToken || gui) return;
    void startup.ready();
  } catch {
    if (token !== loadToken || gui) return;
    teardown?.();
    teardown = undefined;
    document.body.classList.remove('scene-ready');
    document.querySelector('#scene')!.innerHTML =
      '<div class="scene-loading">2D TERMINAL READY<span>Use the command line below to explore.</span></div>';
    void startup.ready('2D terminal ready. Your portfolio is ready to explore.');
  }
}
function setMode(next: boolean) {
  startup.finish(true);
  gui = next;
  document.body.classList.toggle('normal-mode', gui);
  loadToken++;
  teardown?.();
  teardown = undefined;
  document.body.classList.remove('scene-ready');
  if (gui) {
    navigate(activeSection, false);
    document.getElementById(activeSection)?.scrollIntoView({ behavior: motionBehavior() });
    document.querySelector<HTMLElement>('#content')!.focus({ preventScroll: true });
  } else {
    document.querySelector('.hero')!.scrollIntoView({ behavior: motionBehavior() });
    void loadScene();
  }
}
void loadScene();
const sectionObserver = new IntersectionObserver(
  (entries) => {
    const entry = entries
      .filter((e) => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (entry && entry.target.id !== activeSection && document.activeElement !== terminal.input) {
      activeSection = entry.target.id;
      terminal.show(sectionMarkdown[activeSection], activeSection.toUpperCase());
    }
  },
  { rootMargin: '-15% 0px -55% 0px', threshold: 0 },
);
document.querySelectorAll('#content > section').forEach((s) => sectionObserver.observe(s));
const heroObserver = new IntersectionObserver(
  ([entry]) => {
    if (
      entry?.isIntersecting &&
      !gui &&
      !document.body.classList.contains('boot-active') &&
      document.activeElement !== terminal.input
    ) {
      terminal.powerOn();
    }
  },
  { rootMargin: '-15% 0px -55% 0px', threshold: 0 },
);
heroObserver.observe(hero);
if (location.hash && document.getElementById(location.hash.slice(1)))
  navigate(location.hash.slice(1), false);
window.addEventListener('pagehide', (event) => {
  if (event.persisted) return;
  loadToken++;
  teardown?.();
  terminal.destroy();
  startup.destroy();
  interactions.destroy();
  sectionObserver.disconnect();
  heroObserver.disconnect();
});
