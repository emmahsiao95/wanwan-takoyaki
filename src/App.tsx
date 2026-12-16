import React, { useCallback, useEffect, useState } from 'react';
import { GameplayView } from './components/GameplayView';
import { HomeView } from './components/HomeView';
import { SettlementView } from './components/SettlementView';
import { ShopView } from './components/ShopView';
import { loadProgress, saveProgress } from './data/gameData';
import { DbSyncStatus, gameApi } from './services/api';
import {
  GameMode,
  PlayerProgress,
  RoundSummary,
  SavedFreeCreation,
  ScreenView,
} from './types/game';
import { soundFx } from './utils/soundFx';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [dbStatus, setDbStatus] = useState<DbSyncStatus>('connecting');
  const [screen, setScreen] = useState<ScreenView>('home');
  const [gameMode, setGameMode] = useState<GameMode>('challenge');
  const [roundSessionKey, setRoundSessionKey] = useState(1);
  const [lastSummary, setLastSummary] = useState<RoundSummary | null>(null);

  useEffect(() => {
    let active = true;
    gameApi
      .fetchProgress()
      .then((res) => {
        if (!active) return;
        setProgress(res.progress);
        setDbStatus('connected');
      })
      .catch(() => {
        if (!active) return;
        setDbStatus('offline');
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    soundFx.setEnabled(progress.soundEnabled);
    saveProgress(progress);
  }, [progress]);

  const handleToggleSound = useCallback(() => {
    const nextSoundEnabled = !progress.soundEnabled;
    setProgress((prev) => ({
      ...prev,
      soundEnabled: nextSoundEnabled,
    }));

    gameApi
      .updatePreferences({ soundEnabled: nextSoundEnabled })
      .then((res) => {
        setProgress(res.progress);
        setDbStatus('connected');
      })
      .catch(() => setDbStatus('offline'));
  }, [progress.soundEnabled]);

  const handleStartGame = useCallback((mode: GameMode) => {
    setGameMode(mode);
    setRoundSessionKey((k) => k + 1);
    setScreen('gameplay');
  }, []);

  const handleFinishRound = useCallback((summary: RoundSummary) => {
    setLastSummary(summary);
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins + summary.totalRevenue,
      bestRevenue: Math.max(prev.bestRevenue, summary.totalRevenue),
      roundsCompleted: prev.roundsCompleted + 1,
    }));
    setScreen('settlement');

    gameApi
      .submitRoundSummary(summary)
      .then((res) => {
        setLastSummary(res.summary);
        setProgress(res.progress);
        setDbStatus('connected');
      })
      .catch(() => setDbStatus('offline'));
  }, []);

  const handlePurchase = useCallback((itemId: string, price: number) => {
    soundFx.playPurchase();
    setProgress((prev) => {
      if (prev.coins < price || prev.unlockedShopIds.includes(itemId)) return prev;
      return {
        ...prev,
        coins: prev.coins - price,
        unlockedShopIds: [...prev.unlockedShopIds, itemId],
        activeShopIds: [...prev.activeShopIds, itemId],
      };
    });

    gameApi
      .purchaseShopItem(itemId)
      .then((res) => {
        setProgress(res.progress);
        setDbStatus('connected');
      })
      .catch(() => setDbStatus('offline'));
  }, []);

  const handleToggleActive = useCallback((itemId: string) => {
    soundFx.playPick();
    setProgress((prev) => {
      const isActive = prev.activeShopIds.includes(itemId);
      return {
        ...prev,
        activeShopIds: isActive
          ? prev.activeShopIds.filter((id) => id !== itemId)
          : [...prev.activeShopIds, itemId],
      };
    });

    gameApi
      .toggleShopItem(itemId)
      .then((res) => {
        setProgress(res.progress);
        setDbStatus('connected');
      })
      .catch(() => setDbStatus('offline'));
  }, []);

  const handleSaveCreation = useCallback((creation: SavedFreeCreation) => {
    setProgress((prev) => ({
      ...prev,
      savedCreations: [creation, ...prev.savedCreations].slice(0, 15),
    }));

    gameApi
      .saveCreation(creation)
      .then((res) => {
        setProgress(res.progress);
        setDbStatus('connected');
      })
      .catch(() => setDbStatus('offline'));
  }, []);

  const handleDeleteCreation = useCallback((id: string) => {
    setProgress((prev) => ({
      ...prev,
      savedCreations: prev.savedCreations.filter((c) => c.id !== id),
    }));

    gameApi
      .deleteCreation(id)
      .then((res) => {
        setProgress(res.progress);
        setDbStatus('connected');
      })
      .catch(() => setDbStatus('offline'));
  }, []);

  if (screen === 'gameplay') {
    return (
      <GameplayView
        key={roundSessionKey}
        mode={gameMode}
        roundNumber={progress.roundsCompleted + 1}
        activeShopIds={progress.activeShopIds}
        savedCreations={progress.savedCreations}
        soundEnabled={progress.soundEnabled}
        onToggleSound={handleToggleSound}
        onChangeMode={(newMode) => setGameMode(newMode)}
        onFinishRound={handleFinishRound}
        onSaveCreation={handleSaveCreation}
        onDeleteCreation={handleDeleteCreation}
        onGoHome={() => setScreen('home')}
      />
    );
  }

  if (screen === 'settlement' && lastSummary) {
    return (
      <SettlementView
        summary={lastSummary}
        totalCoins={progress.coins}
        onGoShop={() => setScreen('shop')}
        onPlayAgain={() => handleStartGame('challenge')}
        onGoHome={() => setScreen('home')}
      />
    );
  }

  if (screen === 'shop') {
    return (
      <ShopView
        coins={progress.coins}
        unlockedShopIds={progress.unlockedShopIds}
        activeShopIds={progress.activeShopIds}
        onPurchase={handlePurchase}
        onToggleActive={handleToggleActive}
        onBackToGrill={() => handleStartGame('challenge')}
        onGoHome={() => setScreen('home')}
      />
    );
  }

  return (
    <HomeView
      bestRevenue={progress.bestRevenue}
      coins={progress.coins}
      soundEnabled={progress.soundEnabled}
      dbStatus={dbStatus}
      onToggleSound={handleToggleSound}
      onStartGame={handleStartGame}
      onOpenShop={() => setScreen('shop')}
    />
  );
}
