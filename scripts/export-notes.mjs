// Exports a session's presenter notes to Markdown, for reading on a second screen or on paper
// while the slides are screen-shared. Usage: node scripts/export-notes.mjs [start HH:MM]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const SOURCE = 'src/app/sessions/talk/talk.session.ts';
const OUTPUT = 'docs/talk-speaker-notes.md';
const [startHour, startMinute] = (process.argv[2] ?? '18:00').split(':').map(Number);

const source = readFileSync(SOURCE, 'utf8');
const sessionTitle = source.match(/^ {2}title: '([^']+)'/m)?.[1] ?? 'Talk';

// Each slide object starts with "id:" at six spaces of indentation.
const slides = source
  .split(/\n {6}id: '/)
  .slice(1)
  .map((block) => ({
    id: block.slice(0, block.indexOf("'")),
    title: block.match(/\n {6}title: (['"])(.*?)\1,/)?.[2] ?? '',
    minutes: Number(block.match(/\n {6}minutes: (\d+),/)?.[1] ?? 0),
    notes: block.match(/\n {6}notes: `([\s\S]*?)`,/)?.[1].trim() ?? '',
  }));

const clock = (offset) => {
  const total = startHour * 60 + startMinute + offset;
  return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

/** Keeps numbered steps together as a list; every other line becomes its own paragraph. */
const toMarkdown = (notes) =>
  notes
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .reduce((text, line, index, all) => {
      const numbered = (l) => /^\d+\.\s/.test(l);
      const separator = index === 0 ? '' : numbered(line) && numbered(all[index - 1]) ? '\n' : '\n\n';
      return text + separator + line;
    }, '');

let elapsed = 0;
const sections = slides.map((slide, index) => {
  const from = clock(elapsed);
  elapsed += slide.minutes;
  return `## ${index + 1}. ${slide.title}\n\n**${from}–${clock(elapsed)}** · ${slide.minutes} min\n\n${toMarkdown(slide.notes)}`;
});

const header = `# ${sessionTitle} · speaker notes

Generated from \`${SOURCE}\` with \`npm run notes\`. Edit the notes there, not here.

Start ${clock(0)} · ${elapsed} minutes · → or Space: next step · ←: step back · Reset demo restores a slide.

**Before you start:** click **Restart**, tune in the title last, and have Angular DevTools ready for slide "See the graph for real".`;

mkdirSync('docs', { recursive: true });
writeFileSync(OUTPUT, `${header}\n\n${sections.join('\n\n---\n\n')}\n`);
console.log(`Wrote ${slides.length} slides (${elapsed} min) to ${OUTPUT}`);
