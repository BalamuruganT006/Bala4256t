import projectData from './data/projects.json';
import resumeData from './data/resume.json';

export const resume = resumeData;
export type Project = (typeof projectData)[number];
export const projects = projectData as Project[];
export const featured = projects.filter((p) => p.featured && !p.excluded);
export const projectPath = (p: Project) =>
  `/projects/${p.category === 'Game' ? 'games' : p.category === 'Web App' ? 'web-apps' : 'other'}/${p.id}.md`;
export const projectMarkdown = (p: Project) =>
  `# ${p.name}\n\n${p.description}\n\n## Stack\n${p.tech.join(', ')}\n\n## Features\n${p.features.map((f) => `- ${f}`).join('\n')}\n\n${p.liveUrl ? `[Live demo](${p.liveUrl})\n` : ''}${p.repoUrl ? `[Source repository](${p.repoUrl})\n\n` : ''}${p.role ? `Contribution: ${p.role}\n\n` : ''}${p.todo}`;
export const sectionMarkdown: Record<string, string> = {
  about: `# ${resume.name}\n\n${resume.summary}\n\n## Achievements\n${resume.achievements.map((a) => `- ${a}`).join('\n')}`,
  projects: `# Projects\n\n${featured.map((p) => `## ${p.name}\n${p.description}\n\n${p.tech.join(' · ')}\n\nUse: open ${p.id}`).join('\n\n')}`,
  skills: `# Skills\n\n${resume.skills.map((s) => `## ${s.name}\n${s.items.map((i) => `- ${i}`).join('\n')}`).join('\n\n')}`,
  experience: `# Experience\n\n${resume.experience.map((e) => `## ${e.role} — ${e.organization}\n${e.duration}\n\n${e.description}\n\n${e.dates}`).join('\n\n')}`,
  education: `# Education\n\n${resume.education.map((e) => `## ${e.qualification}\n${e.institution}\n\n${e.status}\n\n${e.dates}`).join('\n\n')}\n\n## Certifications\n${resume.certifications.map((c) => `${c.name}\n\n${c.date}`).join('\n\n')}`,
  contact: `# Contact\n\n[Email](mailto:${resume.contact.email})\n\n${resume.contact.email}\n\n[GitHub](${resume.contact.github})\n\n[LinkedIn](${resume.contact.linkedin})`,
};
export const resumeMarkdown = Object.values(sectionMarkdown).join('\n\n');
