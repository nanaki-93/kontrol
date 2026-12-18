import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { learningPaths } from '../shared/workspace';
import { LESSON_VISUALS } from '../src/modules/learning/lesson-visuals';
import { japaneseReading } from '../src/modules/learning/hiragame';
import { lessonSources } from '../src/modules/learning/lesson-sources';
import { parseLibrary, type Library } from '../mobile/mobile-library';
import type { Definition } from '../shared/schema';

type Seed = Omit<Definition, 'provenance'> & { provenance: string };

/** Read only reviewed, bundled content. Never load the server, a backup or a workspace. */
export function projectLibrary(): Library {
  const seed: { version: number; lessons: Seed[] } = JSON.parse(
    readFileSync(new URL('../resources/starter-catalog.json', import.meta.url), 'utf8'));
  const byKey = new Map(seed.lessons.map(l => [l.objectiveKey, l.id]));
  return {
    format: 1, version: seed.version,
    courses: learningPaths.map(p => ({
      id: p.id, title: p.title, introduction: p.introduction,
      chapters: p.phases.map(phase => ({ title: phase.title, lessons: phase.objectives.map(key => byKey.get(key)!) })),
    })),
    articles: seed.lessons.map(({ id, title, objectiveKey, estimatedMinutes, reading, provenance }) => {
      if (!reading) throw new Error('Missing reading for ' + id);
      return { id, title, objectiveKey, minutes: estimatedMinutes, introduction: reading.introduction,
        sections: reading.sections.map(({ heading, body, diagram, code }) => ({ heading, body, diagram, code })),
        visual: LESSON_VISUALS[objectiveKey], japanese: japaneseReading(objectiveKey), sources: lessonSources(provenance) };
    }),
  };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const payload = JSON.stringify(projectLibrary());
  const library = parseLibrary(payload);
  const directory = new URL('../.mobile-private/', import.meta.url);
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  // One JSON string in RTDB avoids Firebase's key restrictions and sparse-array conversions.
  writeFileSync(new URL('library.json', directory), JSON.stringify(payload), { mode: 0o600 });
  console.log('Private library prepared outside Hosting:', library.articles.length, 'lessons,', library.courses.length, 'paths');
}
