/** Small pixel interactions shared by the workstation and normal portfolio views. */
export class PortfolioInteractions {
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)');
  private readonly pointer = matchMedia('(hover: hover) and (pointer: fine)');
  private readonly events = new AbortController();
  private readonly bursts = new Set<Animation>();
  private readonly reveals = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('card-ready');
        this.reveals.unobserve(entry.target);
      }
    },
    { threshold: 0.08 },
  );
  private card: HTMLElement | null = null;
  private frame = 0;
  private x = 0;
  private y = 0;

  constructor() {
    const options = { signal: this.events.signal };
    document.addEventListener('pointermove', this.onMove, { ...options, passive: true });
    document.addEventListener('pointerout', this.onOut, options);
    document.addEventListener('click', this.onClick, options);
    this.reduced.addEventListener('change', this.onPreference, options);
    this.pointer.addEventListener('change', this.resetCard, options);
  }

  refreshCards() {
    this.resetCard();
    this.reveals.disconnect();
    document.querySelectorAll<HTMLElement>('.project-card').forEach((card, index) => {
      card.style.setProperty('--entry-delay', `${(index % 3) * 70}ms`);
      card.classList.add('card-enter');
      if (this.reduced.matches) card.classList.add('card-ready');
      else this.reveals.observe(card);
    });
  }

  private resetCard = () => {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.card?.classList.remove('card-tracking');
    this.card = null;
  };

  private onMove = (event: PointerEvent) => {
    if (this.reduced.matches || !this.pointer.matches || event.pointerType !== 'mouse') return;
    const card =
      event.target instanceof Element ? event.target.closest<HTMLElement>('.project-card') : null;
    if (card !== this.card) {
      this.resetCard();
      this.card = card;
    }
    if (!card) return;
    this.x = event.clientX;
    this.y = event.clientY;
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      if (!this.card) return;
      const box = this.card.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (this.x - box.left) / box.width));
      const y = Math.max(0, Math.min(1, (this.y - box.top) / box.height));
      this.card.style.setProperty('--tilt-x', `${(0.5 - y) * 5}deg`);
      this.card.style.setProperty('--tilt-y', `${(x - 0.5) * 5}deg`);
      this.card.style.setProperty('--light-x', `${x * 100}%`);
      this.card.style.setProperty('--light-y', `${y * 100}%`);
      this.card.classList.add('card-tracking');
    });
  };

  private onOut = (event: PointerEvent) => {
    if (
      this.card &&
      (!(event.relatedTarget instanceof Node) || !this.card.contains(event.relatedTarget))
    )
      this.resetCard();
  };

  private onClick = (event: MouseEvent) => {
    if (this.reduced.matches || this.bursts.size >= 36) return;
    const control =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('.primary, .filters button, .quick-commands button')
        : null;
    if (!control || control.matches(':disabled')) return;
    const box = control.getBoundingClientRect();
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const y = event.detail ? event.clientY : box.top + box.height / 2;
    for (let index = 0; index < 6; index++) {
      const pixel = document.createElement('span');
      pixel.className = 'interaction-pixel';
      pixel.setAttribute('aria-hidden', 'true');
      pixel.style.left = `${x}px`;
      pixel.style.top = `${y}px`;
      pixel.style.background = index % 2 ? 'var(--chakra)' : 'var(--phosphor)';
      document.body.append(pixel);
      const angle = (index / 6) * Math.PI * 2;
      const distance = 24 + (index % 3) * 10;
      const animation = pixel.animate(
        [
          { transform: 'translate(-50%, -50%)', opacity: 1 },
          {
            transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px)`,
            opacity: 0,
          },
        ],
        { duration: 420, easing: 'steps(7, end)' },
      );
      this.bursts.add(animation);
      const remove = () => {
        pixel.remove();
        this.bursts.delete(animation);
      };
      void animation.finished.then(remove, remove);
    }
  };

  private onPreference = () => {
    this.resetCard();
    if (!this.reduced.matches) return;
    this.reveals.disconnect();
    document.querySelectorAll('.card-enter').forEach((card) => card.classList.add('card-ready'));
    this.bursts.forEach((animation) => animation.cancel());
  };

  destroy() {
    this.events.abort();
    this.resetCard();
    this.reveals.disconnect();
    this.bursts.forEach((animation) => animation.cancel());
    document.querySelectorAll('.card-enter').forEach((card) => card.classList.add('card-ready'));
  }
}
