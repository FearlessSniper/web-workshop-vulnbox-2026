import type { Post } from './posts.js';
import { config } from './config.js';

export const escapeHtml = (value: string): string =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');

export function layout(title: string, content: string, script = ''): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css"></head><body><main>${content}</main>${script}</body></html>`;
}

export function home(): string {
  return layout('Blog CTF', `<h1>Blog CTF</h1><p>Create a post, then ask the bot to visit it.</p>
    <p><a href="/visit">Ask the admin bot to visit a post</a></p>
    <ul><li><a href="/posts/easy/new">Easy: stored XSS</a></li>
    <li><a href="/posts/harder/new">Harder: weak filter</a></li>
    <li><a href="/posts/hard/new">Hard: DOM clobbering</a></li></ul>`);
}

export function visitForm(message = ''): string {
  const script = `<script>
    function onTurnstileSuccess(token) {
      document.querySelector('input[name="token"]').value = token;
      document.querySelector('button[type="submit"]').disabled = false;
    }
    function onTurnstileExpired() {
      document.querySelector('input[name="token"]').value = '';
      document.querySelector('button[type="submit"]').disabled = true;
    }
  </script>`;
  return layout('Admin visit', `<h1>Admin visit</h1>
    <p>Submit a post UUID and complete the Cloudflare Turnstile challenge to ask the admin bot to visit it.</p>
    ${message ? `<p role="status">${escapeHtml(message)}</p>` : ''}
    <form method="post" action="/visit">
      <label>Challenge
        <select name="challenge" required>
          <option value="easy">Easy</option>
          <option value="harder">Harder</option>
          <option value="hard">Hard</option>
        </select>
      </label>
      <label>Post UUID <input name="id" required pattern="[0-9a-fA-F-]{36}" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"></label>
      <div class="cf-turnstile" data-sitekey="${escapeHtml(config.turnstileSiteKey)}"
        data-callback="onTurnstileSuccess" data-expired-callback="onTurnstileExpired"></div>
      <input type="hidden" name="token" required>
      <button type="submit" disabled>Request admin visit</button>
    </form>
    <p><a href="/">Back</a></p>`, `<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>${script}`);
}

export function createForm(challenge: string): string {
  return layout(`${challenge} challenge`, `<h1>${escapeHtml(challenge)} challenge</h1>
    <form method="post" action="/posts/${escapeHtml(challenge)}/create">
    <label>Title <input name="title" required></label>
    <label>Author <input name="author" required></label>
    <label>Body <textarea name="body" required></textarea></label>
    <button>Create post</button></form>`);
}

export function postPage(post: Post, body: string, trustedScript = ''): string {
  return layout(post.title, `<article><h1>${post.title}</h1><p>By ${post.author}</p><section>${body}</section></article>
    <p><a href="/visit">Ask admin to visit</a> · <a href="/">Back</a></p>`, trustedScript);
}
