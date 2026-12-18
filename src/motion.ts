/** Retro loading sequence and native-page scroll smoothing. */
export class ExperienceMotion {
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly finePointer = matchMedia('(pointer: fine)');
  private readonly overlay = document.createElement('section');
  private readonly main = document.querySelector('main')!;
  private readonly footer = document.querySelector('footer')!;
  private readonly reveals = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          this.reveals.unobserve(entry.target);
        }
      }),
    { threshold: 0.08, rootMargin: '0px 0px -35px 0px' },
  );
  private finished = false;
  private progressValue = 0;
  private scrollFrame = 0;
  private targetY = 0;
  private lastTime = 0;
  private exitTimer = 0;
  private readonly openedAt = performance.now();
  private minimumTimer = 0;
  private resolveMinimum: (() => void) | undefined;
  private quoteTimer = 0;
  private quoteIndex = 0;
  private readonly motivationalLines = [
    'Keep going. Even a small step moves your story forward.',
    'Train with patience. Build with courage. Believe in your path.',
    "Today's effort is tomorrow's strength.",
    "Your journey isn't over just because this part is difficult.",
    'Believe it. Your next breakthrough starts with one more try.',
  ];
  private readonly runner = new Image();
  constructor(
    private readonly onStart: () => void,
    onNormal: () => void,
  ) {
    this.overlay.className = 'startup-overlay';
    this.overlay.setAttribute('aria-label', 'bala4256t startup');
    this.overlay.innerHTML = `<div class="startup-panel"><p class="startup-system">bala4256t / PERSONAL WORKSTATION</p><h2>Booting<span class="boot-dots">...</span></h2><div class="startup-progress" role="progressbar" aria-label="Workstation loading" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div></div></div><div class="startup-readout"><p role="status">Reading local content</p><span>0%</span></div><div class="startup-actions"><button id="start-workstation" class="text-link" disabled>Enter workstation ↗</button><button id="skip-startup" class="text-link">Skip intro →</button></div></div>`;
    const track = document.createElement('div');
    track.className = 'startup-run-track';
    track.innerHTML =
      '<div class="startup-runner" aria-hidden="true"><div class="naruto-run-sprite"></div></div>';
    this.overlay.querySelector('.startup-progress')!.before(track);
    const motivation = document.createElement('aside');
    motivation.className = 'startup-motivation';
    motivation.setAttribute('aria-label', 'Naruto-inspired motivation');
    motivation.innerHTML =
      '<p class="startup-quote-label sr-only">Naruto-inspired motivation</p><blockquote class="startup-quote"></blockquote>';
    const quote = motivation.querySelector<HTMLElement>('.startup-quote')!;
    quote.textContent = this.motivationalLines[0];
    track.append(motivation);
    this.quoteTimer = window.setInterval(() => {
      if (document.hidden || this.finished) return;
      this.quoteIndex = (this.quoteIndex + 1) % this.motivationalLines.length;
      quote.textContent = this.motivationalLines[this.quoteIndex];
    }, 4200);
    this.runner.src = '/images/loader/naruto-run-sheet.png';
    document.body.append(this.overlay);
    this.overlay.querySelector('#start-workstation')!.addEventListener('click', () => {
      this.finish();
      document.querySelector<HTMLAnchorElement>('.hero-actions a')?.focus({ preventScroll: true });
    });
    this.overlay.querySelector('#skip-startup')!.addEventListener('click', () => {
      this.finish(true);
      onNormal();
    });
    document.body.classList.add('boot-active');
    this.main.inert = true;
    this.footer.inert = true;
    document.querySelectorAll<HTMLElement>('.section, .console-section').forEach((element) => {
      if (!this.reduced.matches) {
        element.classList.add('motion-reveal');
        this.reveals.observe(element);
      }
    });
    this.progress(28, 'Portfolio content indexed');
    void document.fonts.ready.then(() => this.progress(48, 'Type and interface ready'));
    window.addEventListener('wheel', this.onWheel, { passive: false });
    window.addEventListener('pointerdown', this.cancelScroll, { passive: true });
    window.addEventListener('keydown', this.onKey);
    this.reduced.addEventListener('change', this.onPreference);
  }
  progress(value: number, text: string) {
    if (value < this.progressValue || this.finished) return;
    this.progressValue = value;
    this.overlay.style.setProperty('--load-progress', String(value));
    this.overlay.querySelector('.startup-progress')!.setAttribute('aria-valuenow', String(value));
    this.overlay.querySelector<HTMLElement>('.startup-progress div')!.style.width = `${value}%`;
    this.overlay.querySelector('.startup-readout p')!.textContent = text;
    this.overlay.querySelector('.startup-readout span')!.textContent = `${value}%`;
  }
  async ready(label = 'All systems ready. Make yourself at home.') {
    // Give the actual sprite a chance to load before starting the exit timer.
    let assetTimeout = 0;
    await Promise.race([
      this.runner.decode().catch(() => undefined),
      new Promise<void>((resolve) => {
        assetTimeout = window.setTimeout(resolve, 3000);
      }),
    ]);
    clearTimeout(assetTimeout);
    if (this.finished) return;
    const remaining = Math.max(0, 5000 - (performance.now() - this.openedAt));
    if (remaining > 0) {
      await new Promise<void>((resolve) => {
        this.resolveMinimum = resolve;
        this.minimumTimer = window.setTimeout(() => {
          this.resolveMinimum = undefined;
          resolve();
        }, remaining);
      });
    }
    if (this.finished) return;
    this.progress(100, label);
    const button = this.overlay.querySelector<HTMLButtonElement>('#start-workstation')!;
    button.disabled = false;
    const fill = this.overlay.querySelector<HTMLElement>('.startup-progress div')!;
    // Finish only after real readiness and the final bar transition, rather
    // than guessing how long this device needs to compile and render the scene.
    fill.getBoundingClientRect();
    await Promise.allSettled(fill.getAnimations().map((animation) => animation.finished));
    if (!this.finished) this.finish();
  }
  finish(skipAnimation = false) {
    if (this.finished) return;
    this.finished = true;
    clearTimeout(this.minimumTimer);
    this.resolveMinimum?.();
    this.resolveMinimum = undefined;
    clearInterval(this.quoteTimer);
    if (this.overlay.contains(document.activeElement))
      document.querySelector<HTMLAnchorElement>('.wordmark')?.focus({ preventScroll: true });
    this.main.inert = false;
    this.footer.inert = false;
    document.body.classList.remove('boot-active');
    if (!this.reduced.matches && !skipAnimation) document.body.classList.add('experience-enter');
    this.overlay.inert = true;
    this.overlay.classList.add('startup-exit');
    if (skipAnimation || this.reduced.matches) this.overlay.hidden = true;
    this.exitTimer = window.setTimeout(() => {
      this.overlay.remove();
      document.body.classList.remove('experience-enter');
    }, 2400);
    this.onStart();
  }
  private cancelScroll = () => {
    cancelAnimationFrame(this.scrollFrame);
    this.scrollFrame = 0;
    this.targetY = scrollY;
  };
  private onKey = (event: KeyboardEvent) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key))
      this.cancelScroll();
  };
  private onPreference = () => {
    this.cancelScroll();
    if (this.reduced.matches) {
      this.finish(true);
      document
        .querySelectorAll('.motion-reveal')
        .forEach((element) => element.classList.add('is-visible'));
    }
  };
  private onWheel = (event: WheelEvent) => {
    if (
      this.reduced.matches ||
      !this.finePointer.matches ||
      !this.finished ||
      event.ctrlKey ||
      event.metaKey ||
      event.defaultPrevented ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY)
    )
      return;
    if (
      event.target instanceof Element &&
      event.target.closest('input, textarea, select, .terminal-output')
    )
      return;
    for (const element of event.composedPath()) {
      if (
        element instanceof HTMLElement &&
        element !== document.body &&
        element.scrollHeight > element.clientHeight + 1 &&
        /auto|scroll/.test(getComputedStyle(element).overflowY)
      )
        return;
    }
    const maxY = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const delta =
      event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? innerHeight : 1);
    if (
      !delta ||
      (!this.scrollFrame && ((scrollY <= 0 && delta < 0) || (scrollY >= maxY && delta > 0)))
    )
      return;
    event.preventDefault();
    if (!this.scrollFrame) {
      this.targetY = scrollY;
      this.lastTime = performance.now();
    }
    this.targetY = Math.max(0, Math.min(maxY, this.targetY + delta));
    if (!this.scrollFrame) this.scrollFrame = requestAnimationFrame(this.scrollStep);
  };
  private scrollStep = (now: number) => {
    const dt = Math.min(48, Math.max(1, now - this.lastTime));
    this.lastTime = now;
    const next = scrollY + (this.targetY - scrollY) * (1 - Math.exp(-dt / 90));
    if (Math.abs(this.targetY - next) < 0.8) {
      window.scrollTo({ top: this.targetY, behavior: 'instant' });
      this.scrollFrame = 0;
      return;
    }
    window.scrollTo({ top: next, behavior: 'instant' });
    this.scrollFrame = requestAnimationFrame(this.scrollStep);
  };
  destroy() {
    this.finished = true;
    this.cancelScroll();
    clearTimeout(this.minimumTimer);
    this.resolveMinimum?.();
    this.resolveMinimum = undefined;
    clearTimeout(this.exitTimer);
    clearInterval(this.quoteTimer);
    this.reveals.disconnect();
    this.reduced.removeEventListener('change', this.onPreference);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('pointerdown', this.cancelScroll);
    window.removeEventListener('keydown', this.onKey);
    this.overlay.remove();
    this.main.inert = false;
    this.footer.inert = false;
    document.body.classList.remove('boot-active', 'experience-enter');
  }
}
