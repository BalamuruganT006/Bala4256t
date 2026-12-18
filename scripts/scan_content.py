"""Read-only source inspection. All output stays inside this portfolio."""
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(os.environ.get('PORTFOLIO_SOURCE', str(ROOT.parent)))
SKIP = {'.git', '.agents', '.codex', '.claude', '.next', 'node_modules', 'venv', '.venv', 'vendor', 'dist', 'build', '__pycache__', '.pytest_cache', 'data', 'artifacts', 'results'}

def read(p):
    b = p.read_bytes()
    return b.decode('utf-16' if b.startswith((b'\xff\xfe', b'\xfe\xff')) else 'utf-8-sig', errors='replace')

def scan():
    inventory = []
    for folder in sorted(SOURCE.iterdir(), key=lambda p: p.name.lower()):
        if not folder.is_dir() or folder.resolve() == ROOT or folder.name.startswith('.'):
            continue
        docs, manifests, images, structure = [], [], [], []
        for base, dirs, files in os.walk(folder):
            relative = Path(base).relative_to(folder)
            depth = len(relative.parts)
            dirs[:] = sorted(d for d in dirs if d not in SKIP and not d.startswith('.')) if depth < 3 else []
            if depth <= 1:
                structure.extend(str((relative / d).as_posix()) + '/' for d in dirs)
            for name in sorted(files):
                p = Path(base) / name
                rel = p.relative_to(folder).as_posix()
                if name.lower().startswith('readme') and p.suffix.lower() in {'.md', '.txt', ''}:
                    docs.append((rel, read(p)))
                if name in {'package.json', 'pyproject.toml', 'requirements.txt', 'pom.xml', 'Cargo.toml'}:
                    manifests.append((rel, read(p)))
                if re.search(r'(screenshot|preview|screen[-_])', rel, re.I) and p.suffix.lower() in {'.png', '.jpg', '.webp', '.jpeg'}:
                    images.append(rel)
        deps = set()
        for name, body in manifests:
            if name.endswith('package.json'):
                try:
                    m = json.loads(body)
                    deps.update(m.get('dependencies', {}).keys())
                except ValueError:
                    pass
            else:
                deps.update(re.findall(r'(?m)^([a-zA-Z][\w-]+)(?:[>=<~!\[]|$)', body))
        text = '\n'.join(t for _, t in docs)
        lines = [l.strip() for l in text.splitlines() if l.strip() and not l.startswith(('```', '[!', '![', '<', '|'))]
        heading = next((l.lstrip('# ').strip() for l in lines if l.startswith('# ')), folder.name)
        description = next((l for l in lines if not l.startswith(('#', '-', '*', '>', '[')) and len(l) > 40 and not re.search(r'(password|secret|credential|token)', l, re.I)), 'TODO: Add a verified project description.')
        urls = sorted(set(u.rstrip(').,') for u in re.findall(r'https?://[^\s<>"\)]+', text) if not any(x in u for x in ['github.com', 'githubusercontent.com', 'shields.io', 'localhost', '127.0.0.1'])))
        inventory.append({'folder': folder.name, 'name': heading, 'description': description[:500], 'dependencies': sorted(deps), 'structure': structure[:35], 'readmes': [n for n, _ in docs], 'manifests': [n for n, _ in manifests], 'screenshots': images[:20], 'urlsMentioned': urls[:20], 'featureEvidence': [l for l in lines if l.startswith(('- ', '* ')) and len(l) < 230 and not re.search(r'(password|secret|credential|token|pip |npm |git )', l, re.I)][:10]})
    (ROOT / 'src/data').mkdir(parents=True, exist_ok=True)
    (ROOT / 'src/data/inventory.json').write_text(json.dumps(inventory, indent=2, ensure_ascii=False) + '\n', encoding='utf8')
    print('Scanned ' + str(len(inventory)) + ' local candidate folders; wrote inventory.json.')

if __name__ == '__main__':
    scan()
