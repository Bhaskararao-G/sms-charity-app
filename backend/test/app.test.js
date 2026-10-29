import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/app.js';

let server;
let baseUrl;
before(async () => {
  await new Promise((resolve) => { server = app.listen(0, '127.0.0.1', resolve); });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));
test('health endpoint reports API availability', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'ok');
});
test('campaign endpoint supplies valid demo campaign data', async () => {
  const response = await fetch(`${baseUrl}/api/campaigns`);
  assert.equal(response.status, 200);
  const { data } = await response.json();
  assert.ok(data.length > 0);
  for (const campaign of data) {
    assert.ok(campaign.id && campaign.title && campaign.currency);
    assert.ok(campaign.goal > 0 && campaign.raised >= 0);
  }
});
test('unknown API routes return JSON with a 404 status', async () => {
  const response = await fetch(`${baseUrl}/api/missing`);
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'API endpoint not found' });
});
