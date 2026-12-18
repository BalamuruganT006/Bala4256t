import {
  projects,
  projectMarkdown,
  projectPath,
  resume,
  resumeMarkdown,
  sectionMarkdown,
} from '../content';
export function normalizePath(path: string, cwd = '/'): string {
  const parts: string[] = [];
  for (const p of (path.startsWith('/') ? path : `${cwd}/${path}`).split('/')) {
    if (!p || p === '.') continue;
    if (p === '..') parts.pop();
    else parts.push(p);
  }
  return '/' + parts.join('/');
}
export class FileSystem {
  readonly files: Map<string, string>;
  constructor(entries: Record<string, string>) {
    this.files = new Map(Object.entries(entries).map(([p, v]) => [normalizePath(p), v]));
  }
  isDirectory(path: string): boolean {
    const p = normalizePath(path);
    return p === '/' || [...this.files.keys()].some((k) => k.startsWith(p + '/'));
  }
  read(path: string): string {
    const p = normalizePath(path);
    const value = this.files.get(p);
    if (value === undefined) throw new Error(`File not found: ${p}`);
    return value;
  }
  list(path: string): string[] {
    const p = normalizePath(path);
    if (!this.isDirectory(p)) throw new Error(`Directory not found: ${p}`);
    const prefix = p === '/' ? '/' : p + '/';
    return [
      ...new Set(
        [...this.files.keys()]
          .filter((k) => k.startsWith(prefix))
          .map((k) => {
            const rest = k.slice(prefix.length);
            return rest.split('/')[0] + (rest.includes('/') ? '/' : '');
          }),
      ),
    ].sort();
  }
}
export function createFileSystem(): FileSystem {
  return new FileSystem({
    '/about.md': sectionMarkdown.about,
    '/resume.md': resumeMarkdown,
    '/contact.md': sectionMarkdown.contact,
    '/experience.md': sectionMarkdown.experience,
    '/education.md': sectionMarkdown.education,
    ...Object.fromEntries(
      projects.filter((p) => !p.excluded).map((p) => [projectPath(p), projectMarkdown(p)]),
    ),
    ...Object.fromEntries(
      resume.skills.map((s, i) => [
        `/skills/${['frontend', 'backend', 'tools'][i]}.md`,
        `# ${s.name}\n\n${s.items.map((item) => `- ${item}`).join('\n')}`,
      ]),
    ),
  });
}
