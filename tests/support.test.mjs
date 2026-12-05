// The support form's rules and the function around them. No network: fetch is replaced.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { onRequestPost } from '../functions/api/support.js';
import { buildEmail, validateSupport } from '../src/lib/support-core.mjs';

test('a good message is accepted and cleaned', () => {
  const r = validateSupport({
    app: 'mantissa',
    message: '  The graph is empty after I rotate the phone.\u0007 ',
    reply: 'me@example.com',
    version: '1.1.1',
  });
  assert.equal(r.ok, true);
  assert.equal(r.data.message, 'The graph is empty after I rotate the phone.');
});

test('bad input is refused with a plain reason', () => {
  assert.equal(validateSupport({ message: 'short' }).ok, false);
  assert.equal(validateSupport({ app: 'unknown', message: 'long enough message' }).ok, false);
  assert.equal(
    validateSupport({ message: 'long enough message', reply: 'not an address' }).ok,
    false,
  );
});

test('the hidden field catches bots without telling them', () => {
  const r = validateSupport({ website: 'http://spam', message: 'long enough message' });
  assert.deepEqual([r.ok, r.spam], [true, true]);
});

test('the e-mail is plain text with the reply address as Reply-To only', () => {
  const mail = buildEmail(
    validateSupport({
      app: 'tapdeck',
      message: '<b>hello there</b> friend',
      reply: 'a@example.com',
    }).data,
  );
  assert.equal(mail.subject, '[Tiny Levers support] Tapdeck');
  assert.equal(mail.replyTo, 'a@example.com');
  assert.ok(mail.text.includes('<b>hello there</b> friend'));
});

test('the function checks Turnstile, then mails the owner, and never sends without setup', async () => {
  const calls = [];
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push([String(url), init]);
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  };
  try {
    const env = {
      TURNSTILE_SECRET: 's',
      RESEND_API_KEY: 'k',
      SUPPORT_TO: 'owner@example.com',
      SUPPORT_FROM: 'Support <support@example.com>',
    };
    const body = JSON.stringify({
      message: 'A message that is long enough.',
      'cf-turnstile-response': 't',
    });
    const make = () =>
      new Request('https://example.pages.dev/api/support', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'https://example.pages.dev' },
        body,
      });
    const ok = await onRequestPost({ request: make(), env });
    assert.equal(ok.status, 200);
    assert.equal(calls.length, 2);
    assert.ok(calls[0][0].includes('turnstile'));
    assert.ok(calls[1][0].includes('resend.com'));
    assert.ok(JSON.parse(calls[1][1].body).to.includes('owner@example.com'));

    calls.length = 0;
    const unset = await onRequestPost({ request: make(), env: {} });
    assert.equal(unset.status, 503);
    assert.equal(calls.length, 0);

    const foreign = await onRequestPost({
      request: new Request('https://example.pages.dev/api/support', {
        method: 'POST',
        headers: { 'content-type': 'application/json', origin: 'https://evil.example' },
        body,
      }),
      env,
    });
    assert.equal(foreign.status, 403);
  } finally {
    globalThis.fetch = real;
  }
});

test('over the daily limit the visitor is told to send again tomorrow, not that it was sent', async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async (url) =>
    String(url).includes('resend.com')
      ? new Response('{"name":"daily_quota_exceeded"}', { status: 429 })
      : new Response(JSON.stringify({ success: true }), { status: 200 });
  try {
    const env = {
      TURNSTILE_SECRET: 's',
      RESEND_API_KEY: 'k',
      SUPPORT_TO: 'owner@example.com',
      SUPPORT_FROM: 'Support <support@example.com>',
    };
    const request = new Request('https://example.pages.dev/api/support', {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://example.pages.dev' },
      body: JSON.stringify({ message: 'A message that is long enough.' }),
    });
    const answer = await onRequestPost({ request, env });
    assert.equal(answer.status, 429);
    const body = await answer.json();
    assert.equal(body.ok, false);
    assert.match(body.message, /tomorrow/);
  } finally {
    globalThis.fetch = real;
  }
});
