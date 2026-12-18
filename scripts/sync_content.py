"""Regenerate content without modifying source projects or calling any network API."""
import json
import os
import re
import shutil
from pathlib import Path
import pdfplumber
from scan_content import ROOT, scan

def write(name, value):
    (ROOT / 'src/data' / name).write_text(json.dumps(value, indent=2, ensure_ascii=False) + '\n', encoding='utf8')

scan()
inventory = json.loads((ROOT / 'src/data/inventory.json').read_text(encoding='utf8'))
curation = json.loads((ROOT / 'scripts/content-curation.json').read_text(encoding='utf8'))
profile_settings = json.loads((ROOT / 'scripts/profile-settings.json').read_text(encoding='utf8'))
images_path = ROOT / 'scripts/project-images.json'
project_images = json.loads(images_path.read_text(encoding='utf8')) if images_path.exists() else {}
projects = []
for item in inventory:
    overrides = curation.get(item['folder'], {})
    deps = item['dependencies']
    category = 'Web App' if any(d in deps for d in ['react','next','express','flask','Flask','fastapi']) else 'Other'
    project = {'id': re.sub(r'[^a-z0-9]+', '-', item['folder'].lower()).strip('-'), 'name': item['name'], 'description': item['description'], 'category': category, 'tech': deps, 'features': [], 'featured': False, 'excluded': False, 'topProject':False, 'repoUrl':None, 'liveUrl': None, 'screenshots': item['screenshots'], 'source': {'folder': item['folder'], 'files': item['readmes'] + item['manifests']}, 'todo': 'TODO: Confirm ownership, description and public links before featuring.'}
    project.update(overrides)
    if project['featured']:
        project['todo'] = 'TODO: Add a verified screenshot.' + ('' if project['liveUrl'] else ' TODO: Add a verified live/demo URL.')
    projects.append(project)

resume_path = Path(os.environ.get('PORTFOLIO_RESUME', r'C:\Users\Hinata\Downloads\bala_resume.pdf'))
with pdfplumber.open(resume_path) as pdf:
    text = '\n'.join(p.extract_text() or '' for p in pdf.pages)
    links = [a.get('uri', '') for p in pdf.pages for a in p.hyperlinks]
    preview = ROOT / 'tmp/pdfs'
    preview.mkdir(parents=True, exist_ok=True)
    pdf.pages[0].to_image(resolution=100).save(preview / 'resume.png')

headings = ['Summary','Education','Skills','Projects','Experience & Open Source','Achievements','Certifications']
def section(name):
    pattern = r'(?:^|\n)' + re.escape(name) + r'\n(.*?)(?=\n(?:' + '|'.join(re.escape(h) for h in headings) + r')\n|\Z)'
    match = re.search(pattern, text, re.S)
    return match.group(1).strip() if match else 'TODO: Missing ' + name

def bullet_text(value):
    return re.sub(r'\s+', ' ', value.replace('•', '').strip())

def split_items(value):
    items, current, depth = [], '', 0
    for c in value:
        depth += (1 if c == '(' else -1 if c == ')' else 0)
        if c == ',' and depth == 0:
            if current.strip(): items.append(current.strip())
            current = ''
        else: current += c
    if current.strip(): items.append(current.strip())
    return items

def parse_skills(value):
    matches = list(re.finditer(r'(?m)^([^\n:]+):\s*', value))
    return [{'name': m.group(1).strip(), 'items': split_items(re.sub(r'\s+', ' ', value[m.end():matches[i+1].start() if i+1 < len(matches) else len(value)]))} for i,m in enumerate(matches)] or [{'name':'TODO: Review skill format','items':[value]}]

def parse_experience(value):
    lines=value.splitlines()
    groups=[]
    for line in lines:
        if ' — ' in line:
            groups.append([line, []])
        elif groups: groups[-1][1].append(line)
    result=[]
    for heading, body in groups:
        role, organization=heading.split(' — ',1)
        duration_match=re.search(r'\s+(\d+\s+(?:days|months|years))$', organization)
        duration=duration_match.group(1) if duration_match else ''
        if duration_match: organization=organization[:duration_match.start()]
        parts=organization.split(', ',1)
        result.append({'role':role,'organization':parts[0],'location':parts[1] if len(parts)>1 else '', 'duration':duration, 'dates':'TODO: Add experience dates','description':bullet_text(' '.join(body))})
    return result or [{'role':'TODO: Review experience format','organization':'TODO','location':'','duration':'','dates':'TODO: Add dates','description':value}]

def parse_education(value):
    lines=[l.strip() for l in value.splitlines() if l.strip()]
    result=[]
    for i in range(0,len(lines)-1,2):
        qualification=lines[i].replace(' (Pursuing)','')
        institution, _, status=lines[i+1].partition(' | ')
        if '(Pursuing)' in lines[i]: status='Pursuing · '+status
        result.append({'qualification':qualification,'institution':institution,'status':status,'dates':''})
    return result or [{'qualification':'TODO: Review education format','institution':value,'status':'TODO','dates':'TODO: Add dates'}]

resume = {
    'name': ' '.join(w.title()+('.' if len(w)==1 else '') for w in text.splitlines()[0].strip().split()),
    'summary': re.sub(r'\s+', ' ', section('Summary')),
    'contact': {'email': next((u[7:] for u in links if u.startswith('mailto:')), 'TODO: Add email'), 'github': next((u for u in links if 'github.com/' in u), 'TODO: Add GitHub link'), 'linkedin': next((u for u in links if 'linkedin.com/' in u), 'TODO: Add LinkedIn link')},
    'skills': [
        {'name':'Front end','items':['HTML','CSS','JavaScript (ES6+, DOM, async/await, fetch, promises)','React (props, conditional rendering, events)']},
        {'name':'Back end & data','items':['Node.js','Express','Python','MongoDB (learning)','REST APIs (Pinata)']},
        {'name':'Web3, cloud & tools','items':['Solidity','RWA tokenization','AWS (cloud fundamentals)','Google OR-Tools','Git','GitHub']}
    ],
    'experience':[
        {'role':'Cloud Computing Intern','organization':'Thiran 360 AI','location':'Gobichettipalayam','duration':'15 days','dates':'TODO: Add internship dates','description':'Learned cloud fundamentals and practised hosting and accessing assets on AWS through hands-on sessions and live demos.'},
        {'role':'Open Source Contributor','organization':'freeCodeCamp','location':'','duration':'','dates':'TODO: Add contribution date','description':'Had a pull request merged into the official curriculum, clarifying documentation and instructions for JavaScript Object.hasOwn().'}
    ],
    'education':[
        {'qualification':'B.E. Computer Science and Engineering','institution':'K S R College of Engineering, Tiruchengode','status':'Pursuing · CGPA 6.9 up to 6th semester','dates':'TODO: Add attendance and graduation dates'},
        {'qualification':'HSC','institution':'Shri Vidhya Bharathi Matric Higher Secondary School','status':'75.6%','dates':'TODO: Add completion year'}
    ],
    'certifications':[{'name':section('Certifications'),'date':'TODO: Add issue date and credential URL'}],
    'achievements':['Space Shooter won the Shardeum track prize of $25 at Hack with GDG Season-03.'],
    'downloadUrl':'/resume/bala_resume.pdf',
    'source':{'file':str(resume_path), 'sections':headings},
    'todos':['Confirm current study status; resume dates are unspecified.','Add internship, education and certification dates.','Add deployment links for resume-only projects.']
}
# Parse the current sections on every run; retain raw evidence for review when formats change.
resume['skills'] = parse_skills(section('Skills'))
resume['experience'] = parse_experience(section('Experience & Open Source'))
resume['education'] = parse_education(section('Education'))
resume['achievements'] = [bullet_text(section('Achievements').split('•',1)[-1])]
resume['summary'] = re.sub(r',?\s*CGPA\s*:?\s*[\d.]+', '', resume['summary'])
for entry in resume['education']:
    entry['status'] = re.sub(r'CGPA\s*:?\s*[\d.]+(?:\s*\(up to [^)]+\))?', '', entry['status']).strip(' ·,|')
hidden_qualifications = {q.casefold() for q in profile_settings['hideQualifications']}
resume['education'] = [entry for entry in resume['education'] if entry['qualification'].casefold() not in hidden_qualifications]
website_ids = list(dict.fromkeys(profile_settings['websiteProjectIds']))
website_projects = {p['id']:p for p in projects}
if any(project_id not in website_projects or website_projects[project_id]['category'] != 'Web App' or website_projects[project_id]['excluded'] for project_id in website_ids):
    raise ValueError('Review profile-settings.json: website count contains missing, excluded or non-web projects.')
resume['websiteCount'] = len(website_ids)
resume['websiteProjectIds'] = website_ids
resume['summary'] = re.sub(r'\bBuilt\s+\d+\+?\s+web projects\b', f"Built {len(website_ids)} websites", resume['summary'])
for name, category, tech, description in [
    ('Space Shooter','Game',['React','Solidity','Shardeum Testnet'],'Decentralized Web3 game deployed on the Shardeum Testnet.'),
    ('π-tracer','Other',['Python','sys.settrace'],'Interactive Python execution visualizer for step-by-step backend debugging.'),
    ('FellowSync','Web App',['React','HTML','CSS','JavaScript'],'Student community platform with multi-page React UI contributions.'),
    ('Blocksmiths','Web App',['HTML','CSS','JavaScript'],'Blockchain document upload and verification system with multi-page front-end contributions.')
]:
    if name not in section('Projects'):
        continue
    projects.append({'id':re.sub(r'[^a-z0-9]+','-',name.lower()).strip('-'), 'name':name,'category':category,'tech':tech,'description':description,'features':[description],'featured':name=='Space Shooter','excluded':False,'liveUrl':None,'screenshots':[],'source':{'folder':None,'files':['resume: Projects']},'role':'Solo Developer' if name=='Space Shooter' else 'Developer' if name=='π-tracer' else 'Frontend Contributor','todo':'TODO: Locate local source, screenshot and verified deployment URL.'})
for project in projects:
    project['topProject'] = project['id'] == 'space-shooter'
    project['preview'] = project_images.get(project['id'])
    if project['preview']:
        if not (ROOT / 'public' / project['preview']['src'].lstrip('/')).is_file():
            raise ValueError('Missing project screenshot: ' + project['preview']['src'])
        if project['preview']['kind'] == 'live':
            project['liveUrl'] = project['preview']['sourceUrl']
        project['todo'] = project['todo'].replace('TODO: Add a verified screenshot.', '').replace(' TODO: Add a verified live/demo URL.', '').strip()
        if project['id'] == 'space-shooter':
            project['todo'] = 'TODO: Locate local source.'
write('projects.json', projects)
write('resume.json', resume)
(ROOT / 'public/resume').mkdir(parents=True, exist_ok=True)
shutil.copyfile(resume_path, ROOT / 'public/resume/bala_resume.pdf')
projects.sort(key=lambda p: 0 if p['id'] == 'space-shooter' else 1 if p['id'] == 'tvk' else 2)
write('projects.json', projects)
featured = [p for p in projects if p['featured']]
plan = '''# bala4256t portfolio plan

## Source and boundaries
The user approved D:/code as the Windows equivalent of /project. Build in the existing, otherwise empty D:/code/portfolio root. Source projects remain read-only. No git commands, GitHub API calls or GitHub requests are used. The profile URL is a contact link only. Live-site pictures are captured from owner project deployments when a verified URL is available; GitHub requests are blocked during capture. Projects without a working public deployment use clearly labelled screenshots from isolated copies under tmp/local-previews; source folders remain untouched. Optimized WebP images and capture provenance are stored locally.

## Content discovery
Resume: C:/Users/Hinata/Downloads/bala_resume.pdf, parsed with pdfplumber, including embedded contact hyperlinks. Extracted summary, experience, education, skills, certifications, achievements and contact information. A copy is available for download. CGPA, phone and HSC details are omitted from the displayed profile and public content JSON at the owner's request; raw resume sections are not bundled. The original downloadable PDF is unchanged. The owner selected seven named websites for the summary count; scripts/profile-settings.json records the exact project IDs, excluding games, portfolios, templates and duplicate folders. Space Shooter is ranked first and TVK second in both modes.

Project scanning is bounded to three nested directory levels, skipping dependencies, caches, datasets and generated artifacts. inventory.json records README/manifests, dependencies, folder structure, screenshot paths and URLs mentioned; URLs are unverified and are not automatically treated as demos. projects.json classifies every candidate. Unclear ownership remains a TODO; third-party/template repositories and an existing portfolio are excluded from featured work. No existing code or branding is reused.

## Featured selection
'''
plan += '\n'.join('- **'+p['name']+'** ('+p['category']+'): '+p['description'] for p in featured)
plan += '''

Space Shooter is the top project and Ward Complaint Portal is second, explicitly selected by the owner. The TVK repository URL was supplied by the user and stored as a link without contacting GitHub. Other selections balance a resume-backed photo tool, constraint solver, Web3 game, visual learning app, procedural game and practical web applications. Space Shooter has resume evidence but no identified local folder. The owner confirmed that blockter-game-m8uv.vercel.app is Space Shooter's deployment, and the live page identifies itself as Space Shooter. Frame in Goa's live URL was also supplied by the owner. The supplied Hostel Mess Attendance URL returned HTTP 404, so it uses a local preview rather than an error-page picture or a broken live link. Forge in Fire and FECTRA have no public deployment and use local previews. AlgoFlow, Forge in Fire, Hostel Mess Attendance and FECTRA have local implementation evidence; exact contribution remains a visible TODO. Screenshot references hosted on GitHub are never fetched. Existing TVK administrative screenshots are not published. Cards and expanded details show actual captures recorded in scripts/project-images.json, with Live Site / Local Preview labels. Skeduler's working public URL was discovered in the local existing portfolio metadata.

## Original design
An instrument-panel aesthetic: warm paper, ink, rust-orange accents, ruled project cards, a cream procedural bala4256t workstation, and green/amber/white phosphor. Large editorial typography and an accessible conventional page surround a lazy-loaded 3D terminal. No assets, code, text or branding are copied from the reference site.

## Milestones
1. Data extraction: reviewed JSON, inventory, original resume download and this plan.
2. In-memory file system and shell: normalized paths, history, completion, all requested commands, shared section/project state.
3. Safe Markdown renderer and monospace wrapping/pagination; use rendered text for the CRT and semantic HTML for normal mode.
4. Procedural Three.js computer: bevelled housing, curved screen CanvasTexture, CRT shader, animated keyboard, original 2.6-second startup orbit/dolly, power-on aperture, scroll-linked pose and parallax. An accessible readiness loader offers Start Workstation and normal-site skip controls. Desktop wheel easing and section reveals preserve native keyboard/touch/terminal scrolling and respect reduced motion.
5. Semantic normal mode: complete shared content, project filters/details, sections, resume and contacts; mobile 2D terminal.
6. Reduced motion, focus handling, WebGL fallback, SEO, disposal, lint, formatting, unit tests and production build.

## Missing information / TODO
- Dates for education, internship and certification; current study status.
- Verified demo/source URLs and screenshots for projects without them.
- Confirm ownership and exact contributions for local projects not named on the resume.
- Resolve Crisesfication1 / S2.O / Solution variants before featuring.
- Locate Space Shooter, π-tracer, FellowSync and Blocksmiths source folders.
- Set the production canonical URL and OpenGraph absolute image URL before deployment.
- Content synchronization re-scans local files and parses current PDF sections, skills, experience and education. The parsers follow this resume's format; review them if its structure changes. Resume-only project descriptions use reviewed mappings.
'''
plan += '\n## All scanned candidates\n\n' + '\n'.join('- '+p['source']['folder']+' — '+p['category']+(' (excluded from featured work)' if p['excluded'] else '') for p in projects if p['source']['folder']) + '\n'
(ROOT / 'PLAN.md').write_text(plan, encoding='utf8')
print('Wrote projects.json, resume.json, inventory.json and PLAN.md. Featured: ' + ', '.join(p['name'] for p in featured))
