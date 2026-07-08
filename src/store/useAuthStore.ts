import { create } from 'zustand';
import type { UserAccount, LanguageCode, CEFRLevel } from '@/types';
import { hashPassword, verifyPassword } from '@/lib/hash';
import { pickAvatarColor, uid } from '@/lib/utils';

const ACCOUNTS_KEY = 'lv_accounts';
const SESSION_KEY = 'lv_session';

interface StoredAccount extends UserAccount {}

function loadAccounts(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveAccounts(map: Record<string, StoredAccount>): void {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map));
}

function loadSession(): string | null {
  return localStorage.getItem(SESSION_KEY);
}

function saveSession(userId: string | null): void {
  if (userId) localStorage.setItem(SESSION_KEY, userId);
  else localStorage.removeItem(SESSION_KEY);
}

interface AuthState {
  user: UserAccount | null;
  ready: boolean;
  init: () => void;
  register: (username: string, email: string, password: string) => { ok: boolean; error?: string };
  login: (identifier: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  setPlacement: (langs: LanguageCode[], placement: Partial<Record<LanguageCode, CEFRLevel>>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  ready: false,

  init: () => {
    const sid = loadSession();
    if (sid) {
      const accounts = loadAccounts();
      const acc = accounts[sid];
      if (acc) {
        set({ user: acc, ready: true });
        return;
      }
    }
    set({ ready: true });
  },

  register: (username, email, password) => {
    username = username.trim();
    email = email.trim().toLowerCase();
    if (username.length < 2) return { ok: false, error: '用户名至少 2 个字符' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: '邮箱格式不正确' };
    if (password.length < 6) return { ok: false, error: '密码至少 6 位' };

    const accounts = loadAccounts();
    const exists = Object.values(accounts).some(
      (a) => a.email === email || a.username === username,
    );
    if (exists) return { ok: false, error: '用户名或邮箱已被注册' };

    const id = uid('u');
    const acc: StoredAccount = {
      id, username, email,
      passwordHash: hashPassword(password),
      avatar: pickAvatarColor(username + id),
      createdAt: Date.now(),
      targetLanguages: [],
      placement: {},
    };
    accounts[id] = acc;
    saveAccounts(accounts);
    saveSession(id);
    set({ user: acc });
    return { ok: true };
  },

  login: (identifier, password) => {
    identifier = identifier.trim().toLowerCase();
    const accounts = loadAccounts();
    const acc = Object.values(accounts).find(
      (a) => a.email === identifier || a.username.toLowerCase() === identifier,
    );
    if (!acc) return { ok: false, error: '账号不存在' };
    if (!verifyPassword(password, acc.passwordHash)) return { ok: false, error: '密码错误' };
    saveSession(acc.id);
    set({ user: acc });
    return { ok: true };
  },

  logout: () => {
    saveSession(null);
    set({ user: null });
  },

  setPlacement: (langs, placement) => {
    const cur = get().user;
    if (!cur) return;
    const updated: UserAccount = {
      ...cur,
      targetLanguages: langs,
      placement: { ...cur.placement, ...placement },
    };
    const accounts = loadAccounts();
    accounts[updated.id] = updated;
    saveAccounts(accounts);
    set({ user: updated });
  },
}));

// 是否需要定级引导
export function needsPlacement(user: UserAccount | null): boolean {
  return !user || user.targetLanguages.length === 0;
}
