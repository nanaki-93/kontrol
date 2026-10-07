import { test } from 'node:test';
import { withAPI } from './web/tests/helpers.ts';
import { getDiscovery } from './web/server/news/discovery.ts';

test('debug', async () => {
  await withAPI(async ({ request, store }) => {
    const initial = await (await request('/news')).json();
    const i = initial.discovery.preferences.interests[0];
    const legacy = { ...i, query: 'Japan' };
    const stored = getDiscovery(store);
    stored.preferences.interests = [legacy];
    store.set('newsDiscovery', stored);
    const rejectedSearch = await request('/news/discover', 'POST', { mode: 'search' });
    console.log(rejectedSearch.status, await rejectedSearch.json());
  });
});
