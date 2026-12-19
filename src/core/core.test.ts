import { describe, it, expect } from 'vitest';
import { createFileSystem, FileSystem, normalizePath } from './vfs';
import { parseMarkdown, plainMarkdown, safeUrl } from './markdown';
import { paginate, wrapText } from './layout';
import { Shell, tokenize } from './shell';
import { featured } from '../content';

describe('virtual file system', () => {
  it('normalizes relative paths and cannot escape root', () => {
    expect(normalizePath('../../../contact.md', '/projects/games')).toBe('/contact.md');
    expect(normalizePath('./games/../web-apps', '/projects')).toBe('/projects/web-apps');
  });
  it('lists immediate unique children and reports missing files', () => {
    const fs = new FileSystem({
      '/a/one.md': 'one',
      '/a/b/two.md': 'two',
      '/a/b/three.md': 'three',
    });
    expect(fs.list('/a')).toEqual(['b/', 'one.md']);
    expect(() => fs.read('/missing')).toThrow('File not found');
    expect(() => fs.list('/a/one.md')).toThrow('Directory not found');
  });
  it('generates resume, project categories and skill files', () => {
    const fs = createFileSystem();
    expect(fs.read('/about.md')).toContain('Balamurugan');
    expect(fs.list('/projects')).toEqual(['games/', 'other/', 'web-apps/']);
    expect(fs.read('/projects/web-apps/tvk.md')).toContain('Ward Complaint Portal');
    expect(fs.list('/skills')).toContain('frontend.md');
  });
  it('keeps Space Shooter first in both content modes', () =>
    expect(featured[0].id).toBe('space-shooter'));
});
describe('Markdown', () => {
  it('handles headings lists emphasis code and safe links', () => {
    const b = parseMarkdown(
      '# Heading\n\n- **Bold** and *italic*\n\n[demo](https://example.com)\n```ts\n<script>unsafe</script>\n```',
    );
    expect(b.map((b) => b.type)).toEqual(['heading', 'list', 'paragraph', 'code']);
    expect(b[1].spans.some((s) => s.style === 'bold')).toBe(true);
    expect(b[1].spans.some((s) => s.style === 'italic')).toBe(true);
    expect(b[3].spans[0].text).toBe('<script>unsafe</script>');
  });
  it('blocks executable schemes, protocol-relative links and backslash URLs', () => {
    for (const u of [
      'javascript:alert(1)',
      'data:text/html,test',
      '//evil.test',
      '/\\evil.test',
      '/x\n',
    ])
      expect(safeUrl(u)).toBeNull();
    expect(safeUrl('/resume/bala_resume.pdf')).toBe('/resume/bala_resume.pdf');
    expect(parseMarkdown('[bad](javascript:evil)')[0].spans[0]).toEqual({
      text: 'bad',
      style: 'plain',
    });
  });
  it('retains link targets in terminal output', () =>
    expect(plainMarkdown('[Demo](https://example.com)')).toContain('https://example.com'));
});
describe('text layout', () => {
  it('wraps words, long tokens, blank lines and unicode', () => {
    expect(wrapText('one two three', 7)).toEqual(['one two', 'three']);
    expect(wrapText('abcdefgh', 3)).toEqual(['abc', 'def', 'gh']);
    expect(wrapText('a\n\nb', 3)).toEqual(['a', '', 'b']);
    expect(wrapText('🚀🚀🚀', 2)).toEqual(['🚀🚀', '🚀']);
  });
  it('paginates without dropping text', () => {
    const lines = wrapText('abc def ghi jkl', 3);
    expect(paginate(lines, 2)).toEqual([
      ['abc', 'def'],
      ['ghi', 'jkl'],
    ]);
    expect(paginate([], 5)).toEqual([[]]);
  });
  it('rejects invalid dimensions', () => {
    expect(() => wrapText('x', 0)).toThrow();
    expect(() => paginate(['x'], -1)).toThrow();
  });
});
describe('command parser', () => {
  it('supports quotes and reports unclosed quotes', () => {
    expect(tokenize('open "Frame in Goa"')).toEqual(['open', 'Frame in Goa']);
    expect(() => tokenize("cat 'bad")).toThrow('Unclosed quote');
  });
  it('navigates, reads and handles errors without losing cwd', () => {
    const shell = new Shell(createFileSystem());
    shell.execute('cd /projects/games');
    expect(shell.execute('pwd').text).toBe('/projects/games');
    expect(shell.execute('ls').text).toContain('space-shooter.md');
    expect(shell.execute('cd missing').text).toContain('Directory not found');
    expect(shell.cwd).toBe('/projects/games');
    expect(shell.execute('cat ../../contact.md').text).toContain('bala4256t@gmail.com');
  });
  it('moves through history and restores the current draft', () => {
    const shell = new Shell(createFileSystem());
    shell.execute('help');
    shell.execute('pwd');
    expect(shell.historyMove(-1, 'pro')).toBe('pwd');
    expect(shell.historyMove(-1)).toBe('help');
    expect(shell.historyMove(1)).toBe('pwd');
    expect(shell.historyMove(1)).toBe('pro');
  });
  it('restores the welcome view without losing navigation or command history', () => {
    const shell = new Shell(createFileSystem());
    shell.execute('cd /projects/games');
    expect(shell.execute('welcome').effect).toEqual({ welcome: true });
    expect(shell.cwd).toBe('/projects/games');
    expect(shell.historyMove(-1)).toBe('welcome');
    expect(shell.complete('wel')).toEqual(['welcome']);
    expect(shell.execute('help').text).toContain('welcome');
  });
  it('completes commands, absolute and relative paths, projects and themes', () => {
    const shell = new Shell(createFileSystem());
    expect(shell.complete('pro')).toEqual(['projects']);
    expect(shell.complete('cat /abo')).toEqual(['cat /about.md']);
    expect(shell.complete('open tv')).toEqual(['open tvk']);
    expect(shell.complete('theme a')).toEqual(['theme amber']);
    shell.execute('cd projects');
    expect(shell.complete('cd g')).toEqual(['cd games/']);
  });
  it('produces shared UI effects and implements requested commands', () => {
    const s = new Shell(createFileSystem());
    expect(s.execute('open tvk').effect).toEqual({ section: 'projects', project: 'tvk' });
    expect(s.execute('theme amber').effect?.theme).toBe('amber');
    expect(s.execute('gui').effect?.gui).toBe(true);
    expect(s.execute('resume').effect?.download).toBe('/resume/bala_resume.pdf');
    expect(s.execute('clear').effect?.clear).toBe(true);
    for (const c of ['about', 'projects', 'skills', 'experience', 'education', 'contact'])
      expect(s.execute(c).effect?.section).toBe(c);
    expect(s.execute('sudo').text).toContain('biscuit');
    expect(s.execute('rm -rf /').text).toContain('Unknown command');
    expect(s.execute('constructor').text).toContain('Unknown command');
    expect(s.execute('toString').text).toContain('Unknown command');
  });
});
