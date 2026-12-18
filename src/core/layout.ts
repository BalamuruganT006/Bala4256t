export function wrapText(text: string, columns: number): string[] {
  if (!Number.isInteger(columns) || columns < 1)
    throw new Error('Columns must be a positive integer');
  const result: string[] = [];
  for (const line of text.replace(/\r/g, '').split('\n')) {
    if (!line) {
      result.push('');
      continue;
    }
    let current = '';
    for (const word of line.split(/\s+/)) {
      const chars = Array.from(word);
      if (current && Array.from(current).length + chars.length + 1 > columns) {
        result.push(current);
        current = '';
      }
      if (chars.length > columns) {
        if (current) {
          result.push(current);
          current = '';
        }
        while (chars.length > columns) result.push(chars.splice(0, columns).join(''));
      }
      if (chars.length) current += (current ? ' ' : '') + chars.join('');
    }
    if (current) result.push(current);
  }
  return result;
}
export function paginate(lines: string[], rows: number): string[][] {
  if (!Number.isInteger(rows) || rows < 1) throw new Error('Rows must be a positive integer');
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += rows) pages.push(lines.slice(i, i + rows));
  return pages.length ? pages : [[]];
}
