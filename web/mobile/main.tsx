import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, Check, Circle, ExternalLink, LibraryBig, Smartphone, WifiOff } from 'lucide-react';
import { createAccess, type Access, type Controls } from './access';
import type { Article, Course, Library } from './mobile-library';
import { readProgress, resume, sequence, setStatus, type Progress } from './progress';
import { LessonProse, StructuredWorkedExampleView } from '../src/modules/learning/structured-lesson';
import { LessonConceptVisual } from '../src/modules/learning/lesson-concept-visual';
import { hiragameHome } from '../src/modules/learning/hiragame';
import { learningHref, learningRoute } from '../src/modules/learning/navigation';
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import '../src/styles/learning.css';
import './phone.css';

const courseLink = (course: string) => learningHref({ view: 'paths', course });
const lessonLink = (course: string, lesson: string) => learningHref({ course, lesson });
const root = createRoot(document.getElementById('root')!);

function Brand() {
  return <a className="phone-brand" href="#home"><img src="/favicon.svg" width="30" height="30" alt="" />Kontrol <span>Learning</span></a>;
}

function Welcome({ access, controls }: { access: Access; controls?: Controls }) {
  return <main className="welcome">
    <Brand />
    <div className="cover">
      <BookOpen size={32} strokeWidth={1.6} aria-hidden="true" />
      <h1>Your reading library</h1>
      <p>Private access for one Google account. Progress stays on this device.</p>
      {access.mode === 'signin' && <button className="primary" onClick={() => void controls?.login()}>Continue with Google <ArrowRight /></button>}
      {access.mode === 'checking' && <p role="status">Checking access…</p>}
      {access.mode === 'locked' && <div className="choices"><button className="primary" onClick={() => void controls?.check()}>Retry</button>
        <button onClick={() => void controls?.logout()}>Sign out</button></div>}
      {'message' in access && access.message && <p role="alert">{access.message}</p>}
    </div>
    <JapaneseLink />
  </main>;
}

function JapaneseLink({ article }: { article?: Article }) {
  const match = article?.japanese;
  if (article && !match) return null;
  return <a className="japanese" href={match?.href ?? hiragameHome} rel="noopener noreferrer" target="_blank">
    <span className="kana" lang="ja">あ</span><span><b>{match?.label ?? 'Japanese with Hiragame'}</b>
      <small>{match ? 'Workplace Japanese · Hiragame' : 'Open your Japanese study plan'}</small></span><ExternalLink size={17} />
  </a>;
}

type ReaderAccess = Extract<Access, { mode: 'reading' }>;
type Update = (fn: (p: Progress) => Progress) => void;

function Reader({ course, article, progress, update }: {
  course: Course; article: Article; progress: Progress; update: Update;
}) {
  const id = article.id;
  const list = sequence(course), position = list.indexOf(id);
  const available = (key: string) => !progress.skipped.includes(key);
  const prev = list.slice(0, position).findLast(available), next = list.slice(position + 1).find(available);
  const [saved, setSaved] = useState(progress.sections[id] ?? 0);
  const read = progress.read.includes(id), skipped = !available(id);
  useEffect(() => {
    if (!skipped) update(p => ({ ...p, course: course.id, last: { ...p.last, [course.id]: id } }));
    if (read || skipped) return;
    let frame = 0;
    const track = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const section = article.sections.findLastIndex((_, i) =>
          (document.getElementById('s' + i)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.35);
        if (section > 0) update(p => p.sections[id] === section ? p : { ...p, sections: { ...p.sections, [id]: section } });
      });
    };
    window.addEventListener('scroll', track, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', track); };
  }, [id, course.id, read, skipped]);

  const jump = (i: number) => { document.getElementById('s' + i)?.scrollIntoView(); setSaved(0); };
  return <article className="lesson-reader">
    <a className="back" href={courseLink(course.id)}><ChevronLeft />{course.title}</a>
    <div className="meta">Lesson {position + 1} of {list.length} · {article.minutes} min {read ? ' · Read' : skipped ? ' · Skipped' : ''}</div>
    <h1>{article.title}</h1>
    <LessonProse text={article.introduction} />
    {saved > 0 && !read && <button className="resume" onClick={() => jump(saved)}>Resume at {article.sections[saved]?.heading} <ArrowRight /></button>}
    <details><summary>In this lesson</summary>
      {article.sections.map((part, i) => <button className="outline-row" key={i} onClick={() => jump(i)}>{i+1}. {part.heading}</button>)}
    </details>
    {article.sections.map((part, i) => <section id={'s' + i} className="reader-section" key={i}>
      <h2>{part.heading}</h2>
      {part.body && <LessonProse text={part.body} />}
      {part.code && <StructuredWorkedExampleView workedExample={part.code} />}
      {part.diagram && <LessonConceptVisual visual={article.visual} />}
    </section>)}
    {!!article.sources.length && <details><summary>Sources</summary>
      {article.sources.map(s => <a className="outline-row" key={s.url} href={s.url} rel="noopener noreferrer" target="_blank">{s.label}</a>)}
    </details>}
    <div className="actions">
      <button className="primary" onClick={() => update(p => setStatus(p, id, read || skipped ? 'unread' : 'read'))}>
        {read ? 'Mark unread' : skipped ? 'Restore lesson' : 'Mark as read'}
      </button>
      {!read && !skipped && <button onClick={() => update(p => setStatus(p, id, 'skip'))}>Skip for now</button>}
    </div>
    <nav className="turn-page" aria-label="Lesson navigation">
      {prev && <a href={lessonLink(course.id, prev)}><ChevronLeft />Previous</a>}
      {next ? <a href={lessonLink(course.id, next)}>Next lesson <ChevronRight /></a> : <a href={courseLink(course.id)}>Back to course</a>}
    </nav>
    <JapaneseLink article={article} />
  </article>;
}

function CoursePage({ course, library, progress }: { course: Course; library: Library; progress: Progress }) {
  const next = resume(course, progress);
  return <>
    <a className="back" href="#courses"><ChevronLeft />All courses</a>
    <h1>{course.title}</h1>
    {['system-design', 'design-mastery'].includes(course.id) && <div className="choices">
      <a aria-current={course.id === 'system-design' ? 'page' : undefined} href={courseLink('system-design')}>Introduction · 9</a>
      <a aria-current={course.id === 'design-mastery' ? 'page' : undefined} href={courseLink('design-mastery')}>Full course · 25</a>
    </div>}
    <p>{course.introduction}</p>
    {next && <a className="primary" href={lessonLink(course.id, next)}>{progress.last[course.id] ? 'Continue reading' : 'Start reading'}<ArrowRight /></a>}
    {course.chapters.map(ch => <section key={ch.title}>
      <h2>{ch.title}</h2>
      {ch.lessons.map(id => {
        const a = library.articles.find(article => article.id === id)!;
        const done = progress.read.includes(id);
        return <a className="line" key={id} href={lessonLink(course.id, id)}>
          {done ? <Check aria-label="Read" /> : <Circle aria-label="Unread" />}
          <span>{a.title}<small>{progress.skipped.includes(id) ? 'Skipped · ' : ''}{a.minutes} min</small></span>
          <ChevronRight />
        </a>;
      })}
    </section>)}
  </>;
}

function Shelf({ library, progress }: { library: Library; progress: Progress }) {
  const [query, setQuery] = useState('');
  const needle = query.trim().toLowerCase();
  const paths = library.courses.filter(c => c.id !== 'system-design');
  const results = library.articles.filter(a => a.title.toLowerCase().includes(needle));
  return <>
    <h1>Courses</h1>
    <input type="search" placeholder="Find a lesson by title" aria-label="Find a lesson by title" value={query} onChange={e => setQuery(e.target.value)} />
    {needle ? results.length ? results.map(a => {
      const course = library.courses.find(c => sequence(c).includes(a.id))!;
      return <a key={a.id} className="line" href={lessonLink(course.id, a.id)}><span>{a.title}<small>{course.title}</small></span><ChevronRight /></a>;
    }) : <p>No matching lessons.</p> : paths.map(c => {
      const ids = sequence(c);
      return <a className="line" key={c.id} href={courseLink(c.id)}><span>{c.title}
        <small>{ids.filter(id => progress.read.includes(id)).length} of {ids.length} read{c.id === 'design-mastery' && ' · Short version available'}</small></span><ChevronRight /></a>;
    })}
  </>;
}

function Device({ access, controls, expires, setExpires }: {
  access: ReaderAccess; controls: Controls; expires?: number; setExpires: (expires?: number) => void;
}) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function change() {
    setBusy(true);
    setMessage('');
    try {
      if (expires) {
        await controls.remove();
        setExpires(undefined);
        if (access.offline) await controls.check();
      } else {
        if (!('serviceWorker' in navigator)) throw new Error();
        await Promise.race([navigator.serviceWorker.ready, new Promise((_, reject) => setTimeout(reject, 15000))]);
        setExpires(await controls.download());
      }
    } catch { setMessage('Could not update the download. Check your connection and available browser storage.'); }
    finally { setBusy(false); }
  }
  return <>
    <h1>This device</h1>
    <h2>Offline reading</h2>
    <p>Only save on a trusted device. Anyone who can unlock it may see the downloaded lessons. Access lasts up to seven days between online checks.</p>
    {expires && <p role="status">Available until {new Date(expires).toLocaleString()}.</p>}
    <button className="primary" disabled={busy} onClick={() => void change()}>{expires ? 'Remove download' : 'Save lessons offline'}</button>
    {message && <p role="alert">{message}</p>}
    <h2>Reading progress</h2>
    <p>Saved in this browser only. Signing out removes the download and keeps your place. Clearing site data removes both.</p>
    <button className="quiet" disabled={busy} onClick={() => void controls.logout()}>Sign out</button>
  </>;
}

function LibraryApp({ access, controls }: { access: ReaderAccess; controls: Controls }) {
  const { library } = access;
  const [expires, setExpires] = useState(access.expires);
  const key = 'kontrol-phone:progress:v1:' + access.uid;
  const [hash, setHash] = useState(location.hash);
  const [initial] = useState(() => {
    try { return { progress: readProgress(localStorage.getItem(key), library), writable: true }; }
    catch { return { progress: readProgress(null, library), writable: false }; }
  });
  const [progress, setProgress] = useState(initial.progress);
  const [writable, setWritable] = useState(initial.writable);
  useEffect(() => {
    const change = () => setHash(location.hash);
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [hash]);
  useEffect(() => {
    if (writable && progress !== initial.progress) {
      try { localStorage.setItem(key, JSON.stringify(progress)); }
      catch { setWritable(false); }
    }
  }, [progress]);
  const route = learningRoute(hash);
  const course = library.courses.find(c => c.id === route.course);
  const article = course && sequence(course).includes(route.lesson ?? '') ? library.articles.find(a => a.id === route.lesson) : undefined;
  const current = library.courses.find(c => c.id === progress.course) ?? library.courses[0];
  const lessons = sequence(current);
  const nextID = resume(current, progress);
  const next = library.articles.find(a => a.id === nextID);
  const page = hash === '#device' ? 'device' : hash === '#courses' || course ? 'courses' : 'home';
  return <>
    <header className="phone-top"><Brand />{access.offline && <span><WifiOff size={15} /> Offline</span>}</header>
    <main>
      {!writable && <p role="alert">Storage unavailable. Your existing record is untouched. Changes will last for this session.</p>}
      {article && course ? <Reader key={hash} course={course} article={article} progress={progress} update={setProgress} />
        : course ? <CoursePage course={course} library={library} progress={progress} />
        : page === 'courses' ? <Shelf library={library} progress={progress} />
        : page === 'device' ? <Device access={access} controls={controls} expires={expires} setExpires={setExpires} />
        : <>
          <div className="cover">
            <div className="meta">{next ? progress.last[current.id] ? 'Continue reading' : 'Start here' : 'Reading summary'}</div>
            <h1>{next?.title ?? current.title}</h1>
            <a className="course-name" href={courseLink(current.id)}>{current.title} <ChevronRight size={16} /></a>
            <p>{lessons.filter(id => progress.read.includes(id)).length} of {lessons.length} read{next && ' · ' + next.minutes + ' min'}</p>
            {next ? <a className="primary" href={lessonLink(current.id, next.id)}>Read lesson <ArrowRight /></a>
              : <a className="primary" href={courseLink(current.id)}>View course <ArrowRight /></a>}
          </div>
          <h2>Japanese</h2><JapaneseLink />
          <h2>Your library</h2>
          <a className="line" href="#courses"><LibraryBig /><span>Browse courses<small>{library.articles.length} lessons</small></span><ChevronRight /></a>
          <a className="line" href="#device"><Smartphone /><span>Offline reading<small>{expires ? 'Saved on this device' : 'Download for a trusted device'}</small></span><ChevronRight /></a>
        </>}
    </main>
    <nav className="phone-tabs" aria-label="Learning">
      <a href="#home" aria-current={page === 'home' ? 'page' : undefined}><BookOpen />Read</a>
      <a href="#courses" aria-current={page === 'courses' ? 'page' : undefined}><LibraryBig />Courses</a>
      <a href="#device" aria-current={page === 'device' ? 'page' : undefined}><Smartphone />Device</a>
    </nav>
  </>;
}

let controls: Controls | undefined;
function show(access: Access) {
  root.render(<div className="phone">{access.mode === 'reading' && controls
    ? <LibraryApp key={access.uid} controls={controls} access={access} />
    : <Welcome access={access} controls={controls} />}</div>);
}
if ('serviceWorker' in navigator) void navigator.serviceWorker.register('/sw.js').catch(() => undefined);
show({ mode: 'checking' });
void fetch('/firebase-web.json').then(res => res.json()).then(config => {
  if (!config?.apiKey || config.authDomain !== location.hostname) throw new Error('Missing deployment configuration');
  controls = createAccess(config, show);
}).catch(() => show({ mode: 'disabled', message: 'This build has no sign-in configuration for this site.' }));
