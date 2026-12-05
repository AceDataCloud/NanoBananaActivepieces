const assert = require('node:assert/strict');
const test = require('node:test');
const { prepareRequest, invoke, normalizeResult } = require('../dist/src/lib/client.js');
const { generate, edit } = require('../dist/src/lib/actions.js');
const { httpClient } = require('../dist/src/lib/secure-http.js');
const contract = require('./fixtures/public-catalog.json');

test('model, ratio and resolution choices cover the public catalog', () => {
  for (const action of [generate, edit]) {
    assert.deepEqual(new Set(action.props.model.options.options.map(item => item.value)), new Set(contract.models));
    assert.deepEqual(new Set(action.props.aspect_ratio.options.options.map(item => item.value)), new Set(contract.ratios));
    assert.deepEqual(new Set(action.props.resolution.options.options.map(item => item.value)), new Set(contract.resolutions));
  }
  assert(contract.image_actions.includes('edit') && contract.task_actions.includes('retrieve_batch'));
});

test('edit preserves one or more references and does not force the original aspect ratio', () => {
  const request = prepareRequest('nano_banana_edit_image', { prompt: 'Add a hat', model: 'nano-banana-2.1',
    image_urls: '["https://example.test/one.png","http://example.test/two.jpg"]', count: 2, resolution: '4K' });
  assert.equal(request.path, '/nano-banana/images');
  assert.equal(request.readOnly, false);
  assert.deepEqual(request.body, { action: 'edit', model: 'nano-banana-2.1', prompt: 'Add a hat',
    image_urls: ['https://example.test/one.png', 'http://example.test/two.jpg'], count: 2, resolution: '4K', async: true });
  assert.equal(request.body.aspect_ratio, undefined);
  const data = prepareRequest('nano_banana_edit_image', { prompt: 'Recolor', image_urls: 'data:image/png;base64,aGVsbG8=', aspect_ratio: 'auto' });
  assert.deepEqual(data.body.image_urls, ['data:image/png;base64,aGVsbG8=']);
  assert.equal(data.body.aspect_ratio, 'auto');
});

test('invalid references, unsupported model resolutions and empty prompts are rejected before submission', () => {
  for (const image_urls of ['', 'not a URL', 'https://user:password@example.test/a.png', 'data:image/png;base64,!', '[]', '["https://example.test/a.png", 2]']) {
    assert.throws(() => prepareRequest('nano_banana_edit_image', { prompt: 'Edit', image_urls }));
  }
  for (const operation of ['nano_banana_generate_image','nano_banana_edit_image']) {
    for (const model of ['nano-banana','nano-banana:official','nano-banana-2-lite','nano-banana-2-lite:official']) {
      const input = { prompt: 'Edit', image_urls: operation.endsWith('edit_image') ? 'https://example.test/a.png' : undefined, model };
      assert.equal(prepareRequest(operation, { ...input, resolution: '1K' }).body.resolution, '1K');
      for (const resolution of ['2K', '4K']) {
        assert.throws(() => prepareRequest(operation, { ...input, resolution }), /1K only/);
      }
    }
  }
  assert.throws(() => prepareRequest('nano_banana_edit_image', { prompt: ' ', image_urls: 'https://example.test/a.png' }), /description/);
});

test('complete UTF-8 JSON request size is bounded before a creation call', async () => {
  const max = 45 * 1024 * 1024;
  const baseline = prepareRequest('nano_banana_generate_image', { prompt: 'x' });
  const fixedBytes = Buffer.byteLength(JSON.stringify(baseline.body), 'utf8') - 1;
  const prompt = '中' + 'x'.repeat(max - fixedBytes - 3);
  const exact = prepareRequest('nano_banana_generate_image', { prompt });
  assert.equal(Buffer.byteLength(JSON.stringify(exact.body), 'utf8'), max);
  const original = httpClient.sendRequest;
  let calls = 0;
  httpClient.sendRequest = async () => { calls++; return { status: 200, body: { task_id: 'unexpected' } }; };
  try {
    await assert.rejects(invoke('nano_banana_generate_image', { prompt: prompt + 'x' }, 'offline-test'), /encoded request exceeds 45 MiB/);
    const inline = 'data:image/png;base64,' + Buffer.alloc(9 * 1024 * 1024).toString('base64');
    await assert.rejects(invoke('nano_banana_edit_image', { prompt: 'Edit', image_urls: [inline, inline, inline, inline] }, 'offline-test'), /encoded request exceeds 45 MiB/);
    assert.equal(calls, 0);
  } finally { httpClient.sendRequest = original; }
});

test('one edit makes one request with no automatic retry', async () => {
  const original = httpClient.sendRequest, calls = [];
  httpClient.sendRequest = async request => { calls.push(request); return { status: 200, body: { task_id: 'edit-task' } }; };
  try {
    const result = await invoke('nano_banana_edit_image', { prompt: 'Make it blue', image_urls: 'https://example.test/a.png' }, 'offline-test');
    assert.equal(result.task_id, 'edit-task'); assert.equal(result.status, 'pending');
    assert.equal(calls.length, 1); assert.equal(calls[0].retries, 0);
    assert.equal(calls[0].body.action, 'edit'); assert.deepEqual(calls[0].body.image_urls, ['https://example.test/a.png']);
    httpClient.sendRequest = async request => { calls.push(request); throw Object.assign(new Error('limited'), { response: { status: 429 } }); };
    await assert.rejects(invoke('nano_banana_edit_image', { prompt: 'Edit', image_urls: 'https://example.test/a.png' }, 'offline-test'), /429/);
    assert.equal(calls.length, 2);
  } finally { httpClient.sendRequest = original; }
});

test('lookup rejects empty or mismatched tasks and does not leak previews', () => {
  assert.throws(() => normalizeResult({}, 'task', { retrieved: true }), /not found/);
  assert.throws(() => normalizeResult({ id: 'other', finished_at: null }, 'task', { retrieved: true }), /original task/);
  assert.throws(() => normalizeResult({ id: 'task', finished_at: 1, response: { task_id: 'other' } }, 'task', { retrieved: true }), /original task/);
  assert.throws(() => normalizeResult({ id: 'task', finished_at: 1, response: { success: true, data: [] } }, 'task', { retrieved: true }), /no final image/);
  const result = normalizeResult({ id: 'task', response: { task_id: 'task', data: [{ state: 'succeeded', image_url: 'https://example.test/preview.png' }] } }, 'task', { retrieved: true });
  assert.equal(result.status, 'pending'); assert.deepEqual(result.media_urls, []);
  assert.doesNotMatch(JSON.stringify(result), /preview\.png/);
});

test('batch lookup preserves requested order and identifies missing tasks without another creation', async () => {
  const original = httpClient.sendRequest, calls = [];
  httpClient.sendRequest = async request => { calls.push(request); return { status: 200, body: { items: [
    { id: 'second', finished_at: null, response: { data: [{ image_url: 'https://example.test/preview.png' }] } },
    null,
    { id: 'first', finished_at: 1, response: { task_id: 'first', success: true, data: [{ image_url: 'https://example.test/final.png' }] } },
  ] } }; };
  try {
    const result = await invoke('nano_banana_tasks_retrieve_batch', { ids: 'first, second\nmissing' }, 'offline-test');
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].body, { action: 'retrieve_batch', ids: ['first','second','missing'] });
    assert.deepEqual(result.data.map(item => [item.task_id, item.status]), [['first','succeeded'],['second','pending'],['missing','not_found']]);
    assert.equal(result.status, 'pending'); assert.deepEqual(result.media_urls, ['https://example.test/final.png']);
    assert.equal(result.data[2].error.code, 'not_found');
    assert.doesNotMatch(JSON.stringify(result), /preview\.png/);
    httpClient.sendRequest = async () => ({ status: 200, body: { items: [{ id: 'other', finished_at: null }] } });
    await assert.rejects(invoke('nano_banana_tasks_retrieve_batch', { ids: 'first' }, 'offline-test'), /original tasks/);
  } finally { httpClient.sendRequest = original; }
});

test('batch retains valid images and per-task reasons when another finished task has no image', async () => {
  const original = httpClient.sendRequest;
  httpClient.sendRequest = async () => ({ status: 200, body: { items: [
    { id: 'empty', finished_at: 1, trace_id: 'empty-trace', response: { task_id: 'empty', trace_id: 'empty-trace', success: true, data: [] } },
    { id: 'blocked', finished_at: 1, response: { task_id: 'blocked', success: false, error: { code: 'forbidden', message: 'private upstream detail' } } },
    { id: 'good', finished_at: 1, response: { task_id: 'good', success: true, data: [{ image_url: 'https://example.test/good.png' }] } },
  ] } });
  try {
    const result = await invoke('nano_banana_tasks_retrieve_batch', { ids: 'good,empty,blocked,missing' }, 'offline-test');
    assert.equal(result.status, 'partial'); assert.equal(result.success, false);
    assert.deepEqual(result.media_urls, ['https://example.test/good.png']);
    assert.deepEqual(result.data.map(item => [item.task_id, item.status]), [
      ['good', 'succeeded'], ['empty', 'failed'], ['blocked', 'failed'], ['missing', 'not_found'],
    ]);
    assert.deepEqual(result.data[1].error, { code: 'missing_image', message: 'The finished task did not return an image.' });
    assert.equal(result.data[1].trace_id, 'empty-trace');
    assert.equal(result.data[1].result, null); assert.equal(result.data[1].success, false);
    assert.deepEqual(result.data[2].error, { code: 'forbidden', message: 'The request was refused by the service.' });
    assert.equal(result.data[3].error.code, 'not_found');
    assert.doesNotMatch(JSON.stringify(result), /private upstream detail/);
    httpClient.sendRequest = async () => ({ status: 200, body: { items: [
      { id: 'opaque', finished_at: 1, response: { task_id: 'opaque', success: false, error: { code: 'internal_supplier_failure', message: 'private host' } } },
      { id: 'timed', finished_at: 1, response: { task_id: 'timed', success: false, error: { code: 'timeout', message: 'private detail' } } },
    ] } });
    const failures = await invoke('nano_banana_tasks_retrieve_batch', { ids: 'opaque,timed' }, 'offline-test');
    assert.equal(failures.data[0].error.code, 'task_failed');
    assert.deepEqual(failures.data[1].error, { code: 'timeout', message: 'The task timed out.' });
    assert.doesNotMatch(JSON.stringify(failures), /internal_supplier_failure|private host|private detail/);
    httpClient.sendRequest = async () => ({ status: 200, body: { items: [
      { id: 'good', finished_at: 1, response: { task_id: 'other', success: true, data: [] } },
    ] } });
    await assert.rejects(invoke('nano_banana_tasks_retrieve_batch', { ids: 'good' }, 'offline-test'), /original task/);
  } finally { httpClient.sendRequest = original; }
});

test('batch rejects duplicate, malformed and oversized ID sets', () => {
  for (const ids of ['', 'a,a', '["a",1]', JSON.stringify(Array.from({ length: 51 }, (_, n) => `task-${n}`))]) {
    assert.throws(() => prepareRequest('nano_banana_tasks_retrieve_batch', { ids }));
  }
});

test('all examples keep empty credentials and disable retries', () => {
  const piece = require('../dist/src/index.js').piece;
  for (const [file, action] of [['quickstart.json','nano_banana_generate_image'],
    ['edit-quickstart.json','nano_banana_edit_image'], ['batch-quickstart.json','nano_banana_tasks_retrieve_batch']]) {
    const example = require('../examples/' + file);
    const first = example.flows[0].trigger.nextAction;
    assert.equal(first.settings.actionName, action);
    for (let step = first; step; step = step.nextAction) {
      assert(piece.getAction(step.settings.actionName));
      assert.equal(step.settings.pieceVersion, require('../package.json').version);
      assert.equal(step.settings.input.auth, '');
      assert.equal(step.settings.errorHandlingOptions.retryOnFailure.value, false);
    }
    if (first.nextAction) assert.equal(first.nextAction.settings.input.task_id, "{{step_1['output']['task_id']}}");
  }
});
