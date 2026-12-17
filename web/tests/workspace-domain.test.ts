import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { canonicalURL, safeURL, calendarDay, articleSnapshotSchema, emptyWorkspace, workspaceSchema, groupStories, layoutPresets,
  learningPaths, nextLesson, relatedLessons, dueReviews, lessonDefinition, topicMasterySummary } from '../shared/workspace';
import { layoutSchema } from '../shared/schema';
import { initialLearning } from '../server/modules/learning';

test('saved links remove tracking without merging different offers or accepting executable URLs', () => {
  assert.equal(canonicalURL('https://example.com/job?utm_source=feed&id=1#top'), 'https://example.com/job?id=1');
  assert.notEqual(canonicalURL('https://example.com/job?id=1'), canonicalURL('https://example.com/job?id=2'));
  for (const url of ['javascript:alert(1)', 'file:///tmp/example', 'https://user:secret@example.com']) assert.equal(safeURL.safeParse(url).success, false);
  for (const date of ['2026-02-30', '2026-13-01', '2026-1-1']) assert.equal(calendarDay.safeParse(date).success, false);
  assert.equal(calendarDay.parse('2028-02-29'), '2028-02-29');
});
test('article snapshots validate source fields and workspace rejects canonical duplicates', () => {
  const at = '2026-10-03T00:00:00.000Z';
  const article = articleSnapshotSchema.parse({ title: 'Retrieved coverage', url: 'https://example.com/articles/story?a=1&b=2',
    source: 'Publisher', summary: 'Source excerpt.', publishedAt: null, fetchedAt: at });
  assert.equal(article.summaryKind, 'source'); assert.equal(article.publishedAt, null);
  for (const invalid of [{ title: '' }, { summaryKind: 'invented' }, { fetchedAt: 'invalid' },
    { url: 'https://user:secret@example.com/story' }, { summary: 'x'.repeat(50_001) }]) {
    assert.equal(articleSnapshotSchema.safeParse({ ...article, ...invalid }).success, false);
  }
  const state = emptyWorkspace(randomUUID());
  const record = { id: randomUUID(), article, savedAt: at, readAt: null, notes: 'Authored', updatedAt: at };
  state.articles = [record]; assert.equal(workspaceSchema.safeParse(state).success, true);
  state.articles.push({ ...record, id: randomUUID(), article: { ...article, url: 'https://example.com/articles/story?b=2&utm_source=fixture&a=1#top' } });
  assert.equal(workspaceSchema.safeParse(state).success, false);
});
test('briefing groups similar dated coverage but does not invent events for undated or unrelated stories', () => {
  const article = (title: string, url: string, publishedAt: string | null = '2026-10-03T00:00:00.000Z') => ({ title, url, publishedAt });
  const groups = groupStories([
    article('Acme releases new compiler with faster memory allocation', 'https://a.example/1'),
    article('Acme releases new compiler with faster memory allocation today', 'https://b.example/2'),
    article('Acme releases new compiler with faster memory allocation', 'https://a.example/1?utm_source=x'),
    article('Acme releases new compiler with faster memory allocation', 'https://c.example/3', null),
    article('Another company announces a new remote engineering role', 'https://d.example/4'),
  ]);
  assert.equal(groups.length, 3); assert.equal(groups[0].related.length, 1);
  assert.equal(groups[1].lead.publishedAt, null);
});
test('bounded briefing keeps late related sources and the same leading stories as full grouping', () => {
  const articles = Array.from({ length: 1000 }, (_, i) => ({ title: 'Language' + i + ' compiler' + i + ' release' + i + ' benchmark' + i,
    url: 'https://example.com/story/' + i, publishedAt: '2026-10-03T00:00:00.000Z' }));
  articles.push({ ...articles[0], url: 'https://related.example/coverage' });
  articles.push({ ...articles[0], url: 'https://related.example/coverage?utm_source=duplicate' });
  articles.push({ ...articles[1], url: 'https://undated.example/story', publishedAt: '2026-09-01T00:00:00.000Z' });
  const limited = groupStories(articles, 5);
  assert.deepEqual(limited, groupStories(articles).slice(0, 5));
  assert.equal(limited[0].related.length, 1);
  assert.equal(limited[1].related.length, 0);
});
test('learning paths reference real catalog objectives and every dashboard preset remains customizable', () => {
  const state = initialLearning();
  for (const path of learningPaths) {
    const profileFixture = emptyWorkspace(randomUUID());
    profileFixture.profile.pathID = path.id;
    assert.ok(workspaceSchema.safeParse(profileFixture).success, path.id);
    assert.ok(path.phases.length >= 2, path.id);
    assert.deepEqual(path.objectives, path.phases.flatMap(phase => phase.objectives), path.id);
    for (const objective of path.objectives) assert.ok(state.definitions.some(d => d.objectiveKey === objective), objective);
    assert.equal(new Set(path.objectives).size, path.objectives.length, path.id);
    for (const topic of path.focusTopics) assert.ok(state.topics.some(t => t.id === topic), topic);
  }
  for (const layout of Object.values(layoutPresets)) assert.equal(layoutSchema.safeParse(layout).success, true);
  const workspace = emptyWorkspace(randomUUID()); workspace.profile.topicIDs = ['security'];
  assert.equal(nextLesson(state, workspace)?.topicID, 'security');
  workspace.profile.pathID = 'system-design';
  assert.equal(nextLesson(state, workspace)?.objectiveKey, 'design.foundations.requirements-capacity');
  workspace.profile.pathID = 'devops-backend';
  assert.equal(nextLesson(state, workspace)?.objectiveKey, 'devops.network.request-diagnosis');
  workspace.profile.pathID = 'japan-senior-backend';
  assert.equal(nextLesson(state, workspace)?.objectiveKey, 'design.foundations.requirements-capacity');
  const japanPath = learningPaths.find(path => path.id === 'japan-senior-backend')!;
  assert.ok(japanPath.objectives.includes('java.spring.transaction-scope'));
  assert.ok(japanPath.objectives.includes('kotlin.backend.context-propagation'));
  for (const objective of learningPaths.find(path => path.id === 'devops-backend')!.objectives) {
    assert.ok(japanPath.objectives.some(item => item === objective), objective);
  }
  workspace.profile.pathID = 'go-production';
  assert.equal(nextLesson(state, workspace)?.objectiveKey, 'go.memory.slice-ownership');
  const goCourse = learningPaths.find(path => path.id === 'go-production')!;
  const engineeringCourse = learningPaths.find(path => path.id === 'engineering-depth')!;
  for (const lesson of state.definitions.filter(d => d.topicID === 'go' || d.topicID === 'engineering')) {
    assert.ok(goCourse.objectives.some(objective => objective === lesson.objectiveKey), lesson.objectiveKey);
    if (lesson.topicID === 'engineering') assert.ok(engineeringCourse.objectives.some(objective => objective === lesson.objectiveKey), lesson.objectiveKey);
  }
  assert.ok(goCourse.objectives.length <= 60, 'The course can be cloned into a custom study plan');
  workspace.profile.pathID = null;
  const kotlinSecond = state.definitions.filter(d => d.topicID === 'kotlin')[1];
  workspace.studyPlans.push({
    id: randomUUID(), title: 'Kotlin Japan Prep', targetRole: 'Senior Backend Engineer',
    targetDate: '2026-12-01', weeklyTarget: 4, topicIDs: ['kotlin', 'architecture'],
    lessonIDs: [kotlinSecond.id], notes: 'Focus on coroutines and RFCs', active: true,
    revision: randomUUID(), createdAt: '2026-10-01T00:00:00.000Z', updatedAt: '2026-10-01T00:00:00.000Z',
  });
  assert.equal(nextLesson(state, workspace)?.id, kotlinSecond.id);
  const summaries = topicMasterySummary(state, workspace, Date.parse('2026-10-01T00:00:00.000Z'));
  assert.equal(summaries.length, 10);
  const totals: Record<string, number> = { architecture: 23, go: 22, design: 24, devops: 15, engineering: 6, cs: 15, java: 13, kotlin: 9 };
  assert.ok(summaries.every(s => s.totalLessons === (totals[s.topicID] ?? 8) && s.completedLessons === 0 && s.stage === 'Start topic'));
  const started = state.definitions.find(d => d.topicID === 'go')!;
  state.progress.push({ lessonID: started.id, status: 'started', startedAt: '2026-10-02T00:00:00.000Z', lastOpenedAt: '2026-10-02T00:00:00.000Z', firstShownAt: null, completedAt: null, dismissedAt: null });
  assert.equal(nextLesson(state, workspace)?.id, kotlinSecond.id, 'a started Go lesson cannot redirect a Kotlin plan');
  workspace.studyPlans[0].active = false;
  assert.equal(nextLesson(state, workspace)?.id, started.id);
});
test('followed courses preserve authored order when the first lesson is outside discovery slots', () => {
  const state = initialLearning(), workspace = emptyWorkspace(randomUUID());
  workspace.profile.pathID = 'go-production';
  const course = learningPaths.find(path => path.id === 'go-production')!;
  const first = state.definitions.find(d => d.objectiveKey === course.objectives[0])!;
  const second = state.definitions.find(d => d.objectiveKey === course.objectives[1])!;
  assert.ok(!state.slots.some(slot => slot.lessonID === first.id), 'Fixture exercises a course step outside topic slots');
  const before = structuredClone(state);
  assert.equal(nextLesson(state, workspace)?.id, first.id);
  assert.deepEqual(state, before, 'Recommendation does not mutate progress');
  const at = '2026-10-28T01:00:00.000Z';
  state.progress.push({ lessonID: first.id, status: 'dismissed', firstShownAt: at, startedAt: null, completedAt: null, dismissedAt: at, lastOpenedAt: at });
  assert.equal(nextLesson(state, workspace)?.id, second.id);
});

test('deep CS course preserves an explicit reading sequence and the retired Japan career course no longer resolves', () => {
  const state = initialLearning(), workspace = emptyWorkspace(randomUUID());
  const course = learningPaths.find(path => path.id === 'computer-science-backend')!;
  assert.equal(course.objectives.length, 24);
  assert.deepEqual(new Set(course.objectives.filter(id => id.startsWith('cs.'))),
    new Set(state.definitions.filter(d => d.topicID === 'cs').map(d => d.objectiveKey)));
  workspace.profile.pathID = course.id;
  assert.ok(workspaceSchema.safeParse(workspace).success);
  for (const objective of course.objectives) {
    const next = nextLesson(state, workspace)!;
    assert.equal(next.objectiveKey, objective);
    const at = '2026-10-28T00:00:00.000Z';
    state.progress.push({ lessonID: next.id, status: 'completed', firstShownAt: at, startedAt: at,
      completedAt: at, dismissedAt: null, lastOpenedAt: at });
  }
  const japan = learningPaths.find(path => path.id === 'japan-senior-backend')!;
  assert.equal(japan.objectives.length, 40);
  assert.deepEqual(japan.phases[1].objectives, ['cs.network.tcp-flow-control', 'cs.database.mvcc-isolation', 'cs.database.isolation-levels',
    'cs.storage.wal-recovery', 'cs.distributed.fencing-leases']);
  // Catalog v12 removed the Japan career course: no course, topic, or lesson remains, and a saved
  // profile or backup that still follows it parses as following no course.
  assert.equal(learningPaths.some(path => (path.id as string) === 'japan-career-move'), false);
  assert.equal(learningPaths.some(path => (path.category as string) === 'career-move'), false);
  assert.equal(state.topics.some(topic => topic.id === 'career'), false);
  assert.equal(state.definitions.some(d => d.objectiveKey.startsWith('career.')), false);
  const retired = structuredClone(workspace) as unknown as { profile: { pathID: string | null } };
  retired.profile.pathID = 'japan-career-move';
  assert.equal(workspaceSchema.parse(retired).profile.pathID, null);
  const deep = learningPaths.find(path => path.id === 'backend-deep-dives')!;
  assert.equal(deep.objectives.length, 16);
  for (const objective of deep.objectives) assert.ok(learningPaths.some(path => path.id !== deep.id && path.objectives.some(item => item === objective)),
    'Deep dives also belong to a topic course: ' + objective);
});

test('skill suggestions use actual catalog topics and admit coverage gaps', () => {
  const state = initialLearning();
  assert.ok(relatedLessons(state, 'Go').every(d => d.topicID === 'go'));
  assert.ok(relatedLessons(state, 'Kotlin').every(d => d.topicID === 'kotlin'));
  assert.ok(relatedLessons(state, 'Architecture').some(d => d.topicID === 'architecture'));
  assert.ok(relatedLessons(state, 'System design').some(d => d.topicID === 'design'));
  assert.ok(relatedLessons(state, 'Performance').some(d => d.topicID === 'perf'));
  for (const term of ['Kubernetes', 'k8s', 'Terraform', 'Docker', 'AWS', 'CI/CD']) {
    const suggestions = relatedLessons(state, term);
    assert.ok(suggestions.length > 0, term);
    assert.ok(suggestions.every(d => d.topicID === 'devops'), term);
  }
  assert.ok(relatedLessons(state, 'Terraform').every(d => d.subtopicID === 'devops.terraform'));
  assert.equal(relatedLessons(state, 'Python').length, 0);
});
test('reviews respect pinned content, due times, and self-assessment without creating mastery', () => {
  const state = initialLearning(), workspace = emptyWorkspace(randomUUID()), lesson = state.definitions[0], at = '2026-10-01T00:00:00.000Z';
  state.progress.push({ lessonID: lesson.id, status: 'completed', completedAt: at, startedAt: at, firstShownAt: at, lastOpenedAt: at, dismissedAt: null });
  state.attempts.push({ id: randomUUID(), lessonID: lesson.id, contentVersion: 1, answerDraft: 'Original practice', revision: 1, solutionRevealedAt: at, selfCheckAcknowledgedAt: at, completedAt: at,
    pinnedContent: { envelopeVersion: 1, definition: { ...lesson, title: 'Pinned original' } }, completedContentSnapshot: null });
  assert.equal(dueReviews(state, workspace, Date.parse(at)).length, 0);
  assert.equal(dueReviews(state, workspace, Date.parse(at) + 86_400_000).length, 1);
  assert.equal(lessonDefinition(state, lesson.id)?.title, 'Pinned original');
  workspace.reviews.push({ lessonID: lesson.id, nextAt: '2026-10-09T00:00:00.000Z', history: [{ at: '2026-10-02T00:00:00.000Z', rating: 'confident', response: 'Recall answer' }] });
  assert.equal(dueReviews(state, workspace, Date.parse('2026-10-03T00:00:00.000Z')).length, 0);
  assert.equal(state.attempts[0].answerDraft, 'Original practice');
  assert.equal(workspaceSchema.safeParse(workspace).success, true);
  state.attempts[0].pinnedContent = null;
  assert.equal(lessonDefinition(state, lesson.id), undefined, 'Never substitute current catalog content for missing historical content');
  assert.equal(dueReviews(state, workspace, Date.parse('2026-10-20T00:00:00.000Z')).length, 0);
});

test('specialist courses have complete syllabuses and the short design route stays in the full course', () => {
  const sizes = { 'domain-design': 10, 'distributed-architecture': 12, 'spring-advanced': 10,
    'database-engineering': 12, 'software-patterns': 10, 'backend-testing': 8, 'cloud-cost': 8 };
  for (const [id, size] of Object.entries(sizes)) {
    assert.equal(learningPaths.find(p => p.id === id)?.objectives.length, size, id);
  }
  const full: readonly string[] = learningPaths.find(p => p.id === 'design-mastery')!.objectives;
  const short = learningPaths.find(p => p.id === 'system-design')!.objectives;
  assert.deepEqual(full.filter(key => short.some(k => k === key)), short);
});
