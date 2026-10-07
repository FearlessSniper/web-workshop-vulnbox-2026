export const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
export const token = process.env.DEV_TURNSTILE_TOKEN ?? 'ctf-development-token';
const webhookApi = 'https://webhook.site';
const pollTimeoutMs = Number(process.env.WEBHOOK_TIMEOUT_MS ?? 15000);

interface WebhookToken {
  uuid: string;
  webhook_url: string;
}

interface WebhookRequest {
  content?: string;
  data?: string;
}

async function createWebhook(): Promise<WebhookToken> {
  const response = await fetch(`${webhookApi}/token`, { method: 'POST' });
  if (!response.ok) throw new Error(`webhook creation failed: ${response.status}`);
  const result = await response.json() as Partial<WebhookToken>;
  if (!result.uuid || !result.webhook_url) throw new Error('webhook response was incomplete');
  return { uuid: result.uuid, webhook_url: result.webhook_url };
}

async function pollForFlag(webhook: WebhookToken): Promise<string> {
  const deadline = Date.now() + pollTimeoutMs;
  while (Date.now() < deadline) {
    const response = await fetch(`${webhookApi}/token/${webhook.uuid}/requests?sorting=newest`);
    if (!response.ok) throw new Error(`webhook polling failed: ${response.status}`);
    const result = await response.json() as { data?: WebhookRequest[] };
    const request = result.data?.[0];
    const body = request?.content ?? request?.data ?? '';
    const flag = body.match(/flag\{[^}]+\}/)?.[0];
    if (flag) return flag;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`webhook did not receive a flag within ${pollTimeoutMs}ms`);
}

export async function createAndVisit(challenge: string, payload: (webhookUrl: string) => string): Promise<void> {
  const webhook = await createWebhook();
  const form = new URLSearchParams({
    title: `${challenge} solve`,
    author: 'solver',
    body: payload(webhook.webhook_url),
  });
  const created = await fetch(`${baseUrl}/posts/${challenge}/create`, { method: 'POST', body: form, redirect: 'manual' });
  const location = created.headers.get('location');
  if (!location) throw new Error(`post creation failed: ${created.status}`);
  const id = location.split('/').at(-1);
  const result = await fetch(`${baseUrl}/visit`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ challenge, id: id ?? '', token }),
  });
  if (!result.ok) throw new Error(`bot visit failed: ${result.status} ${await result.text()}`);
  const visit = await result.json() as { message?: string; flag?: string };
  if (visit.message !== 'The site has been visited by admin' || visit.flag) {
    throw new Error('visit endpoint returned an unexpected response');
  }
  console.log(await pollForFlag(webhook));
}
