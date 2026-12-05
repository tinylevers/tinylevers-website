// Cloudflare Pages Function: receives the support form and e-mails it to the developer, so that no
// e-mail address has to be published. Needs these settings (Pages > Settings > Environment variables,
// all as secrets except SUPPORT_FROM): TURNSTILE_SECRET, RESEND_API_KEY, SUPPORT_TO. Nothing is stored
// here: the message goes to Resend (the mail service) and from there to the developer's mailbox.
import { LIMITS, buildEmail, validateSupport } from '../../src/lib/support-core.mjs';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });

const page = (text, status = 200) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Tiny Levers support</title><body style="font:18px system-ui;max-width:32rem;margin:15vh auto;padding:0 1.25rem"><p>${text}</p><p><a href="javascript:history.back()">Back</a></p>`,
    {
      status,
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
    },
  );

export async function onRequestPost({ request, env }) {
  const wantsJson = (request.headers.get('content-type') || '').includes('application/json');
  const reply = (ok, message, status) =>
    wantsJson ? json({ ok, message }, status) : page(message, status);

  // Only the site itself may post here.
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return reply(false, 'Not allowed.', 403);

  const length = Number(request.headers.get('content-length') || 0);
  if (length > LIMITS.body) return reply(false, 'That message is too long.', 413);

  let fields;
  try {
    if (wantsJson) fields = await request.json();
    else fields = Object.fromEntries((await request.formData()).entries());
  } catch {
    return reply(false, 'That did not look like the form.', 400);
  }

  const checked = validateSupport(fields);
  if (!checked.ok) return reply(false, checked.error, 400);
  if (checked.spam) return reply(true, 'Thank you. Your message was sent.', 200);

  if (!env.TURNSTILE_SECRET || !env.RESEND_API_KEY || !env.SUPPORT_TO || !env.SUPPORT_FROM)
    return reply(false, 'The form is not set up yet. Please use GitHub for now.', 503);

  const token = String(fields['cf-turnstile-response'] || '');
  const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({
      secret: env.TURNSTILE_SECRET,
      response: token,
      remoteip: request.headers.get('cf-connecting-ip') || '',
    }),
  })
    .then((r) => r.json())
    .catch(() => ({ success: false }));
  if (!verify.success)
    return reply(false, 'The check that you are a person failed. Please try again.', 400);

  const mail = buildEmail(checked.data);
  const sent = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.SUPPORT_FROM,
      to: [env.SUPPORT_TO],
      subject: mail.subject,
      text: mail.text,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
    }),
  }).catch(() => null);
  // Resend rejects a message over the day's limit (HTTP 429) and does not queue or retry it, so say so.
  if (sent && sent.status === 429)
    return reply(
      false,
      'The form has reached its limit for today. Please send it again tomorrow.',
      429,
    );
  if (!sent || !sent.ok)
    return reply(false, 'The message could not be sent. Please try again later.', 502);
  return reply(true, 'Thank you. Your message was sent.', 200);
}

export const onRequest = () =>
  new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
