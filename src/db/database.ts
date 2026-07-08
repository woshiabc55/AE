import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

interface LinguaDB extends DBSchema {
  progress: {
    key: string;
    value: import('@/types').ProgressRecord;
    indexes: { 'by_user': string; 'by_lesson': string; 'by_language': string };
  };
  studyDays: {
    key: string;
    value: import('@/types').StudyDay;
    indexes: { 'by_user': string; 'by_user_date': [string, string] };
  };
  posts: {
    key: string;
    value: import('@/types').Post;
    indexes: { 'by_created': number; 'by_language': string };
  };
  achievements: {
    key: string;
    value: import('@/types').UnlockedAchievement;
    indexes: { 'by_user': string };
  };
}

let dbPromise: Promise<IDBPDatabase<LinguaDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<LinguaDB>> {
  if (!dbPromise) {
    dbPromise = openDB<LinguaDB>('LinguaVerseDB', 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('progress')) {
          const s = db.createObjectStore('progress', { keyPath: 'id' });
          s.createIndex('by_user', 'userId');
          s.createIndex('by_lesson', 'lessonId');
          s.createIndex('by_language', 'language');
        }
        if (!db.objectStoreNames.contains('studyDays')) {
          const s = db.createObjectStore('studyDays', { keyPath: 'id' });
          s.createIndex('by_user', 'userId');
          s.createIndex('by_user_date', ['userId', 'date']);
        }
        if (!db.objectStoreNames.contains('posts')) {
          const s = db.createObjectStore('posts', { keyPath: 'id' });
          s.createIndex('by_created', 'createdAt');
          s.createIndex('by_language', 'language');
        }
        if (!db.objectStoreNames.contains('achievements')) {
          const s = db.createObjectStore('achievements', { keyPath: 'id' });
          s.createIndex('by_user', 'userId');
        }
      },
    });
  }
  return dbPromise;
}
