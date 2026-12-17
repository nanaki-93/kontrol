import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import { LessonArchitectureDiagram } from './diagrams';
import { LessonProse } from './structured-lesson';
import { readingPublication, type PrintCollection, type PrintLesson } from './reading';

type Publication = ReturnType<typeof readingPublication>;

function PrintPages({ title, introduction, articles }: Publication) {
  return <div className="reading-print">
    {title && <header>
      <p className="print-label">Kontrol · {articles.length} {articles.length === 1 ? 'lesson' : 'lessons'}</p>
      <h1>{title}</h1>
      {introduction && <LessonProse text={introduction} />}
      <h2>Contents</h2>
      <ol>{articles.map((article, i) => <li key={i}>
        <a href={'#print-lesson-' + i}>{article.title}</a>
      </li>)}</ol>
    </header>}
    {articles.map((article, i) => <article id={'print-lesson-' + i} key={i}>
      {title && <p className="print-label">{article.chapter ?? title} · Lesson {i + 1}</p>}
      <h1>{article.title}</h1>
      {article.introduction && <LessonProse text={article.introduction} />}
      {article.sections.map((section, index) => <section key={index}>
        <h2>{section.heading}</h2>
        {section.body && <LessonProse text={section.body} />}
        {section.code && <pre><code>{section.code}</code></pre>}
        {section.diagram && <LessonArchitectureDiagram objectiveKey={article.objectiveKey} title={article.title}
          topicID={article.topicID} explanation={article.explanation} />}
      </section>)}
      {!!article.sources.length && <footer>
        <h2>Sources</h2>
        <ul>{article.sources.map(source => <li key={source.url}><a href={source.url}>{source.url}</a></li>)}</ul>
      </footer>}
    </article>)}
  </div>;
}

export function printingReading() {
  return document.body.classList.contains('printing-reading');
}

/** Only the requested edition is mounted for print. Leave the reader and its scroll position intact. */
export function PrintReading({ lessons, collection }: { lessons: readonly PrintLesson[]; collection?: PrintCollection }) {
  const [publication, setPublication] = useState<Publication | null>(null);
  useEffect(() => {
    if (!publication) return;
    const finish = () => setPublication(null);
    document.body.classList.add('printing-reading');
    window.addEventListener('afterprint', finish, { once: true });
    try {
      window.print();
    } catch {
      finish();
    }
    return () => {
      window.removeEventListener('afterprint', finish);
      document.body.classList.remove('printing-reading');
    };
  }, [publication]);

  return <>
    <button type="button" className="text-link" disabled={!lessons.length}
      onClick={() => setPublication(readingPublication(lessons, collection))}>
      <Printer size={15} aria-hidden="true" /> Print / Save as PDF
    </button>
    {publication && createPortal(<PrintPages {...publication} />, document.body)}
  </>;
}
