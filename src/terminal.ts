import { Shell, type Effect } from './core/shell';
import { createFileSystem } from './core/vfs';
import { paginate, wrapText } from './core/layout';
import { plainMarkdown } from './core/markdown';

export const phosphors: Record<string, string> = {
  green: '#b6ed9a',
  amber: '#e7e419',
  white: '#e7ece8',
};
export class Terminal {
  readonly canvas = document.createElement('canvas');
  readonly shell = new Shell(createFileSystem());
  readonly input: HTMLInputElement;
  readonly portraitReady: Promise<void>;
  private output: HTMLElement;
  private status: HTMLElement;
  private pages: string[][] = [[]];
  private page = 0;
  private color = phosphors.amber;
  private readonly portrait = new Image();
  private welcome = false;
  private computerStarted = false;
  private title = 'bala4256t / PERSONAL WORKSTATION';
  private body = '';
  private timer = 0;
  private booting = false;
  private bootCount = 0;
  revision = 0;
  onKey: ((key: string) => void) | undefined;
  constructor(
    readonly host: HTMLElement,
    readonly onEffect: (effect: Effect) => void,
    deferBoot = false,
  ) {
    this.canvas.width = 1024;
    this.canvas.height = 720;
    host.innerHTML =
      '<div class="terminal-heading"><span><i class="status-dot"></i> bala4256t · CONNECTED</span><span>LOCAL SESSION</span></div><div class="terminal-output" role="region" aria-label="Terminal output" aria-live="polite" aria-atomic="true" tabindex="0"></div><div class="terminal-pages"><button type="button" data-page="-1" aria-label="Previous terminal page">← PREV</button><span aria-live="polite"></span><button type="button" data-page="1" aria-label="Next terminal page">NEXT →</button></div><form class="command-form"><label for="command">bala:~ $</label><input id="command" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal command" aria-describedby="terminal-hint"><button type="submit" aria-label="Run command">↵</button></form><p id="terminal-hint">Try <button type="button" data-command="help">help</button> · ↑↓ history · Tab complete · Esc release</p>';
    this.input = host.querySelector('input')!;
    const tools = document.createElement('div');
    tools.className = 'computer-terminal-tools';
    tools.innerHTML =
      '<div class="computer-shortcuts" role="group" aria-label="Terminal shortcuts"><button type="button" data-command="help">help</button><button type="button" data-command="about">about</button><button type="button" data-command="projects">projects</button><button type="button" data-command="skills">skills</button><button type="button" data-command="contact">contact</button></div><label>PHOSPHOR <select aria-label="Computer phosphor theme"><option value="green">Green</option><option value="amber" selected>Amber</option><option value="white">White</option></select></label>';
    host.querySelector('.terminal-heading')!.after(tools);
    tools.querySelector('select')!.addEventListener('change', (event) => {
      this.run(`theme ${(event.target as HTMLSelectElement).value}`);
    });
    host.style.setProperty('--phosphor', this.color);
    this.portraitReady = new Promise<void>((resolve) => {
      this.portrait.onload = () => {
        this.paint();
        resolve();
      };
      this.portrait.onerror = () => resolve();
    });
    this.portrait.src = '/images/profile/bala-shinobi-avatar.png';
    this.output = host.querySelector('.terminal-output')!;
    this.status = host.querySelector('.terminal-pages span')!;
    host.querySelector('form')!.addEventListener('submit', (e) => {
      e.preventDefault();
      this.run(this.input.value);
      this.input.value = '';
      this.paint();
    });
    host
      .querySelectorAll<HTMLButtonElement>('[data-page]')
      .forEach((b) => b.addEventListener('click', () => this.changePage(Number(b.dataset.page))));
    host.querySelectorAll<HTMLButtonElement>('[data-command]').forEach((button) => {
      button.addEventListener('click', () => {
        this.run(button.dataset.command!);
        this.focus(this.host.classList.contains('computer-terminal'));
      });
    });
    host.addEventListener('click', (event) => {
      if (
        this.host.classList.contains('computer-terminal') &&
        event.target instanceof Element &&
        !event.target.closest('button, input, select, label, .terminal-output')
      )
        this.focus(true);
    });
    this.input.addEventListener('input', () => this.paint());
    this.input.addEventListener('focus', () => this.paint());
    this.input.addEventListener('blur', () => {
      document.body.classList.remove('computer-focus');
      this.paint();
    });
    this.input.addEventListener('keydown', (e) => {
      this.onKey?.(e.key);
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.input.value = this.shell.historyMove(e.key === 'ArrowUp' ? -1 : 1, this.input.value);
        this.paint();
      }
      if (e.key === 'Tab') {
        const matches = this.shell.complete(this.input.value);
        if (matches.length) {
          e.preventDefault();
          if (matches.length === 1) {
            this.input.value = matches[0];
            this.paint();
          } else this.show(matches.join('\n'), 'COMPLETIONS');
        }
      }
      if (e.key === 'PageDown' || e.key === 'PageUp') {
        e.preventDefault();
        this.changePage(e.key === 'PageDown' ? 1 : -1);
      }
      if (e.key === 'Escape') {
        this.input.blur();
        this.host
          .querySelector<HTMLButtonElement>('[data-command="help"]')
          ?.focus({ preventScroll: true });
      }
    });
    if (deferBoot) this.show('Workstation ready. Powering on automatically.', 'STANDBY');
    else this.boot();
  }
  powerOn() {
    this.boot(true);
  }
  private boot(force = false) {
    clearInterval(this.timer);
    this.bootCount = 0;
    let seen = false;
    try {
      seen = sessionStorage.getItem('bala-booted') === 'yes';
      sessionStorage.setItem('bala-booted', 'yes');
    } catch {
      /* Storage is optional. */
    }
    const message =
      "Hi there,\n\nI'm Balamurugan T.\n\nComputer science undergraduate\nBuilding for the web and beyond.\n\nbala4256t SYSTEM CHECK\nMemory ................................ OK\nLocal content ......................... READY\n\nWelcome to my personal workstation.\nScroll to explore the computer.\nType help to get started.";
    if ((seen && !force) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.show(message, 'READY');
      this.welcome = true;
      this.paint();
      return;
    }
    this.body = message;
    this.welcome = true;
    this.title = 'WELCOME / SYSTEM READY';
    this.booting = true;
    this.output.setAttribute('aria-busy', 'true');
    this.timer = window.setInterval(() => {
      this.bootCount += 7;
      this.reflow(message.slice(0, this.bootCount));
      if (this.bootCount >= message.length) {
        clearInterval(this.timer);
        this.booting = false;
        this.output.setAttribute('aria-busy', 'false');
      }
    }, 24);
  }
  show(text: string, title = 'bala4256t / PERSONAL WORKSTATION') {
    clearInterval(this.timer);
    this.booting = false;
    this.welcome = false;
    this.output.setAttribute('aria-busy', 'false');
    this.body = text;
    this.title = title;
    this.page = 0;
    this.reflow(text);
    this.output.scrollTop = 0;
  }
  private reflow(text: string) {
    this.pages = paginate(wrapText(plainMarkdown(text), 58), 21);
    this.page = Math.min(this.page, this.pages.length - 1);
    this.output.textContent = this.pages[this.page].join('\n');
    this.status.textContent = `PAGE ${this.page + 1} / ${this.pages.length}`;
    this.host.querySelector<HTMLButtonElement>('[data-page="-1"]')!.disabled = this.page === 0;
    this.host.querySelector<HTMLButtonElement>('[data-page="1"]')!.disabled =
      this.page === this.pages.length - 1;
    this.paint();
  }
  changePage(delta: number) {
    this.page = Math.max(0, Math.min(this.pages.length - 1, this.page + delta));
    this.reflow(this.body);
    this.output.scrollTop = 0;
  }
  run(command: string) {
    if (
      !this.computerStarted &&
      this.host.classList.contains('computer-terminal') &&
      !command.trim()
    )
      return;
    this.computerStarted = true;
    const result = this.shell.execute(command);
    this.show(result.text, `bala:${this.shell.cwd} $ ${command}`);
    if (result.effect?.welcome) {
      this.computerStarted = false;
      this.welcome = true;
      this.input.value = '';
      this.paint();
      return;
    }
    if (result.effect) this.onEffect(result.effect);
  }
  theme(name: string) {
    this.color = phosphors[name] || phosphors.green;
    this.host.style.setProperty('--phosphor', this.color);
    this.host.querySelector<HTMLSelectElement>('.computer-terminal-tools select')!.value = name;
    this.paint();
  }
  get currentColor() {
    return this.color;
  }
  focus(preventScroll = false) {
    if (this.booting) {
      clearInterval(this.timer);
      this.booting = false;
      this.output.setAttribute('aria-busy', 'false');
      this.reflow(this.body);
    }
    document.body.classList.toggle('computer-focus', preventScroll);
    this.input.focus({ preventScroll });
  }
  paint() {
    this.host.classList.toggle('computer-welcome', !this.computerStarted);
    const welcome =
      this.welcome || (this.host.classList.contains('computer-terminal') && !this.computerStarted);
    const ctx = this.canvas.getContext('2d')!;
    ctx.fillStyle = this.color === phosphors.amber ? '#19160f' : '#111c17';
    ctx.fillRect(0, 0, 1024, 720);
    ctx.fillStyle = this.color;
    ctx.font = '22px monospace';
    ctx.textBaseline = 'top';
    ctx.fillText('bala4256t                                      64K / LOCAL', 42, 30);
    ctx.fillRect(42, 66, welcome ? 940 : 790, 2);
    if (welcome) {
      ctx.font = 'bold 29px monospace';
      ctx.fillText('Hi there,', 58, 145);
      ctx.fillRect(56, 207, 525, 58);
      ctx.fillStyle = '#19160f';
      ctx.font = 'bold 35px monospace';
      ctx.fillText("I'm Balamurugan T.", 68, 218);
      ctx.fillStyle = this.color;
      ctx.font = 'bold 26px monospace';
      ctx.fillText('> Computer science student', 58, 315);
      ctx.fillText('> Building for the web', 58, 361);
      if (this.portrait.complete && this.portrait.naturalWidth) {
        ctx.drawImage(this.portrait, 606, 116, 352, 352);
      }
      ctx.globalAlpha = 0.45;
      ctx.fillRect(42, 500, 940, 1);
      ctx.globalAlpha = 1;
      ctx.font = 'bold 24px monospace';
      ctx.fillText('bala4256t / SHINOBI WORKSTATION', 58, 531);
      ctx.font = '22px monospace';
      ctx.fillText('>> Scroll to explore, or type "help" to begin', 58, 577);
    } else {
      ctx.font = '21px monospace';
      ctx.fillText(this.title.slice(0, 58), 42, 88);
      if (this.portrait.complete && this.portrait.naturalWidth) {
        // Keep the avatar in the header while commands use the full text area.
        ctx.drawImage(this.portrait, 868, 15, 100, 100);
      }
      this.pages[this.page]?.forEach((line, i) => ctx.fillText(line, 42, 133 + i * 23));
    }
    ctx.font = '20px monospace';
    ctx.fillText(
      `PAGE ${this.page + 1}/${this.pages.length}   ·   help: commands   ·   gui: normal site`,
      42,
      640,
    );
    const prompt = `${this.shell.cwd} $ ${this.input.value}`;
    const lines = wrapText(prompt, 65);
    ctx.fillText(lines.at(-1) || '', 42, 677);
    if (document.activeElement === this.input) {
      const x = 42 + Array.from(lines.at(-1) || '').length * 12;
      ctx.fillRect(x + 3, 678, 11, 21);
    }
    this.revision++;
  }
  destroy() {
    clearInterval(this.timer);
    this.portrait.onload = null;
    this.portrait.onerror = null;
  }
}
