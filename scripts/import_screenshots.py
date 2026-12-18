"""Optimize reviewed browser captures; never reads or writes source projects."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
captures = ROOT / 'tmp/site-captures'
manifest_path = ROOT / 'scripts/project-images.json'
manifest = json.loads(manifest_path.read_text(encoding='utf8')) if manifest_path.exists() else {}
destination = ROOT / 'public/images/projects'
destination.mkdir(parents=True, exist_ok=True)
for capture in json.loads((captures / 'captures.json').read_text(encoding='utf8')):
    project_id = capture['id']
    if not project_id or any(c not in 'abcdefghijklmnopqrstuvwxyz0123456789-' for c in project_id):
        raise ValueError('Invalid project ID')
    image = Image.open(captures / (project_id + '.png')).convert('RGB')
    image.thumbnail((1280, 800))
    image.save(destination / (project_id + '.webp'), 'WEBP', quality=86, method=6)
    manifest[project_id] = {'src':'/images/projects/' + project_id + '.webp', 'sourceUrl':capture['sourceUrl'], 'capturedAt':capture['capturedAt'], 'kind':capture.get('kind', 'live'), 'width':image.width, 'height':image.height}
manifest_path.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf8')
print('Imported project pictures: ' + ', '.join(manifest))
