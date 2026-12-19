import { projects, projectMarkdown, resume, sectionMarkdown } from '../content';
import { FileSystem, normalizePath } from './vfs';
export const commands = [
  'help',
  'welcome',
  'ls',
  'cd',
  'cat',
  'pwd',
  'clear',
  'open',
  'about',
  'projects',
  'skills',
  'experience',
  'education',
  'contact',
  'resume',
  'theme',
  'gui',
  'sudo',
];
export type Effect = {
  section?: string;
  project?: string;
  theme?: string;
  gui?: boolean;
  download?: string;
  clear?: boolean;
  welcome?: boolean;
};
export type ShellResult = { text: string; effect?: Effect };
export function tokenize(input: string): string[] {
  const result: string[] = [];
  let token = '',
    quote = '',
    active = false;
  for (const c of input.trim()) {
    if (quote) {
      if (c === quote) quote = '';
      else token += c;
      active = true;
    } else if (c === '"' || c === "'") {
      quote = c;
      active = true;
    } else if (/\s/.test(c)) {
      if (active) {
        result.push(token);
        token = '';
        active = false;
      }
    } else {
      token += c;
      active = true;
    }
  }
  if (quote) throw new Error('Unclosed quote');
  if (active) result.push(token);
  return result;
}
export class Shell {
  cwd = '/';
  history: string[] = [];
  private cursor = 0;
  private draft = '';
  constructor(readonly fs: FileSystem) {}
  historyMove(direction: number, current = ''): string {
    if (this.cursor === this.history.length) this.draft = current;
    this.cursor = Math.max(0, Math.min(this.history.length, this.cursor + direction));
    return this.history[this.cursor] ?? this.draft;
  }
  complete(input: string): string[] {
    const pieces = input.split(/\s+/);
    const last = pieces.pop() || '';
    if (!pieces.length) return commands.filter((c) => c.startsWith(last));
    if (pieces[0] === 'open')
      return projects
        .filter((p) => !p.excluded && p.id.startsWith(last))
        .map((p) => `open ${p.id}`);
    if (pieces[0] === 'theme')
      return ['green', 'amber', 'white'].filter((t) => t.startsWith(last)).map((t) => `theme ${t}`);
    const slash = last.lastIndexOf('/');
    const dir = slash >= 0 ? last.slice(0, slash + 1) : '';
    const prefix = last.slice(slash + 1);
    try {
      return this.fs
        .list(normalizePath(dir || '.', this.cwd))
        .filter((x) => x.startsWith(prefix))
        .map((x) => [...pieces, dir + x].join(' '));
    } catch {
      return [];
    }
  }
  execute(input: string): ShellResult {
    if (input.trim()) {
      this.history.push(input);
      this.cursor = this.history.length;
    }
    try {
      const [command, ...args] = tokenize(input);
      const arg = args.join(' ');
      if (!command) return { text: '' };
      if (command === 'welcome')
        return {
          text: "Hi there,\n\nI'm Balamurugan T.\nWelcome to my personal workstation.\nType help to get started.",
          effect: { welcome: true },
        };
      if (command === 'help')
        return {
          text: `# bala4256t command reference\n\n${commands.join(' · ')}\n\nls [path] · cd <path> · cat <file> · open <project-id>\ntheme green|amber|white · resume downloads PDF\n\n↑/↓ history · Tab completion · PageUp/PageDown pages\nEscape releases the screen. gui opens normal browsing.`,
        };
      if (command === 'pwd') return { text: this.cwd };
      if (command === 'ls')
        return { text: this.fs.list(normalizePath(arg || '.', this.cwd)).join('\n') };
      if (command === 'cd') {
        const next = normalizePath(arg || '/', this.cwd);
        if (!this.fs.isDirectory(next)) throw new Error(`Directory not found: ${next}`);
        this.cwd = next;
        return { text: next };
      }
      if (command === 'cat') {
        if (!arg) throw new Error('Usage: cat <file>');
        const file = normalizePath(arg, this.cwd);
        const project = projects.find((p) => file.endsWith(`/${p.id}.md`));
        const section = file === '/resume.md' ? 'about' : file.split('/')[1]?.replace('.md', '');
        return {
          text: this.fs.read(file),
          effect: project
            ? { section: 'projects', project: project.id }
            : Object.hasOwn(sectionMarkdown, section)
              ? { section }
              : file.startsWith('/skills/')
                ? { section: 'skills' }
                : undefined,
        };
      }
      if (command === 'clear') return { text: '', effect: { clear: true } };
      if (command === 'open') {
        const project = projects.find(
          (p) => !p.excluded && (p.id === arg || p.name.toLowerCase() === arg.toLowerCase()),
        );
        if (!project) throw new Error('Unknown project. Use projects or open + Tab.');
        return {
          text: projectMarkdown(project),
          effect: { section: 'projects', project: project.id },
        };
      }
      if (Object.hasOwn(sectionMarkdown, command))
        return { text: sectionMarkdown[command], effect: { section: command } };
      if (command === 'resume')
        return {
          text: 'Downloading the original resume PDF.',
          effect: { download: resume.downloadUrl },
        };
      if (command === 'theme') {
        if (!['green', 'amber', 'white'].includes(arg))
          throw new Error('Usage: theme green|amber|white');
        return { text: `Phosphor: ${arg}`, effect: { theme: arg } };
      }
      if (command === 'gui') return { text: 'Normal browsing enabled.', effect: { gui: true } };
      if (command === 'sudo')
        return {
          text: 'Nice try. The only root here is the file system.\nHave a biscuit and try help.',
        };
      return { text: `Unknown command: ${command}. Try help.` };
    } catch (error) {
      return { text: error instanceof Error ? error.message : 'Command failed' };
    }
  }
}
