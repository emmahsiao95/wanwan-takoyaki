import { SupabaseClient } from '@supabase/supabase-js';
import express, { NextFunction, Request, Response, Router } from 'express';
import {
  BASE_FILLINGS,
  BASE_SAUCES,
  buildRoundSummary,
  CUSTOMER_PROFILES,
  DEFAULT_PROGRESS,
  SHOP_ITEMS,
  SPECIAL_FILLINGS,
  SPECIAL_SAUCES,
} from '../../src/data/gameData';
import {
  CompletedOrderReview,
  PlayerProgress,
  RoundSummary,
  SavedFreeCreation,
} from '../../src/types/game';
import { getSupabaseClient, isSupabaseConfigured } from '../supabase';

interface PlayerRow {
  id: string;
  stall_name: string;
  coins: number;
  best_revenue: number;
  rounds_completed: number;
  unlocked_shop_ids: string[];
  active_shop_ids: string[];
  sound_enabled: boolean;
}

interface FreeCreationRow {
  id: string;
  player_id: string;
  title: string;
  fillings: string[];
  sauces: string[];
  heat: number;
  display_time: string;
  created_at: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const MAX_SAVED_CREATIONS = 15;

function requirePlayerId(req: Request, res: Response): string | null {
  const raw = req.header('x-player-id')?.trim();
  if (!raw || !UUID_REGEX.test(raw)) {
    res.status(400).json({
      error: 'Missing or invalid X-Player-Id header (UUID expected).',
    });
    return null;
  }
  return raw.toLowerCase();
}

function requireConfiguredSupabase(res: Response): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    res.status(503).json({
      error:
        'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.',
    });
    return null;
  }
  return getSupabaseClient();
}

/**
 * Fetches an existing player row or initializes a new row with DEFAULT_PROGRESS.
 */
async function ensurePlayer(
  supabase: SupabaseClient,
  playerId: string
): Promise<PlayerRow> {
  const { data: existing, error: selectError } = await supabase
    .from('players')
    .select(
      'id, stall_name, coins, best_revenue, rounds_completed, unlocked_shop_ids, active_shop_ids, sound_enabled'
    )
    .eq('id', playerId)
    .maybeSingle();

  if (selectError) {
    throw selectError;
  }

  if (existing) {
    return existing as PlayerRow;
  }

  const newPlayer: PlayerRow = {
    id: playerId,
    stall_name: '丸丸大排檔',
    coins: DEFAULT_PROGRESS.coins,
    best_revenue: DEFAULT_PROGRESS.bestRevenue,
    rounds_completed: DEFAULT_PROGRESS.roundsCompleted,
    unlocked_shop_ids: DEFAULT_PROGRESS.unlockedShopIds,
    active_shop_ids: DEFAULT_PROGRESS.activeShopIds,
    sound_enabled: DEFAULT_PROGRESS.soundEnabled,
  };

  const { data: inserted, error: insertError } = await supabase
    .from('players')
    .insert(newPlayer)
    .select(
      'id, stall_name, coins, best_revenue, rounds_completed, unlocked_shop_ids, active_shop_ids, sound_enabled'
    )
    .single();

  if (insertError) {
    throw insertError;
  }

  return inserted as PlayerRow;
}

/**
 * Fetches up to MAX_SAVED_CREATIONS for a player ordered newest first.
 */
async function fetchSavedCreations(
  supabase: SupabaseClient,
  playerId: string
): Promise<SavedFreeCreation[]> {
  const { data, error } = await supabase
    .from('free_creations')
    .select('id, title, fillings, sauces, heat, display_time')
    .eq('player_id', playerId)
    .order('created_at', { ascending: false })
    .limit(MAX_SAVED_CREATIONS);

  if (error) {
    throw error;
  }

  return ((data as FreeCreationRow[] | null) ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    fillings: row.fillings ?? [],
    sauces: row.sauces ?? [],
    heat: row.heat,
    createdAt: row.display_time,
  }));
}

function toPlayerProgress(
  player: PlayerRow,
  savedCreations: SavedFreeCreation[]
): PlayerProgress {
  return {
    coins: player.coins,
    bestRevenue: player.best_revenue,
    roundsCompleted: player.rounds_completed,
    unlockedShopIds: player.unlocked_shop_ids ?? [],
    activeShopIds: player.active_shop_ids ?? [],
    savedCreations,
    soundEnabled: player.sound_enabled,
  };
}

async function buildFullProgressPayload(
  supabase: SupabaseClient,
  player: PlayerRow
): Promise<{ playerId: string; stallName: string; progress: PlayerProgress }> {
  const savedCreations = await fetchSavedCreations(supabase, player.id);
  return {
    playerId: player.id,
    stallName: player.stall_name,
    progress: toPlayerProgress(player, savedCreations),
  };
}

/**
 * Creates the Express API router for 丸丸大排檔.
 */
export function createGameRouter(): Router {
  const router = Router();

  router.get('/health', async (_req: Request, res: Response) => {
    if (!isSupabaseConfigured()) {
      res.status(200).json({
        ok: true,
        database: 'unconfigured',
        message: 'Server is running, waiting for Supabase credentials in .env.',
      });
      return;
    }

    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.from('players').select('id').limit(1);
      if (error) {
        res.status(503).json({
          ok: false,
          database: 'error',
          message: error.message,
        });
        return;
      }

      res.json({
        ok: true,
        database: 'connected',
      });
    } catch (err) {
      res.status(503).json({
        ok: false,
        database: 'error',
        message: err instanceof Error ? err.message : 'Unknown Supabase error',
      });
    }
  });

  router.get('/catalog', (_req: Request, res: Response) => {
    res.json({
      baseFillings: BASE_FILLINGS,
      specialFillings: SPECIAL_FILLINGS,
      baseSauces: BASE_SAUCES,
      specialSauces: SPECIAL_SAUCES,
      shopItems: SHOP_ITEMS,
      customers: CUSTOMER_PROFILES,
    });
  });

  router.get('/progress', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const playerId = requirePlayerId(req, res);
      const supabase = requireConfiguredSupabase(res);
      if (!playerId || !supabase) return;

      const player = await ensurePlayer(supabase, playerId);
      const payload = await buildFullProgressPayload(supabase, player);
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  router.patch(
    '/progress/preferences',
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const playerId = requirePlayerId(req, res);
        const supabase = requireConfiguredSupabase(res);
        if (!playerId || !supabase) return;

        const { soundEnabled, stallName } = req.body as {
          soundEnabled?: unknown;
          stallName?: unknown;
        };

        await ensurePlayer(supabase, playerId);

        const updates: Partial<PlayerRow> = {};
        if (typeof soundEnabled === 'boolean') {
          updates.sound_enabled = soundEnabled;
        }
        if (typeof stallName === 'string' && stallName.trim().length > 0) {
          updates.stall_name = stallName.trim().slice(0, 24);
        }

        if (Object.keys(updates).length === 0) {
          res.status(400).json({ error: 'No valid preferences provided.' });
          return;
        }

        const { data: updated, error } = await supabase
          .from('players')
          .update(updates)
          .eq('id', playerId)
          .select(
            'id, stall_name, coins, best_revenue, rounds_completed, unlocked_shop_ids, active_shop_ids, sound_enabled'
          )
          .single();

        if (error) throw error;
        const payload = await buildFullProgressPayload(supabase, updated as PlayerRow);
        res.json(payload);
      } catch (err) {
        next(err);
      }
    }
  );

  router.post('/shop/purchase', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const playerId = requirePlayerId(req, res);
      const supabase = requireConfiguredSupabase(res);
      if (!playerId || !supabase) return;

      const { itemId } = req.body as { itemId?: unknown };
      if (typeof itemId !== 'string') {
        res.status(400).json({ error: 'Invalid itemId.' });
        return;
      }

      const shopItem = SHOP_ITEMS.find((item) => item.id === itemId);
      if (!shopItem) {
        res.status(404).json({ error: 'Shop item not found.' });
        return;
      }

      const player = await ensurePlayer(supabase, playerId);
      if (player.unlocked_shop_ids.includes(itemId)) {
        res.status(409).json({ error: 'Item already unlocked.' });
        return;
      }
      if (player.coins < shopItem.price) {
        res.status(400).json({ error: 'Insufficient coins.' });
        return;
      }

      const nextUnlocked = [...player.unlocked_shop_ids, itemId];
      const nextActive = player.active_shop_ids.includes(itemId)
        ? player.active_shop_ids
        : [...player.active_shop_ids, itemId];

      const { data: updated, error } = await supabase
        .from('players')
        .update({
          coins: player.coins - shopItem.price,
          unlocked_shop_ids: nextUnlocked,
          active_shop_ids: nextActive,
        })
        .eq('id', playerId)
        .select(
          'id, stall_name, coins, best_revenue, rounds_completed, unlocked_shop_ids, active_shop_ids, sound_enabled'
        )
        .single();

      if (error) throw error;
      const payload = await buildFullProgressPayload(supabase, updated as PlayerRow);
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  router.post('/shop/toggle', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const playerId = requirePlayerId(req, res);
      const supabase = requireConfiguredSupabase(res);
      if (!playerId || !supabase) return;

      const { itemId } = req.body as { itemId?: unknown };
      if (typeof itemId !== 'string') {
        res.status(400).json({ error: 'Invalid itemId.' });
        return;
      }

      const player = await ensurePlayer(supabase, playerId);
      if (!player.unlocked_shop_ids.includes(itemId)) {
        res.status(403).json({ error: 'Item is not unlocked yet.' });
        return;
      }

      const isActive = player.active_shop_ids.includes(itemId);
      const nextActive = isActive
        ? player.active_shop_ids.filter((id) => id !== itemId)
        : [...player.active_shop_ids, itemId];

      const { data: updated, error } = await supabase
        .from('players')
        .update({ active_shop_ids: nextActive })
        .eq('id', playerId)
        .select(
          'id, stall_name, coins, best_revenue, rounds_completed, unlocked_shop_ids, active_shop_ids, sound_enabled'
        )
        .single();

      if (error) throw error;
      const payload = await buildFullProgressPayload(supabase, updated as PlayerRow);
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  router.post('/rounds', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const playerId = requirePlayerId(req, res);
      const supabase = requireConfiguredSupabase(res);
      if (!playerId || !supabase) return;

      const body = req.body as { summary?: Partial<RoundSummary> };
      const rawSummary = body?.summary;
      if (!rawSummary || !Array.isArray(rawSummary.reviews)) {
        res.status(400).json({ error: 'Invalid round summary payload.' });
        return;
      }

      const player = await ensurePlayer(supabase, playerId);
      const nextRoundNumber = player.rounds_completed + 1;
      const sanitizedReviews: CompletedOrderReview[] = rawSummary.reviews;
      const maxCombo =
        typeof rawSummary.maxCombo === 'number' && rawSummary.maxCombo >= 0
          ? Math.floor(rawSummary.maxCombo)
          : 0;

      // Recompute summary server-side for authoritative totals & grading
      const summary = buildRoundSummary(nextRoundNumber, sanitizedReviews, maxCombo);

      const { data: insertedRound, error: roundError } = await supabase
        .from('round_summaries')
        .insert({
          player_id: playerId,
          round_number: summary.roundNumber,
          total_revenue: summary.totalRevenue,
          base_revenue: summary.baseRevenue,
          filling_bonus: summary.fillingBonus,
          heat_tip: summary.heatTip,
          combo_bonus: summary.comboBonus,
          max_combo: summary.maxCombo,
          average_accuracy: summary.averageAccuracy,
          average_rating: summary.averageRating,
          grade: summary.grade,
          grade_label: summary.gradeLabel,
          headline: summary.headline,
          orders_count: summary.reviews.length,
        })
        .select('id')
        .single();

      if (roundError) throw roundError;

      if (summary.reviews.length > 0) {
        const reviewRows = summary.reviews.map((review) => ({
          round_id: insertedRound.id,
          player_id: playerId,
          order_number: review.orderNumber,
          customer_id: review.customer.id,
          customer_name: review.customer.name,
          customer_avatar: review.customer.avatar,
          fillings_used: review.fillingsUsed,
          sauces_used: review.saucesUsed,
          payout: review.payout,
          base_revenue: review.baseRevenue,
          filling_bonus: review.fillingBonus,
          heat_tip: review.heatTip,
          combo_bonus: review.comboBonus,
          rating: review.rating,
          status_tag: review.statusTag,
          accuracy: review.accuracy,
        }));

        const { error: reviewsError } = await supabase
          .from('order_reviews')
          .insert(reviewRows);
        if (reviewsError) throw reviewsError;
      }

      const { data: updatedPlayer, error: updateError } = await supabase
        .from('players')
        .update({
          coins: player.coins + summary.totalRevenue,
          best_revenue: Math.max(player.best_revenue, summary.totalRevenue),
          rounds_completed: nextRoundNumber,
        })
        .eq('id', playerId)
        .select(
          'id, stall_name, coins, best_revenue, rounds_completed, unlocked_shop_ids, active_shop_ids, sound_enabled'
        )
        .single();

      if (updateError) throw updateError;
      const payload = await buildFullProgressPayload(supabase, updatedPlayer as PlayerRow);
      res.status(201).json({ ...payload, roundId: insertedRound.id, summary });
    } catch (err) {
      next(err);
    }
  });

  router.get('/rounds', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const playerId = requirePlayerId(req, res);
      const supabase = requireConfiguredSupabase(res);
      if (!playerId || !supabase) return;

      const { data, error } = await supabase
        .from('round_summaries')
        .select(
          'id, round_number, total_revenue, base_revenue, filling_bonus, heat_tip, combo_bonus, max_combo, average_accuracy, average_rating, grade, grade_label, headline, orders_count, created_at'
        )
        .eq('player_id', playerId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      res.json({ rounds: data ?? [] });
    } catch (err) {
      next(err);
    }
  });

  router.get('/leaderboard', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const supabase = requireConfiguredSupabase(res);
      if (!supabase) return;

      const { data, error } = await supabase
        .from('players')
        .select('id, stall_name, best_revenue, rounds_completed')
        .order('best_revenue', { ascending: false })
        .limit(10);

      if (error) throw error;
      res.json({ leaderboard: data ?? [] });
    } catch (err) {
      next(err);
    }
  });

  router.post('/creations', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const playerId = requirePlayerId(req, res);
      const supabase = requireConfiguredSupabase(res);
      if (!playerId || !supabase) return;

      const { creation } = req.body as { creation?: Partial<SavedFreeCreation> };
      if (
        !creation ||
        typeof creation.id !== 'string' ||
        typeof creation.title !== 'string' ||
        !Array.isArray(creation.fillings) ||
        !Array.isArray(creation.sauces)
      ) {
        res.status(400).json({ error: 'Invalid creation payload.' });
        return;
      }

      const player = await ensurePlayer(supabase, playerId);

      const { error: insertError } = await supabase.from('free_creations').insert({
        id: creation.id,
        player_id: playerId,
        title: creation.title.trim().slice(0, 30) || '經典原味章魚燒',
        fillings: creation.fillings,
        sauces: creation.sauces,
        heat: Math.max(0, Math.min(100, Math.round(Number(creation.heat) || 0))),
        display_time:
          typeof creation.createdAt === 'string' && creation.createdAt
            ? creation.createdAt
            : new Date().toLocaleTimeString('zh-TW', {
                hour: '2-digit',
                minute: '2-digit',
              }),
      });

      if (insertError) throw insertError;

      // Trim excess creations beyond MAX_SAVED_CREATIONS
      const { data: allIds, error: listError } = await supabase
        .from('free_creations')
        .select('id')
        .eq('player_id', playerId)
        .order('created_at', { ascending: false });

      if (listError) throw listError;
      if (allIds && allIds.length > MAX_SAVED_CREATIONS) {
        const idsToDelete = allIds.slice(MAX_SAVED_CREATIONS).map((row) => row.id);
        await supabase
          .from('free_creations')
          .delete()
          .eq('player_id', playerId)
          .in('id', idsToDelete);
      }

      const payload = await buildFullProgressPayload(supabase, player);
      res.status(201).json(payload);
    } catch (err) {
      next(err);
    }
  });

  router.delete(
    '/creations/:id',
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const playerId = requirePlayerId(req, res);
        const supabase = requireConfiguredSupabase(res);
        if (!playerId || !supabase) return;

        const creationId = req.params.id;
        if (!creationId) {
          res.status(400).json({ error: 'Missing creation id.' });
          return;
        }

        const player = await ensurePlayer(supabase, playerId);

        const { error: deleteError } = await supabase
          .from('free_creations')
          .delete()
          .eq('id', creationId)
          .eq('player_id', playerId);

        if (deleteError) throw deleteError;

        const payload = await buildFullProgressPayload(supabase, player);
        res.json(payload);
      } catch (err) {
        next(err);
      }
    }
  );

  // Express error middleware scoped to /api
  router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[API Error]', err);
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Internal server error',
    });
  });

  return router;
}
