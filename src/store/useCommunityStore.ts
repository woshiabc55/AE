import { create } from 'zustand';
import type { Post, Comment } from '@/types';
import { listPosts, addPost, updatePost } from '@/db/postRepo';
import { uid } from '@/lib/utils';

interface CommunityState {
  posts: Post[];
  loaded: boolean;
  load: () => Promise<void>;
  publish: (
    author: { userId: string; name: string; avatar: string },
    content: string,
    language: Post['language'],
    topic: string,
  ) => Promise<void>;
  toggleLike: (postId: string) => Promise<void>;
  addComment: (
    postId: string,
    author: { userId: string; name: string },
    content: string,
  ) => Promise<void>;
}

export const useCommunityStore = create<CommunityState>((set, get) => ({
  posts: [],
  loaded: false,

  load: async () => {
    const posts = await listPosts();
    set({ posts, loaded: true });
  },

  publish: async (author, content, language, topic) => {
    const post: Post = {
      id: uid('post'),
      userId: author.userId,
      authorName: author.name,
      authorAvatar: author.avatar,
      language,
      content: content.trim(),
      topic,
      likes: 0,
      likedByMe: false,
      comments: [],
      createdAt: Date.now(),
    };
    await addPost(post);
    set({ posts: [post, ...get().posts] });
  },

  toggleLike: async (postId) => {
    const posts = get().posts;
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    const updated: Post = {
      ...target,
      likedByMe: !target.likedByMe,
      likes: target.likes + (target.likedByMe ? -1 : 1),
    };
    await updatePost(updated);
    set({ posts: posts.map((p) => (p.id === postId ? updated : p)) });
  },

  addComment: async (postId, author, content) => {
    const posts = get().posts;
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    const c: Comment = {
      id: uid('c'),
      userId: author.userId,
      authorName: author.name,
      content: content.trim(),
      createdAt: Date.now(),
    };
    const updated: Post = { ...target, comments: [...target.comments, c] };
    await updatePost(updated);
    set({ posts: posts.map((p) => (p.id === postId ? updated : p)) });
  },
}));
