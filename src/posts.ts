import { randomUUID } from 'node:crypto';
import { db } from './db.js';
import type { Challenge } from './config.js';

export interface Post {
  id: string;
  challenge: Challenge;
  title: string;
  author: string;
  body: string;
  createdAt: string;
}

type Row = {
  id: string;
  challenge: Challenge;
  title: string;
  author: string;
  body: string;
  created_at: string;
};

const toPost = (row: Row): Post => ({ ...row, createdAt: row.created_at });

export function createPost(challenge: Challenge, title: string, author: string, body: string): Post {
  const post: Post = { id: randomUUID(), challenge, title, author, body, createdAt: new Date().toISOString() };
  db.prepare(
    'INSERT INTO posts (id, challenge, title, author, body, created_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(post.id, post.challenge, post.title, post.author, post.body, post.createdAt);
  return post;
}

export function findPost(challenge: Challenge, id: string): Post | undefined {
  const row = db.prepare('SELECT * FROM posts WHERE challenge = ? AND id = ?').get(challenge, id) as Row | undefined;
  return row ? toPost(row) : undefined;
}
