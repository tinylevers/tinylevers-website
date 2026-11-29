// The rules of the support form, shared by the Pages Function (functions/api/support.js) and the tests.
// Pure: no network, no environment. The function adds Turnstile, the sender and the secrets.

export const APPS = {
  mantissa: 'Mantissa',
  routeline: 'Routeline',
  kitbag: 'Kitbag',
  tapdeck: 'Tapdeck',
  paddock: 'Paddock',
};

export const LIMITS = { name: 80, reply: 200, version: 40, system: 60, message: 4000, body: 12000 };

const clean = (value, max) =>
  String(value ?? '')
    .replace(/\r\n?/g, '\n')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .trim()
    .slice(0, max);

/** Checks and cleans what the form sent. Returns { ok: true, data } or { ok: false, error }. */
export function validateSupport(input) {
  const get = (key) => (input && typeof input === 'object' ? input[key] : undefined);
  // A real visitor never sees this field; a bot fills it. Answer as if it worked, send nothing.
  if (clean(get('website'), 100) !== '') return { ok: true, spam: true, data: null };

  const app = clean(get('app'), 40);
  if (app && !(app in APPS)) return { ok: false, error: 'Choose one of the apps.' };
  const message = clean(get('message'), LIMITS.message);
  if (message.length < 10) return { ok: false, error: 'Please write a little more.' };
  const reply = clean(get('reply'), LIMITS.reply);
  if (reply && !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(reply))
    return {
      ok: false,
      error: 'That e-mail address does not look right. Leave it empty to send without a reply.',
    };
  return {
    ok: true,
    spam: false,
    data: {
      app,
      name: clean(get('name'), LIMITS.name),
      reply,
      version: clean(get('version'), LIMITS.version),
      system: clean(get('system'), LIMITS.system),
      message,
    },
  };
}

/** The e-mail the developer receives. Plain text only: nothing the visitor typed becomes markup. */
export function buildEmail(data) {
  const app = data.app ? APPS[data.app] : 'General';
  const lines = [
    `App: ${app}`,
    data.version ? `Version: ${data.version}` : '',
    data.system ? `System: ${data.system}` : '',
    data.name ? `Name: ${data.name}` : '',
    `Reply to: ${data.reply || '(none given)'}`,
    '',
    data.message,
  ].filter((line, i) => line !== '' || i > 3);
  return {
    subject: `[Tiny Levers support] ${app}`,
    text: lines.join('\n'),
    replyTo: data.reply || undefined,
  };
}
