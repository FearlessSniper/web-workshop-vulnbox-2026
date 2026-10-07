export const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
export const token = process.env.DEV_TURNSTILE_TOKEN ?? 'ctf-development-token';

export async function createAndVisit(challenge: string, body: string): Promise<void> {
  const form = new URLSearchParams({ title: `${challenge} solve`, author: 'solver', body });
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
  console.log((await result.json() as { flag: string }).flag);
}
