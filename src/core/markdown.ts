export type Inline = {
  text: string;
  style: 'plain' | 'bold' | 'italic' | 'code' | 'link';
  href?: string;
};
export type Block = {
  type: 'heading' | 'paragraph' | 'list' | 'code';
  level?: number;
  spans: Inline[];
};
export function safeUrl(url: string): string | null {
  if (Array.from(url).some((c) => c.charCodeAt(0) <= 32 || c === '\\')) return null;
  if (/^(https?:\/\/|mailto:)/i.test(url)) return url;
  if (/^\/(?!\/)/.test(url)) return url;
  return null;
}
export function inline(text: string): Inline[] {
  const tokens = /(\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  const result: Inline[] = [];
  let end = 0;
  for (const m of text.matchAll(tokens)) {
    if (m.index! > end) result.push({ text: text.slice(end, m.index), style: 'plain' });
    const href = m[3] && safeUrl(m[3]);
    result.push(
      m[2]
        ? { text: m[2], style: href ? 'link' : 'plain', ...(href ? { href } : {}) }
        : { text: m[4] || m[5] || m[6], style: m[4] ? 'code' : m[5] ? 'bold' : 'italic' },
    );
    end = m.index! + m[0].length;
  }
  if (end < text.length) result.push({ text: text.slice(end), style: 'plain' });
  return result;
}
export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let fenced = false;
  for (const line of source.replace(/\r/g, '').split('\n')) {
    if (line.startsWith('```')) {
      fenced = !fenced;
      continue;
    }
    if (fenced) {
      blocks.push({ type: 'code', spans: [{ text: line, style: 'code' }] });
      continue;
    }
    if (!line.trim()) continue;
    const h = /^(#{1,6})\s+(.*)/.exec(line);
    const l = /^\s*(?:[-*]|\d+\.)\s+(.*)/.exec(line);
    blocks.push({
      type: h ? 'heading' : l ? 'list' : 'paragraph',
      ...(h ? { level: h[1].length } : {}),
      spans: inline(h ? h[2] : l ? l[1] : line),
    });
  }
  return blocks;
}
export function renderMarkdown(source: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  let list: HTMLUListElement | null = null;
  for (const b of parseMarkdown(source)) {
    if (b.type !== 'list') list = null;
    const element = document.createElement(
      b.type === 'heading'
        ? `h${b.level}`
        : b.type === 'list'
          ? 'li'
          : b.type === 'code'
            ? 'pre'
            : 'p',
    );
    for (const span of b.spans) {
      const child = document.createElement(
        span.style === 'link'
          ? 'a'
          : span.style === 'bold'
            ? 'strong'
            : span.style === 'italic'
              ? 'em'
              : span.style === 'code'
                ? 'code'
                : 'span',
      );
      child.textContent = span.text;
      if (span.href) {
        child.setAttribute('href', span.href);
        if (span.href.startsWith('http')) child.setAttribute('rel', 'noopener noreferrer');
      }
      element.append(child);
    }
    if (b.type === 'list') {
      if (!list) {
        list = document.createElement('ul');
        fragment.append(list);
      }
      list.append(element);
    } else fragment.append(element);
  }
  return fragment;
}
export const plainMarkdown = (source: string) =>
  parseMarkdown(source)
    .map(
      (b) =>
        `${b.type === 'list' ? '• ' : ''}${b.spans.map((s) => s.text + (s.href ? ` <${s.href}>` : '')).join('')}`,
    )
    .join('\n\n');
