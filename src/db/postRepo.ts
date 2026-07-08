import type { Post } from '@/types';
import { getDB } from './database';
import { SEED_POSTS } from '@/data/seedPosts';

let seeded = false;

async function ensureSeed(): Promise<void> {
  if (seeded) return;
  const db = await getDB();
  const count = await db.count('posts');
  if (count === 0) {
    const tx = db.transaction('posts', 'readwrite');
    await Promise.all(SEED_POSTS.map((p) => tx.store.put(p)));
    await tx.done;
  }
  seeded = true;
}

export async function listPosts(): Promise<Post[]> {
  await ensureSeed();
  const db = await getDB();
  const all = await db.getAllFromIndex('posts', 'by_created');
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function addPost(post: Post): Promise<void> {
  const db = await getDB();
  await db.put('posts', post);
}

export async function updatePost(post: Post): Promise<void> {
  const db = await getDB();
  await db.put('posts', post);
}
