import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.TEST_BASE_URL;

const VILLAGE_ID =
  'a1000000-0000-4000-8000-000000010005';

const SOURCE_ID =
  'b1000000-0000-4000-8000-000000002017';

const options = { skip: !BASE_URL };

test('Imported village is accessible by UUID', options, async () => {
  const response = await fetch(
    `${BASE_URL}/api/v1/villages/${VILLAGE_ID}`
  );

  assert.equal(response.status, 200);

  const village = await response.json();

  assert.equal(village.id, VILLAGE_ID);
  assert.equal(village.nameEn, 'Zububa');
  assert.ok(Array.isArray(village.populations));
});

test('Historical population retains its source', options, async () => {
  const response = await fetch(
    `${BASE_URL}/api/v1/villages/${VILLAGE_ID}/populations`
  );

  assert.equal(response.status, 200);

  const populations = await response.json();

  const record = populations.find(
    p => p.year === 2017 && p.sourceId === SOURCE_ID
  );

  assert.ok(record);
  assert.equal(record.villageId, VILLAGE_ID);
  assert.equal(record.source.id, SOURCE_ID);
  assert.ok(Number.isInteger(record.value));
  assert.ok(record.value >= 0);
});

test('Village search returns the imported village', options, async () => {
  const response = await fetch(
    `${BASE_URL}/api/v1/villages?search=Zububa`
  );

  assert.equal(response.status, 200);

  const result = await response.json();

  assert.ok(
    result.data.some(v => v.id === VILLAGE_ID)
  );
});

test('Invalid village identifier returns 400', options, async () => {
  const response = await fetch(
    `${BASE_URL}/api/v1/villages/invalid-id`
  );

  assert.equal(response.status, 400);
});

test('Nonexistent village returns 404', options, async () => {
  const response = await fetch(
    `${BASE_URL}/api/v1/villages/00000000-0000-4000-8000-000000000000`
  );

  assert.equal(response.status, 404);
});

test('Population endpoint rejects nonexistent village', options, async () => {
    const response = await fetch(
        `${BASE_URL}/api/v1/villages/00000000-0000-4000-8000-000000000000/populations`
    );

    assert.equal(response.status, 404);
});

test('Entries endpoint rejects nonexistent village', options, async () => {
    const response = await fetch(
        `${BASE_URL}/api/v1/villages/00000000-0000-4000-8000-000000000000/entries`
    );

    assert.equal(response.status, 404);
});

test('Existing village entries endpoint returns an array', options, async () => {
    const response = await fetch(
        `${BASE_URL}/api/v1/villages/${VILLAGE_ID}/entries`
    );

    assert.equal(response.status, 200);
    assert.ok(Array.isArray(await response.json()));
});
