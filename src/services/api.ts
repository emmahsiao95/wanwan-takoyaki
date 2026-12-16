import { PlayerProgress, RoundSummary, SavedFreeCreation } from '../types/game';

const PLAYER_ID_KEY = 'wanwan_takoyaki_player_id';

export type DbSyncStatus = 'connecting' | 'connected' | 'offline';

export interface ProgressResponse {
  playerId: string;
  stallName: string;
  progress: PlayerProgress;
}

export interface HealthResponse {
  ok: boolean;
  database: 'connected' | 'unconfigured' | 'error';
  message?: string;
}

export interface RoundHistoryItem {
  id: string;
  round_number: number;
  total_revenue: number;
  max_combo: number;
  average_accuracy: number;
  average_rating: number;
  grade: 'S' | 'A' | 'B';
  grade_label: string;
  headline: string;
  created_at: string;
}

export interface LeaderboardEntry {
  id: string;
  stall_name: string;
  best_revenue: number;
  rounds_completed: number;
}

function generateUuidFallback(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Returns a stable UUID identifying this player across sessions.
 */
export function getOrCreatePlayerId(): string {
  try {
    const existing = localStorage.getItem(PLAYER_ID_KEY);
    if (existing) return existing;
    const created =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : generateUuidFallback();
    localStorage.setItem(PLAYER_ID_KEY, created);
    return created;
  } catch {
    return generateUuidFallback();
  }
}

async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  const playerId = getOrCreatePlayerId();
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Player-Id': playerId,
      ...(options?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = (await res.json()) as { error?: string; message?: string };
      if (errBody.error) message = errBody.error;
      else if (errBody.message) message = errBody.message;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export const gameApi = {
  checkHealth: (): Promise<HealthResponse> => requestJson<HealthResponse>('/api/health'),

  fetchProgress: (): Promise<ProgressResponse> =>
    requestJson<ProgressResponse>('/api/progress'),

  updatePreferences: (prefs: {
    soundEnabled?: boolean;
    stallName?: string;
  }): Promise<ProgressResponse> =>
    requestJson<ProgressResponse>('/api/progress/preferences', {
      method: 'PATCH',
      body: JSON.stringify(prefs),
    }),

  purchaseShopItem: (itemId: string): Promise<ProgressResponse> =>
    requestJson<ProgressResponse>('/api/shop/purchase', {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    }),

  toggleShopItem: (itemId: string): Promise<ProgressResponse> =>
    requestJson<ProgressResponse>('/api/shop/toggle', {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    }),

  submitRoundSummary: (
    summary: RoundSummary
  ): Promise<ProgressResponse & { roundId: string; summary: RoundSummary }> =>
    requestJson<ProgressResponse & { roundId: string; summary: RoundSummary }>(
      '/api/rounds',
      {
        method: 'POST',
        body: JSON.stringify({ summary }),
      }
    ),

  fetchRoundHistory: (): Promise<{ rounds: RoundHistoryItem[] }> =>
    requestJson<{ rounds: RoundHistoryItem[] }>('/api/rounds'),

  fetchLeaderboard: (): Promise<{ leaderboard: LeaderboardEntry[] }> =>
    requestJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard'),

  saveCreation: (creation: SavedFreeCreation): Promise<ProgressResponse> =>
    requestJson<ProgressResponse>('/api/creations', {
      method: 'POST',
      body: JSON.stringify({ creation }),
    }),

  deleteCreation: (id: string): Promise<ProgressResponse> =>
    requestJson<ProgressResponse>(`/api/creations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
