import type { Post } from './posts.js';

export const escapeHtml = (value: string): string =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');

export function layout(title: string, content: string, script = ''): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="/style.css"></head><body><main>${content}</main>${script}</body></html>`;
}

export function home(): string {
  return layout('Blog CTF', `<h1>Blog CTF</h1><p>Create a post, then ask the bot to visit it.</p>
    <ul><li><a href="/posts/easy/new">Easy: stored XSS</a></li>
    <li><a href="/posts/harder/new">Harder: weak filter</a></li>
    <li><a href="/posts/hard/new">Hard: DOM clobbering</a></li></ul>`);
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
    <p><a href="/">Back</a></p>`, trustedScript);
}
